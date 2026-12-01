# 🤖 ScrumSim AI

ScrumSim AI is an interactive Scrum meeting simulator that I created as my final project for my **Practical AI class at Appalachain State University**. 🎓

I built the project with **Hermes**, an AI agent, to explore how AI can be used to create a practical and interactive learning experience. The user takes the role of a developer and participates in sprint planning with a team of AI-powered Scrum agents.

## 📌 About the Project

ScrumSim AI simulates a Scrum meeting with three AI team members:

- **Alex — Scrum Master:** Keeps the meeting focused and guides the team through the Scrum process. 🧭
- **Maya — Product Owner:** Focuses on user needs, priorities, business value, and acceptance criteria. 🎯
- **Jordan — Tech Lead:** Focuses on technical risks, dependencies, complexity, and feasibility. 💻

Instead of simply giving the user answers, the agents use Socratic questions to help the user think through decisions.

During the simulation, the user works through project priorities, requirements, technical risks, story estimates, and sprint commitments. At the end of the meeting, ScrumSim AI generates a sprint backlog based on the discussion. 🚀

## 💡 Why I Made It

I wanted to create something that combined AI with a realistic team workflow.

Scrum meetings can be difficult to understand without participating in one. This project gives users a way to practice sprint planning, estimation, decision-making, and team communication in a simulated environment.

It also gave me an opportunity to explore AI-assisted software development by using Hermes to help build a full-stack application.

## ✨ Features

- Interactive Scrum meeting simulation
- Three AI-powered Scrum team roles
- Role-based and Socratic prompting
- Real-time communication using WebSockets
- Guided sprint planning process
- Multiple practice scenarios
- Automatic sprint backlog generation
- Story points, priorities, and acceptance criteria
- Mock mode when an API key is unavailable

## 🔄 How It Works

1. The user selects a project scenario.
2. The user joins the simulated meeting as the developer.
3. The AI team members ask questions based on their roles.
4. The user works through priorities, requirements, risks, and estimates.
5. The team reaches a sprint commitment.
6. ScrumSim AI generates a sprint backlog from the conversation. ✅

The goal is not for the AI to make every decision. The goal is to help the user think through decisions as a member of a Scrum team.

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
- OpenAI-compatible API
- Abacus.AI RouteLLM

### AI-Assisted Development

- Hermes AI Agent 🤖

## ▶️ Running the Project

### Prerequisites

Make sure the following are installed:

- Python
- Node.js
- npm
- Git

An API key is required for live AI-generated responses. Without one, the backend will run in mock mode.

### 1. Clone the Repository

```bash
git clone https://github.com/vannafay/scrum-sim-ai.git
cd scrum-sim-ai
```

### 2. Set Up the Backend

Move into the backend folder:

```bash
cd backend
```

Create a Python virtual environment:

```bash
python -m venv .venv
```

Activate it on macOS or Linux:

```bash
source .venv/bin/activate
```

Activate it on Windows PowerShell:

```powershell
.venv\Scripts\Activate.ps1
```

Install the backend dependencies:

```bash
pip install -r requirements.txt
```

### 3. Configure the API Key

Set the `OPENAI_API_KEY` environment variable.

On macOS or Linux:

```bash
export OPENAI_API_KEY="your-api-key"
```

On Windows PowerShell:

```powershell
$env:OPENAI_API_KEY="your-api-key"
```

The backend uses an OpenAI-compatible client configured for Abacus.AI RouteLLM. If an API key is unavailable, ScrumSim AI automatically uses mock responses.

### 4. Start the Backend

```bash
uvicorn main:app --reload
```

The backend will be available at `http://localhost:8000`.

### 5. Start the Frontend

Keep the backend running and open a second terminal.

From the project's root folder, run:

```bash
cd frontend
npm install
npm run dev
```

Open the local address displayed by Vite in your browser. 🎉

## 📚 What I Learned

This project helped me gain experience with:

- AI agents and role-based prompting
- Socratic prompting
- AI-assisted software development
- React and TypeScript
- Python and FastAPI
- Real-time communication with WebSockets
- Connecting a frontend to an AI-powered backend
- Designing AI around a practical use case
- Building a full-stack project with an AI agent

## 🎓 Course Information

This project was created as the final project for my **Practical AI class at Appalachain State University**.

The application was built with the help of **Hermes, an AI agent**. 🤖

## 👩‍💻 Author

Created by [vannafay](https://github.com/vannafay).

## 🔗 Repository

[View ScrumSim AI on GitHub](https://github.com/vannafay/scrum-sim-ai)
