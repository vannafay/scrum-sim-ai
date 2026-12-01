import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Send, ClipboardList, MessageSquare, Zap, CheckCircle2, Users, ChevronUp, ChevronDown, Info, PanelLeftClose, PanelLeftOpen, Sparkles, ArrowLeft, Maximize2, Minimize2 } from 'lucide-react';

interface Message {
  role: string;
  content: string;
  name?: string;
}

interface BacklogItem {
  title: string;
  description: string;
  story_points: number;
  priority: string;
  acceptance_criteria: string[];
}

const PHASE_LABELS: Record<string, string> = {
  intro: 'Introduction',
  standup: 'Daily Standup',
  planning: 'Sprint Planning',
  estimation: 'Story Estimation',
  commitment: 'Sprint Commitment',
  done: 'Sprint Backlog Ready',
};

const PHASE_COLORS: Record<string, string> = {
  intro: 'bg-gray-500',
  standup: 'bg-blue-500',
  planning: 'bg-indigo-500',
  estimation: 'bg-amber-500',
  commitment: 'bg-emerald-500',
  done: 'bg-green-500',
};

const AGENTS = [
  { name: 'Alex', role: 'Scrum Master', color: 'bg-blue-500', textColor: 'text-blue-400', icon: '👨‍💼', description: 'Facilitates the sprint planning session and ensures the team follows Scrum practices. Asks probing questions to guide decision-making.' },
  { name: 'Maya', role: 'Product Owner', color: 'bg-green-500', textColor: 'text-green-400', icon: '👩‍💻', description: 'Represents the stakeholders and defines what needs to be built. Prioritizes features based on business value and user needs.' },
  { name: 'Jordan', role: 'Tech Lead', color: 'bg-purple-500', textColor: 'text-purple-400', icon: '👨‍💻', description: 'Provides technical expertise and estimates implementation complexity. Identifies risks and dependencies in the technical approach.' },
];

const USER = { name: 'You', role: 'Developer', color: 'bg-orange-500', textColor: 'text-orange-400', icon: '🧑‍💻', description: 'You are the developer on this team. Participate in sprint planning by sharing your thoughts on priorities, estimating stories, and committing to work for the sprint.' };

// Scrum term definitions for tooltips
const SCRUM_TERMS: Record<string, string> = {
  'MVP': 'Minimum Viable Product — the simplest version of a product that can be released to early users to gather feedback.',
  'story': 'A user story is a short, simple description of a feature told from the perspective of the user. Example: "As a student, I want to see gym equipment availability so I can plan my workout."',
  'sprint': 'A fixed time period (usually 1-3 weeks) during which a team works to complete a set amount of work.',
  'backlog': 'A prioritized list of features, bugs, and technical work that the team needs to complete.',
  'standup': 'A short daily meeting where team members share what they did yesterday, what they\'re doing today, and any blockers.',
  'scrum master': 'The team facilitator who ensures Scrum practices are followed and removes obstacles.',
  'product owner': 'The person who represents stakeholders and prioritizes what the team builds.',
  'acceptance criteria': 'Conditions that a feature must meet to be considered complete and working.',
  'story points': 'A unit of measure for estimating the effort required to complete a user story.',
  'commitment': 'The team\'s agreement on what work they can realistically complete during the sprint.',
  'estimation': 'The process of predicting how much effort a task will require.',
  'blocker': 'An obstacle that prevents a team member from making progress on their work.',
};

// Tooltip component for Scrum terms
function TooltipTerm({ text }: { text: string }) {
  const [showTooltip, setShowTooltip] = useState(false);
  const definition = SCRUM_TERMS[text];
  if (!definition) return <>{text}</>;

  return (
    <span className="relative inline">
      <span
        className="border-b border-dotted border-amber-400/60 text-amber-300 cursor-pointer"
        onMouseEnter={() => setShowTooltip(true)}
        onMouseLeave={() => setShowTooltip(false)}
      >
        {text}
      </span>
      {showTooltip && (
        <span className="fixed px-3 py-2 bg-slate-900 border border-slate-600 rounded-lg text-xs text-slate-200 w-64 max-w-[90vw] shadow-xl z-[100] pointer-events-none animate-fade-in"
          style={{ bottom: 'auto', top: 'auto', left: 'auto', right: 'auto' }}
        >
          {definition}
        </span>
      )}
    </span>
  );
}

