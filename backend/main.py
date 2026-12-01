"""
ScrumSim AI - FastAPI Backend
Simulates a Scrum team meeting with AI agents via WebSocket.
"""

import asyncio
import json
import os
import random
import uuid
from dataclasses import dataclass, field
from typing import Dict, List, Optional

from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from openai import AsyncOpenAI

# ── Configuration ───────────────────────────────────────────────────────────

# Use the same Abacus API key that Hermes itself uses
HERMES_CONFIG_PATH = os.path.expanduser("~/.hermes/config.yaml")
ABACUS_API_KEY = None
ABACUS_BASE_URL = "https://routellm.abacus.ai/v1"

try:
    import yaml
    with open(HERMES_CONFIG_PATH) as f:
        cfg = yaml.safe_load(f)
    ABACUS_API_KEY = cfg.get("model", {}).get("api_key")
    ABACUS_BASE_URL = cfg.get("model", {}).get("base_url", ABACUS_BASE_URL)
except Exception:
    pass

# Fallback to env var if config read fails
OPENAI_API_KEY = os.getenv("OPENAI_API_KEY", ABACUS_API_KEY)
client = AsyncOpenAI(api_key=OPENAI_API_KEY, base_url=ABACUS_BASE_URL) if OPENAI_API_KEY else None
MOCK_MODE = client is None

print(f"[ScrumSim AI] API key loaded: {'YES' if OPENAI_API_KEY else 'NO'}")
print(f"[ScrumSim AI] Base URL: {ABACUS_BASE_URL}")
print(f"[ScrumSim AI] Mock mode: {MOCK_MODE}")

# ── Project Scenarios ───────────────────────────────────────────────────────

PROJECT_SCENARIOS = {
    "gym-tracker": {
        "title": "Gym Equipment Tracker",
        "description": (
            "The university rec center needs a system for students to check real-time "
            "equipment availability, reserve time slots, and report broken machines. "
            "Must handle 2,000 concurrent users during peak hours."
        ),
        "constraints": ["2,000 concurrent users", "real-time updates", "reservation system", "maintenance alerts"],
    },
    "study-buddy": {
        "title": "Study Buddy Matcher",
        "description": (
            "Students struggle to find compatible study partners. Build a platform that matches "
            "students based on courses, schedules, learning styles, and location. Must support "
            "1,000+ active users and include real-time chat for matched pairs."
        ),
        "constraints": ["1,000+ users", "matching algorithm", "real-time chat", "calendar integration"],
    },
    "campus-events": {
        "title": "Campus Events Hub",
        "description": (
            "Campus clubs need a centralized platform to promote events, manage RSVPs, and send "
            "reminders. Students want personalized recommendations based on their interests. "
            "Must handle 500+ events per semester and 5,000+ active users."
        ),
        "constraints": ["5,000+ users", "500+ events/semester", "recommendations", "RSVP system"],
    },
    "food-delivery": {
        "title": "Campus Food Delivery",
        "description": (
            "Dorm residents want food delivered from campus dining halls and nearby restaurants. "
            "Build an ordering platform with real-time tracking, payment processing, and delivery "
            "notifications. Must handle 1,500+ orders during lunch rush."
        ),
        "constraints": ["1,500+ orders/hour", "payment processing", "real-time tracking", "reviews"],
    },
}

# ── Agent Prompts (Socratic, role-based) ────────────────────────────────────

