# 🤖 ScrumSim AI

**An AI-powered Scrum meeting simulator that helps developers practice sprint planning, collaboration, and technical decision-making.**

ScrumSim AI is an interactive full-stack application developed as my final project for Practical AI at Appalachian State University.

The application places the user in the role of a developer participating in a simulated Scrum meeting alongside three AI-powered teammates. Through role-based AI agents and Socratic questioning, users work through project requirements, priorities, technical challenges, and sprint commitments.

Rather than making decisions for the user, ScrumSim AI encourages critical thinking and simulates the collaborative decision-making process of a real software development team.

---

## ✨ Features

- **Interactive Scrum Meetings:** Participate in a simulated sprint planning meeting as a development team member.
- **AI-Powered Team Members:** Collaborate with three AI agents representing different Scrum roles.
- **Socratic Questioning:** AI agents ask guided questions to encourage critical thinking instead of simply providing answers.
- **Role-Based AI Responses:** Each agent approaches discussions from a different perspective.
- **Real-Time Communication:** WebSockets support live communication between the frontend and backend.
- **Project Scenarios:** Practice with multiple simulated project scenarios.
- **Sprint Planning:** Discuss priorities, requirements, technical risks, and story estimates.
- **Automatic Sprint Backlog Generation:** Generate a structured sprint backlog from the meeting discussion.
- **Mock Mode:** Continue exploring the application when a live AI API key is unavailable.

## 👥 Meet the AI Team

ScrumSim AI includes three AI-powered team members, each with a distinct responsibility.

| Team Member | Scrum Role | Responsibility |
|---|---|---|
| Alex | Scrum Master | Guides the meeting, maintains focus, and facilitates the Scrum process. |
| Maya | Product Owner | Focuses on user needs, priorities, business value, and acceptance criteria. |
| Jordan | Tech Lead | Evaluates technical feasibility, dependencies, complexity, and potential risks. |

The user participates as the developer, contributing to discussions and working with the AI team to make sprint planning decisions.

## 🔄 How It Works

1. **Choose a Scenario:** Select a project scenario to begin a simulated Scrum meeting.
2. **Join the Team:** Participate as the developer alongside the three AI team members.
3. **Discuss Requirements:** Work through project goals, user needs, and priorities.
4. **Evaluate Technical Decisions:** Discuss dependencies, risks, complexity, and story estimates.
5. **Establish Sprint Commitments:** Collaborate with the team to determine what work should be included in the sprint.
6. **Generate the Backlog:** Receive a structured sprint backlog based on the meeting discussion.

The goal is to create a practical learning environment where users develop their understanding of Scrum through participation rather than passive instruction.

## 🛠️ Tech Stack

### Frontend
- React
- TypeScript
- Vite
- React Router
- Tailwind CSS
- Lucide React

### Backend
- Python
- FastAPI
- WebSockets
- Pydantic
- OpenAI-compatible API
- Abacus.AI RouteLLM

### AI-Assisted Development
- Hermes AI Agent

## 📁 Project Structure

```text
scrum-sim-ai/
│
├── backend/
│   ├── main.py
│   ├── requirements.txt
│   └── ...
│
├── frontend/
│   ├── src/
│   ├── public/
│   ├── package.json
│   └── ...
│
└── README.md
```

## 🚀 Getting Started

Follow these instructions to run ScrumSim AI locally.

### Prerequisites

Make sure you have the following installed:

- Python
- Node.js
- npm
- Git

A compatible AI API key is required for live AI-generated responses. The application also supports mock mode when an API key is unavailable.

### 1. Clone the Repository

```bash
git clone https://github.com/vannafay/scrum-sim-ai.git

cd scrum-sim-ai
```

### 2. Set Up the Backend

Navigate to the backend directory:

```bash
cd backend
```

Create a Python virtual environment:

```bash
python -m venv .venv
```

Activate the environment.

**Windows PowerShell:**

```powershell
.venv\Scripts\Activate.ps1
```

**macOS / Linux:**

```bash
source .venv/bin/activate
```

Install the required dependencies:

```bash
pip install -r requirements.txt
```

### 3. Configure the AI API Key

Set your `OPENAI_API_KEY` environment variable.

**Windows PowerShell:**

```powershell
$env:OPENAI_API_KEY="your-api-key"
```

**macOS / Linux:**

```bash
export OPENAI_API_KEY="your-api-key"
```

The backend uses an OpenAI-compatible client configured for Abacus.AI RouteLLM.

If an API key is unavailable, the application can run using mock responses.

### 4. Start the Backend

From the backend directory, run:

```bash
uvicorn main:app --reload
```

The backend will run at:

```text
http://localhost:8000
```

### 5. Start the Frontend

Open a second terminal window and navigate to the project directory.

```bash
cd scrum-sim-ai/frontend
```

Install the frontend dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Open the local URL provided by Vite in your browser.

You should now be able to interact with ScrumSim AI!

## 🎓 What I Learned

Developing ScrumSim AI provided hands-on experience with several areas of software development and artificial intelligence:

- Designing and implementing role-based AI agents.
- Using Socratic prompting to encourage critical thinking.
- Exploring AI applications in Agile and Scrum workflows.
- Building a full-stack application using React, TypeScript, and Python.
- Developing backend services with FastAPI.
- Implementing real-time communication with WebSockets.
- Connecting frontend components to AI-powered backend services.
- Exploring AI-assisted software development using Hermes.
- Translating a practical software engineering problem into an interactive application.

## 💡 Motivation

I created ScrumSim AI to explore how artificial intelligence could make learning software development processes more interactive.

Scrum is best understood through collaboration and participation. By simulating a development team with distinct responsibilities, this project gives users an opportunity to practice the conversations and decisions that happen during real sprint planning meetings.

I am particularly interested in the intersection of artificial intelligence and software engineering, and this project allowed me to explore how AI agents can support rather than replace human decision-making.

## 👩‍💻 Author

**Savannah Heafner**

Computer Science Student | Appalachian State University

GitHub: [@vannafay](https://github.com/vannafay)

---

*Developed as a final project for Practical AI at Appalachian State University.*