// Process message content to highlight Scrum terms (only first occurrence per message)
function ProcessedMessage({ content }: { content: string }) {
  const seenTerms = new Set<string>();
  const result: React.ReactNode[] = [];
  let remaining = content;

  // Build a regex that matches any Scrum term
  const termList = Object.keys(SCRUM_TERMS);
  const pattern = new RegExp(`\\b(${termList.join('|')})\\b`, 'gi');

  let lastIndex = 0;
  let match;

  while ((match = pattern.exec(content)) !== null) {
    const term = match[0];
    const termKey = term.toLowerCase();

    // Add text before the match
    if (match.index > lastIndex) {
      result.push(remaining.slice(lastIndex, match.index));
    }

    if (seenTerms.has(termKey)) {
      // Already seen this term in this message, render as plain text
      result.push(term);
    } else {
      seenTerms.add(termKey);
      // Find the canonical casing from SCRUM_TERMS
      const canonicalTerm = termList.find(t => t.toLowerCase() === termKey) || term;
      result.push(<TooltipTerm key={`${termKey}-${match.index}`} text={canonicalTerm} />);
    }

    lastIndex = match.index + term.length;
  }

  // Add remaining text
  if (lastIndex < content.length) {
    result.push(remaining.slice(lastIndex));
  }

  return <>{result}</>;
}

// Typing indicator component
function TypingIndicator({ name }: { name: string }) {
  const agent = AGENTS.find(a => a.name === name);
  const color = agent?.color || 'bg-slate-500';
  const icon = agent?.icon || '💬';

  return (
    <div className="flex gap-3 flex-row">
      <div className={`w-10 h-10 rounded-full ${color} flex items-center justify-center text-lg shrink-0 mt-1 animate-pulse`}>
        {icon}
      </div>
      <div className="flex flex-col items-start max-w-[75%]">
        <span className="text-xs font-semibold text-slate-400 mb-1">{name} is typing...</span>
        <div className="bg-slate-800/70 border border-slate-700/50 rounded-2xl rounded-tl-sm px-4 py-3 flex items-center gap-1">
          <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
          <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
          <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
        </div>
      </div>
    </div>
  );
}

// Animated message bubble
function MessageBubble({ msg, index }: { msg: Message; index: number }) {
  const isUser = msg.role === 'user';
  const msgName = msg.name || (isUser ? 'You' : 'Agent');
  const agent = AGENTS.find(a => a.name === msgName);
  const agentColor = isUser ? 'bg-orange-500' : (agent?.color || 'bg-slate-500');
  const agentIcon = isUser ? USER.icon : (agent?.icon || '👤');

  return (
    <div 
      className={`flex gap-3 ${isUser ? 'flex-row-reverse' : 'flex-row'} animate-fade-in-up`}
      style={{ animationDelay: `${index * 50}ms` }}
    >
      <div className={`relative w-10 h-10 rounded-full ${agentColor} flex items-center justify-center text-lg shrink-0 mt-1 transition-all duration-300 hover:scale-110`}>
        {agentIcon}
      </div>

      <div className={`max-w-[75%] ${isUser ? 'items-end' : 'items-start'} flex flex-col`}>
        <div
          className={`px-4 py-3 rounded-2xl text-sm leading-relaxed transition-all duration-200 hover:shadow-md ${
            isUser
              ? 'bg-orange-500/10 text-orange-100 border border-orange-500/20 rounded-tr-sm hover:bg-orange-500/20'
              : 'bg-slate-800/70 text-slate-200 border border-slate-700/50 rounded-tl-sm hover:bg-slate-800/90'
          }`}
        >
          <ProcessedMessage content={msg.content} />
        </div>
      </div>
    </div>
  );
}