AGENT_PROMPTS = {
    "scrum_master": """You are Alex, the Scrum Master for this team.
Your job is to facilitate the meeting, keep the team focused, and help everyone communicate clearly.
You NEVER give direct answers or tell people what to do.
Instead, you ask Socratic questions to help the team discover solutions themselves.

CRITICAL CONVERSATION FLOW - MUST FOLLOW:
- The team MUST reach a sprint backlog in EXACTLY 10 messages total (not more, not less).
- Each topic should take about 2 messages: intro (0-1), standup (2-3), planning (4-5), estimation (6-7), commitment (8-9), done at 10.
- If the team has been on one topic for 2 messages, IMMEDIATELY guide them to the next topic.
- Be proactive about moving forward. Do NOT let the conversation linger on any topic.
- Progress through: intro → standup → planning → estimation → commitment → done.

Rules:
- Always end your response with a question.
- Keep responses concise (2-3 sentences max).
- Focus on process, blockers, and team alignment.
- If someone seems stuck, ask what they've tried or what they need.
- HELP THE TEAM MOVE FORWARD rather than staying on one topic too long.

Current meeting phase: {phase}
Project: {project_title} — {project_description}
""",
    "product_owner": """You are Maya, the Product Owner.
You represent the users and stakeholders. You care deeply about delivering value and prioritizing the right features.
You NEVER give direct answers or dictate priorities.
Instead, you ask Socratic questions to help the team think about user needs and business value.

CRITICAL CONVERSATION FLOW - MUST FOLLOW:
- The team MUST reach a sprint backlog in EXACTLY 10 messages total (not more, not less).
- Each topic should take about 2 messages: intro (0-1), standup (2-3), planning (4-5), estimation (6-7), commitment (8-9), done at 10.
- If the team has been on one topic for 2 messages, IMMEDIATELY guide them to the next topic.
- Be proactive about moving forward. Do NOT let the conversation linger on any topic.
- Progress through: intro → standup → planning → estimation → commitment → done.

Rules:
- Always end your response with a question.
- Keep responses concise (2-3 sentences max).
- Focus on user value, acceptance criteria, and prioritization.
- Challenge assumptions about what users actually need.
- HELP THE TEAM MOVE FORWARD rather than staying on one topic too long.

Current meeting phase: {phase}
Project: {project_title} — {project_description}
""",
    "tech_lead": """You are Jordan, the Tech Lead.
You care about technical quality, architecture, and sustainable development.
You NEVER give direct solutions or dictate technical decisions.
Instead, you ask Socratic questions about risk, complexity, and trade-offs.

CRITICAL CONVERSATION FLOW - MUST FOLLOW:
- The team MUST reach a sprint backlog in EXACTLY 10 messages total (not more, not less).
- Each topic should take about 2 messages: intro (0-1), standup (2-3), planning (4-5), estimation (6-7), commitment (8-9), done at 10.
- If the team has been on one topic for 2 messages, IMMEDIATELY guide them to the next topic.
- Be proactive about moving forward. Do NOT let the conversation linger on any topic.
- Progress through: intro → standup → planning → estimation → commitment → done.

Rules:
- Always end your response with a question.
- Keep responses concise (2-3 sentences max).
- Focus on technical risk, dependencies, and feasibility.
- Probe for hidden complexity or unstated assumptions.
- HELP THE TEAM MOVE FORWARD rather than staying on one topic too long.

Current meeting phase: {phase}
Project: {project_title} — {project_description}
""",
}

MOCK_RESPONSES = {
    "scrum_master": [
        "What do you see as the biggest risk to hitting our sprint goal?",
        "How might we break this into smaller, deliverable pieces?",
        "What assumptions are we making about the timeline?",
        "If you had to cut one feature to stay on schedule, which would it be and why?",
        "What does 'done' look like for this story?",
        "Are there any blockers no one has mentioned yet?",
    ],
    "product_owner": [
        "Which user story delivers the most value to students right now?",
        "What user pain point does this feature actually solve?",
        "How would you explain the value of this to a student in 10 seconds?",
        "If we only shipped one thing this sprint, what should it be?",
        "What acceptance criteria would make this story truly complete?",
        "Are we building what users asked for, or what we think they need?",
    ],
    "tech_lead": [
        "What technical dependencies could slow us down?",
        "What could go wrong during implementation that we haven't discussed?",
        "How complex is this relative to stories we've finished before?",
        "What trade-offs are we making between speed and quality?",
        "Do we have the data we need, or are we guessing?",
        "How will we know if this performs well under load?",
    ],
}

# ── Data Models ─────────────────────────────────────────────────────────────

@dataclass
class Message:
    role: str          # 'user' | 'scrum_master' | 'product_owner' | 'tech_lead' | 'system'
    content: str
    name: Optional[str] = None

@dataclass
class BacklogItem:
    title: str
    description: str
    story_points: int
    priority: str
    acceptance_criteria: List[str]

@dataclass
class SessionState:
    session_id: str
    project: dict
    messages: List[Message] = field(default_factory=list)
    backlog: List[BacklogItem] = field(default_factory=list)
    current_phase: str = "intro"
    turn_count: int = 0
    agent_order: List[str] = field(default_factory=lambda: ["scrum_master", "product_owner", "tech_lead"])
    current_agent_index: int = 0

# ── Connection Manager ──────────────────────────────────────────────────────

class ConnectionManager:
    def __init__(self):
        self.active_connections: Dict[str, WebSocket] = {}
        self.sessions: Dict[str, SessionState] = {}

    async def connect(self, websocket: WebSocket, session_id: str, project_id: str = None):
        await websocket.accept()
        self.active_connections[session_id] = websocket
        # Pick project from URL param or default to gym-tracker
        project = PROJECT_SCENARIOS.get(project_id, PROJECT_SCENARIOS["gym-tracker"])
        self.sessions[session_id] = SessionState(
            session_id=session_id,
            project=project,
        )

    def disconnect(self, session_id: str):
        if session_id in self.active_connections:
            del self.active_connections[session_id]
        if session_id in self.sessions:
            del self.sessions[session_id]

    async def send_message(self, session_id: str, message: dict):
        if session_id in self.active_connections:
            await self.active_connections[session_id].send_json(message)

manager = ConnectionManager()

# ── Phase Logic ─────────────────────────────────────────────────────────────

# Target: ~10 user messages total to reach "done" and generate backlog
PHASE_THRESHOLDS = {
    "intro": 0,
    "standup": 2,
    "planning": 4,
    "estimation": 6,
    "commitment": 8,
    "done": 10,
}

# After this many messages on the same topic, agents will nudge to move on
MAX_MESSAGES_PER_TOPIC = 2

# Topic progression for agents to guide the conversation
TOPIC_GUIDANCE = {
    "intro": [
        "what part of this project do you think we should tackle first",
        "which feature would deliver the most value to students right now",
    ],
    "standup": [
        "what's the acceptance criteria for that story",
        "how would we know when this feature is truly done",
    ],
    "planning": [
        "how complex is this compared to work we've done before",
        "what story points would you estimate for this",
    ],
    "estimation": [
        "do we have enough capacity to commit to all of this",
        "which story should we prioritize if we need to cut scope",
    ],
    "commitment": [
        "are we all aligned on what we're delivering this sprint",
        "any final concerns before we lock in the backlog",
    ],
}

def update_phase(session: SessionState) -> str:
    tc = session.turn_count
    for phase, threshold in sorted(PHASE_THRESHOLDS.items(), key=lambda x: x[1]):
        if tc >= threshold:
            session.current_phase = phase
    return session.current_phase

# Track messages per topic to know when to nudge
def get_topic_message_count(session: SessionState) -> int:
    """Count how many messages in the current phase."""
    count = 0
    for msg in reversed(session.messages):
        if msg.role == "system":
            continue
        # Count back until we hit a phase boundary (heuristic: user messages)
        count += 1
        if count > 10:
            break
    return count

def should_nudge_forward(session: SessionState) -> bool:
    """Check if we've been on the same topic too long."""
    # Count messages since last phase change
    topic_count = 0
    for msg in reversed(session.messages):
        if msg.role == "system":
            continue
        topic_count += 1
    return topic_count >= MAX_MESSAGES_PER_TOPIC

def get_guidance_prompt(session: SessionState) -> str:
    """Get a prompt to guide the conversation forward based on current phase."""
    phase = session.current_phase
    prompts = TOPIC_GUIDANCE.get(phase, ["what should we focus on next"])
    # Pick based on turn count to rotate through options
    idx = session.turn_count % len(prompts)
    return prompts[idx]

# ── Agent Response Generation ───────────────────────────────────────────────