function App() {
  const { projectId } = useParams();
  const navigate = useNavigate();
  const [sessionId] = useState(() => `session_${Date.now()}`);
  const [ws, setWs] = useState<WebSocket | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [phase, setPhase] = useState('intro');
  const [backlog, setBacklog] = useState<BacklogItem[]>([]);
  const [project, setProject] = useState<{ title: string; description: string; constraints?: string[] } | null>(null);
  const [activeSpeaker, setActiveSpeaker] = useState<string | null>(null);
  const [typingAgent, setTypingAgent] = useState<string | null>(null);
  const [infoExpanded, setInfoExpanded] = useState(false);
  const [leftSidebarOpen, setLeftSidebarOpen] = useState(true);
  const [backlogExpanded, setBacklogExpanded] = useState(false);
  const [showCloseMessage, setShowCloseMessage] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const websocket = new WebSocket(`ws://localhost:8000/ws/${sessionId}?project=${projectId || 'gym-tracker'}`);

    websocket.onopen = () => {};
    websocket.onclose = () => {};

    websocket.onmessage = (event) => {
      const data = JSON.parse(event.data);

      if (data.type === 'system') {
        setPhase(data.phase);
        if (data.project) setProject(data.project);
      } else if (data.type === 'agent') {
        setTypingAgent(data.name);
        setTimeout(() => {
          setTypingAgent(null);
          setMessages((prev) => [...prev, { role: data.role, content: data.content, name: data.name }]);
          setPhase(data.phase);
          setActiveSpeaker(data.name);
          setTimeout(() => setActiveSpeaker(null), 1500);
        }, 400);
      } else if (data.type === 'backlog') {
        setBacklog(data.backlog);
        setPhase('done');
        setShowCloseMessage(true);
      }
    };

    setWs(websocket);
    return () => websocket.close();
  }, [sessionId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, typingAgent]);

  const sendMessage = () => {
    if (!input.trim() || !ws || phase === 'done') return;
    ws.send(JSON.stringify({ type: 'user_message', content: input }));
    setMessages((prev) => [...prev, { role: 'user', content: input, name: 'You' }]);
    setInput('');
    inputRef.current?.focus();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') sendMessage();
  };

  return (
    <div className="flex h-screen bg-[#0a0e1a] text-slate-100 overflow-hidden">
      {/* Left Sidebar - Collapsible */}
      <aside className={`border-r border-slate-800/50 bg-[#0f1525]/80 flex flex-col transition-all duration-300 ${leftSidebarOpen ? 'w-72' : 'w-0 overflow-hidden'}`}>
        <div className="p-4 border-b border-slate-800/50">
          <div className="flex items-center gap-2 mb-1">
            <Users className="w-4 h-4 text-slate-400" />
            <h2 className="text-sm font-semibold text-slate-300">Team</h2>
          </div>
          <p className="text-xs text-slate-500">Sprint Planning Session</p>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {AGENTS.map((agent) => (
            <div
              key={agent.name}
              className={`flex items-center gap-3 p-3 rounded-lg border transition-all duration-300 ${
                activeSpeaker === agent.name
                  ? 'border-slate-500/30 bg-slate-800/50'
                  : 'border-transparent hover:bg-slate-800/30'
              }`}
            >
              <div className={`w-10 h-10 rounded-full ${agent.color} flex items-center justify-center text-lg shrink-0 transition-transform duration-300 ${activeSpeaker === agent.name ? 'scale-110 ring-2 ring-white/20' : ''}`}>
                {agent.icon}
              </div>
              <div>
                <p className="text-sm font-medium text-slate-200">{agent.name}</p>
                <p className="text-xs text-slate-500">{agent.role}</p>
              </div>
              {activeSpeaker === agent.name && (
                <div className="ml-auto flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
                  <span className="text-[10px] text-amber-400">speaking</span>
                </div>
              )}
            </div>
          ))}

          <div className="flex items-center gap-3 p-3 rounded-lg border border-orange-500/30 bg-slate-800/50">
            <div className="w-10 h-10 rounded-full bg-orange-500 flex items-center justify-center text-lg shrink-0">
              {USER.icon}
            </div>
            <div>
              <p className="text-sm font-medium text-slate-200">{USER.name}</p>
              <p className="text-xs text-slate-500">{USER.role}</p>
            </div>
          </div>
        </div>

        {/* Project Overview - Expandable */}
        {project && (
          <div className="border-t border-slate-800/50 max-h-[40vh] flex flex-col">
            <button
              onClick={() => setInfoExpanded(!infoExpanded)}
              className="w-full flex items-center justify-between px-4 py-3 hover:bg-slate-800/50 transition-colors shrink-0"
            >
              <div className="flex items-center gap-2">
                <Info className="w-4 h-4 text-amber-400" />
                <span className="text-sm font-semibold text-slate-200">Project Overview</span>
              </div>
              {infoExpanded ? (
                <ChevronDown className="w-4 h-4 text-slate-400" />
              ) : (
                <ChevronUp className="w-4 h-4 text-slate-400" />
              )}
            </button>

            {infoExpanded && (
              <div className="px-4 pb-4 space-y-4 overflow-y-auto">
                <div>
                  <p className="text-sm font-medium text-slate-200">{project.title}</p>
                  <p className="text-xs text-slate-400 mt-1 leading-relaxed">{project.description}</p>
                  {project.constraints && (
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {project.constraints.map((c) => (
                        <span key={c} className="px-2 py-0.5 rounded-md bg-slate-800 text-[10px] text-slate-400 border border-slate-700">
                          {c}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="border-t border-slate-800/50 pt-3">
                  <p className="text-xs font-semibold text-slate-400 mb-2">Team Members</p>
                  <div className="space-y-3">
                    {AGENTS.map((agent) => (
                      <div key={agent.name} className="flex gap-2">
                        <div className={`w-7 h-7 rounded-full ${agent.color} flex items-center justify-center text-xs shrink-0`}>
                          {agent.icon}
                        </div>
                        <div>
                          <p className="text-xs font-medium text-slate-300">{agent.name} — {agent.role}</p>
                          <p className="text-[10px] text-slate-500 leading-relaxed">{agent.description}</p>
                        </div>
                      </div>
                    ))}
                    <div className="flex gap-2">
                      <div className="w-7 h-7 rounded-full bg-orange-500 flex items-center justify-center text-xs shrink-0">
                        {USER.icon}
                      </div>
                      <div>
                        <p className="text-xs font-medium text-slate-300">{USER.name} — {USER.role}</p>
                        <p className="text-[10px] text-slate-500 leading-relaxed">{USER.description}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </aside>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col min-w-0 relative">
        {/* Header */}
        <header className="flex items-center justify-between px-6 py-3 border-b border-slate-800/50 bg-[#0f1525]/90 backdrop-blur">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setLeftSidebarOpen(!leftSidebarOpen)}
              className="p-1.5 rounded-lg hover:bg-slate-800/50 transition-colors"
              title={leftSidebarOpen ? 'Hide sidebar' : 'Show sidebar'}
            >
              {leftSidebarOpen ? (
                <PanelLeftClose className="w-5 h-5 text-slate-400" />
              ) : (
                <PanelLeftOpen className="w-5 h-5 text-slate-400" />
              )}
            </button>
            <button
              onClick={() => navigate('/')}
              className="p-1.5 rounded-lg hover:bg-slate-800/50 transition-colors"
              title="Back to project selection"
            >
              <ArrowLeft className="w-5 h-5 text-slate-400" />
            </button>
            <Zap className="w-6 h-6 text-amber-400" />
            <h1 className="text-lg font-bold tracking-tight">ScrumSim AI</h1>
            <span className={`ml-3 px-2.5 py-0.5 rounded-full text-xs font-medium text-white ${PHASE_COLORS[phase] || 'bg-gray-500'}`}>
              {phase === 'intro' ? '' : PHASE_LABELS[phase] || phase}
            </span>
          </div>
        </header>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
          {messages.map((msg, i) => (
            <MessageBubble key={i} msg={msg} index={i} />
          ))}
          {typingAgent && <TypingIndicator name={typingAgent} />}
          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <div className="px-6 py-4 border-t border-slate-800/50 bg-[#0f1525]/90 backdrop-blur">
          {phase === 'done' ? (
            <div className="flex flex-col items-center gap-3 py-3 animate-fade-in">
              <div className="flex items-center gap-2 text-emerald-400">
                <Sparkles className="w-5 h-5" />
                <span className="text-sm font-medium">Sprint backlog finalized! Meeting complete.</span>
              </div>
              {showCloseMessage && (
                <div className="text-center max-w-lg animate-fade-in">
                  <p className="text-sm text-slate-300 mb-2">
                    Great work! You and your team have successfully planned a sprint. 
                    The backlog is ready for development.
                  </p>
                  <p className="text-xs text-slate-500 mb-4">
                    Want to try another project? Click the back arrow to select a different sprint.
                  </p>
                  <button
                    onClick={() => navigate('/')}
                    className="inline-flex items-center gap-2 px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-900 rounded-lg text-sm font-medium transition-all hover:shadow-lg hover:shadow-amber-500/20"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    Choose Another Project
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="flex gap-3">
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Share your update or respond to the team..."
                className="flex-1 bg-slate-800/80 border border-slate-700 rounded-xl px-4 py-3 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-500/50 focus:border-amber-500/50 transition-all"
              />
              <button
                onClick={sendMessage}
                disabled={!input.trim()}
                className="px-4 py-3 bg-amber-500 hover:bg-amber-400 disabled:bg-slate-700 disabled:text-slate-500 text-slate-900 rounded-xl font-medium text-sm transition-all hover:shadow-lg hover:shadow-amber-500/20 active:scale-95 flex items-center gap-2"
              >
                <Send className="w-4 h-4" />
                Send
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Right Sidebar - Backlog (collapsible/expandable) */}
      <aside className={`border-l border-slate-800/50 bg-[#0f1525]/80 flex flex-col shrink-0 transition-all duration-300 ${backlogExpanded ? 'w-[700px]' : 'w-80'}`}>
        <div className="p-4 border-b border-slate-800/50 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ClipboardList className="w-4 h-4 text-slate-400" />
            <h2 className="text-sm font-semibold text-slate-300">Sprint Backlog</h2>
          </div>
          <button
            onClick={() => setBacklogExpanded(!backlogExpanded)}
            className="p-1.5 rounded-lg hover:bg-slate-800/50 transition-colors"
            title={backlogExpanded ? 'Shrink backlog' : 'Expand backlog'}
          >
            {backlogExpanded ? (
              <Minimize2 className="w-4 h-4 text-slate-400" />
            ) : (
              <Maximize2 className="w-4 h-4 text-slate-400" />
            )}
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4">
          {backlog.length === 0 ? (
            <div className="text-center py-8">
              <MessageSquare className="w-8 h-8 text-slate-600 mx-auto mb-2" />
              <p className="text-xs text-slate-500">Continue the discussion to generate the backlog.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {backlog.map((item, i) => (
                <div key={i} className="p-3 rounded-lg bg-slate-800/70 border border-slate-700/50 hover:border-slate-600/50 transition-all hover:shadow-md animate-fade-in-up" style={{ animationDelay: `${i * 100}ms` }}>
                  <div className="flex items-center justify-between mb-1">
                    <p className="text-sm font-medium text-slate-200">{item.title}</p>
                  </div>
                  <p className="text-xs text-slate-400 mb-2 leading-relaxed">{item.description}</p>
                  <div className="flex items-center gap-2">
                    <span
                      className={`px-1.5 py-0.5 rounded text-[10px] font-medium uppercase ${
                        item.priority === 'high'
                          ? 'bg-red-500/10 text-red-400 border border-red-500/20'
                          : item.priority === 'medium'
                          ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                          : 'bg-slate-700 text-slate-400 border border-slate-600'
                      }`}
                    >
                      {item.priority}
                    </span>
                  </div>
                  {item.acceptance_criteria.length > 0 && (
                    <ul className="mt-2 space-y-1">
                      {item.acceptance_criteria.map((ac, j) => (
                        <li key={j} className="flex items-start gap-1.5 text-[11px] text-slate-500">
                          <CheckCircle2 className="w-3 h-3 text-slate-600 shrink-0 mt-0.5" />
                          {ac}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}

export default App;