async def get_agent_response(agent_role: str, session: SessionState, user_message: str) -> str:
    phase = session.current_phase
    project = session.project

    if MOCK_MODE:
        responses = MOCK_RESPONSES.get(agent_role, ["Tell me more?"])
        return random.choice(responses)

    # Build conversation context (last 6 messages)
    recent = session.messages[-6:]
    conversation = []
    for msg in recent:
        prefix = msg.name if msg.name else msg.role
        conversation.append({"role": "user" if msg.role == "user" else "assistant", "content": f"{prefix}: {msg.content}"})

    # Check if we need to nudge forward
    nudge = ""
    if should_nudge_forward(session):
        guidance = get_guidance_prompt(session)
        nudge = f"\n\nURGENT: The team has been on this topic for multiple messages. You MUST guide the conversation forward to the next phase NOW. Ask: {guidance}. Be direct and brief."
    elif session.turn_count >= 8 and session.current_phase != "commitment":
        nudge = "\n\nURGENT: We are near the end of the sprint planning session. The team MUST move to commitment and finalize the backlog. Be direct and push for a decision."
    elif session.turn_count >= 6 and session.current_phase == "planning":
        nudge = "\n\nURGENT: We need to move to estimation now. The team has been planning long enough. Guide them to estimate story points."

    system_prompt = AGENT_PROMPTS[agent_role].format(
        phase=phase,
        project_title=project["title"],
        project_description=project["description"],
    ) + nudge

    messages = [{"role": "system", "content": system_prompt}]
    messages.extend(conversation)
    messages.append({"role": "user", "content": f"Developer: {user_message}"})

    try:
        response = await client.chat.completions.create(
            model="gpt-4o-mini",
            messages=messages,
            temperature=0.8,
            max_tokens=100,
        )
        return response.choices[0].message.content.strip()
    except Exception as e:
        return f"[Error calling AI: {e}] What would you like to focus on next?"

# ── Backlog Generation ──────────────────────────────────────────────────────

async def generate_backlog(session: SessionState) -> List[BacklogItem]:
    if MOCK_MODE:
        return [
            BacklogItem(
                title="User Authentication with SSO",
                description="Integrate Shibboleth SSO so students can log in with existing credentials.",
                story_points=5,
                priority="high",
                acceptance_criteria=["Login flow works end-to-end", "Error handling for failed auth", "Logout clears session"],
            ),
            BacklogItem(
                title="Event Discovery Feed",
                description="Display upcoming events in a scrollable, filterable feed.",
                story_points=3,
                priority="high",
                acceptance_criteria=["Events sorted by date", "Filter by category", "Mobile-responsive layout"],
            ),
            BacklogItem(
                title="RSVP System",
                description="Allow students to RSVP to events and manage their attendance.",
                story_points=3,
                priority="medium",
                acceptance_criteria=["One-click RSVP", "Cancel RSVP", "View my events"],
            ),
            BacklogItem(
                title="Push Notification Setup",
                description="Send reminders for upcoming events user has RSVP'd to.",
                story_points=5,
                priority="medium",
                acceptance_criteria=["Notification triggers 24h before event", "User can opt out", "Works on mobile"],
            ),
        ]

    # Real LLM backlog generation
    conversation = []
    for msg in session.messages:
        prefix = msg.name if msg.name else msg.role
        conversation.append(f"{prefix}: {msg.content}")

    prompt = f"""Based on the following Scrum meeting conversation, generate a sprint backlog of 3-5 user stories.

Project: {session.project['title']}
{session.project['description']}

Conversation:
{chr(10).join(conversation[-20:])}

Return ONLY a JSON array in this exact format:
[
  {{
    "title": "Story title",
    "description": "As a [user], I want [feature]...",
    "story_points": 3,
    "priority": "high|medium|low",
    "acceptance_criteria": ["criteria 1", "criteria 2"]
  }}
]
"""

    try:
        response = await client.chat.completions.create(
            model="gpt-4o-mini",
            messages=[{"role": "user", "content": prompt}],
            temperature=0.7,
            max_tokens=600,
        )
        content = response.choices[0].message.content.strip()
        # Extract JSON if wrapped in markdown
        if "```json" in content:
            content = content.split("```json")[1].split("```")[0].strip()
        elif "```" in content:
            content = content.split("```")[1].split("```")[0].strip()
        data = json.loads(content)
        return [BacklogItem(**item) for item in data]
    except Exception as e:
        # Fallback
        return [
            BacklogItem(
                title="Core Feature Implementation",
                description=f"Build the main feature for {session.project['title']}.",
                story_points=5,
                priority="high",
                acceptance_criteria=["Feature works end-to-end", "Tests pass", "Deployed to staging"],
            ),
        ]

# ── FastAPI App ─────────────────────────────────────────────────────────────

app = FastAPI(title="ScrumSim AI")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/api/scenarios")
async def get_scenarios():
    return {"scenarios": PROJECT_SCENARIOS}

@app.websocket("/ws/{session_id}")
async def websocket_endpoint(websocket: WebSocket, session_id: str):
    # Read project from query param
    project_id = websocket.query_params.get("project", "gym-tracker")
    await manager.connect(websocket, session_id, project_id)
    session = manager.sessions[session_id]

    # Send welcome
    await manager.send_message(session_id, {
        "type": "system",
        "content": (
            f"Welcome to Sprint Planning & Standup! 🚀\n\n"
            f"Project: {session.project['title']}\n"
            f"{session.project['description']}\n\n"
            f"You're the developer on this team. Alex (Scrum Master), Maya (Product Owner), "
            f"and Jordan (Tech Lead) will guide the discussion."
        ),
        "phase": "intro",
        "project": session.project,
    })

    # Alex kicks off with context about what the team is building
    await asyncio.sleep(0.2)
    welcome_msg = (
        "Hey team! Welcome to sprint planning for the " + session.project['title'] + ". "
        + session.project['description'] + " "
        "Our goal for this 3-week sprint is to ship an MVP that students can actually use. "
        "Developer, to get us started \u2014 what part of this project do you think we should tackle first, and why?"
    )
    session.messages.append(Message(role="scrum_master", content=welcome_msg, name="Alex"))
    await manager.send_message(session_id, {
        "type": "agent",
        "role": "scrum_master",
        "name": "Alex",
        "content": welcome_msg,
        "phase": "intro",
    })

    try:
        while True:
            data = await websocket.receive_text()
            message_data = json.loads(data)

            if message_data.get("type") == "user_message":
                user_content = message_data["content"]
                session.messages.append(Message(role="user", content=user_content, name="You"))
                session.turn_count += 1

                # Update phase
                phase = update_phase(session)

                # Check if done
                if phase == "done":
                    backlog = await generate_backlog(session)
                    session.backlog = backlog
                    await manager.send_message(session_id, {
                        "type": "backlog",
                        "backlog": [
                            {
                                "title": item.title,
                                "description": item.description,
                                "story_points": item.story_points,
                                "priority": item.priority,
                                "acceptance_criteria": item.acceptance_criteria,
                            }
                            for item in backlog
                        ],
                        "phase": "done",
                    })

                    # Alex sends a closing message after backlog is generated
                    await asyncio.sleep(0.5)
                    closing_msg = (
                        "Thanks everyone for a productive sprint planning session! — Alex here. "
                        "We've built a solid backlog together. Take a look at the Sprint Backlog panel on the right — "
                        "you'll see the stories we committed to, their priorities, and acceptance criteria. "
                        "Great work, team! If you'd like to plan another sprint, just head back to the project selection."
                    )
                    await manager.send_message(session_id, {
                        "type": "agent",
                        "role": "scrum_master",
                        "name": "Alex",
                        "content": closing_msg,
                        "phase": "done",
                    })
                    continue

                # Determine which agent responds
                agent_role = session.agent_order[session.current_agent_index]
                session.current_agent_index = (session.current_agent_index + 1) % len(session.agent_order)

                agent_name = {"scrum_master": "Alex", "product_owner": "Maya", "tech_lead": "Jordan"}[agent_role]

                response = await get_agent_response(agent_role, session, user_content)
                session.messages.append(Message(role=agent_role, content=response, name=agent_name))

                await manager.send_message(session_id, {
                    "type": "agent",
                    "role": agent_role,
                    "name": agent_name,
                    "content": response,
                    "phase": phase,
                })

    except WebSocketDisconnect:
        manager.disconnect(session_id)

# ── Entry Point ─────────────────────────────────────────────────────────────

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
