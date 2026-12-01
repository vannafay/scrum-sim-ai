import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Zap, Users, MessageSquare, Target, ArrowRight, BookOpen, Clock, Shield, ChevronDown } from 'lucide-react';

const PROJECTS = [
  {
    id: 'gym-tracker',
    title: 'Gym Equipment Tracker',
    description: 'A university rec center system for students to check real-time equipment availability, reserve time slots, and report broken machines.',
    icon: '🏋️',
    difficulty: 'Beginner',
    tags: ['Real-time', 'Mobile App', 'IoT'],
    color: 'from-blue-500/20 to-cyan-500/20',
    borderColor: 'border-blue-500/30',
    hoverBorder: 'hover:border-blue-400/50',
  },
  {
    id: 'study-buddy',
    title: 'Study Buddy Matcher',
    description: 'A platform that matches students with study partners based on courses, schedules, and learning styles.',
    icon: '📚',
    difficulty: 'Intermediate',
    tags: ['Matching Algorithm', 'Chat', 'Calendar'],
    color: 'from-purple-500/20 to-pink-500/20',
    borderColor: 'border-purple-500/30',
    hoverBorder: 'hover:border-purple-400/50',
  },
  {
    id: 'campus-events',
    title: 'Campus Events Hub',
    description: 'An event discovery and RSVP platform for campus clubs, with personalized recommendations.',
    icon: '🎉',
    difficulty: 'Intermediate',
    tags: ['Social', 'Recommendations', 'Maps'],
    color: 'from-amber-500/20 to-orange-500/20',
    borderColor: 'border-amber-500/30',
    hoverBorder: 'hover:border-amber-400/50',
  },
  {
    id: 'food-delivery',
    title: 'Campus Food Delivery',
    description: 'A food ordering and delivery system connecting campus dining with dorm residents.',
    icon: '🍕',
    difficulty: 'Advanced',
    tags: ['Payments', 'Tracking', 'Reviews'],
    color: 'from-green-500/20 to-emerald-500/20',
    borderColor: 'border-green-500/30',
    hoverBorder: 'hover:border-green-400/50',
  },
];

const SCRUM_STEPS = [
  {
    icon: <Users className="w-6 h-6 text-blue-400" />,
    title: 'Sprint Planning',
    description: 'The team gathers to decide what work to tackle in the upcoming sprint. The Product Owner presents priorities, and the team commits to a realistic scope.',
  },
  {
    icon: <Target className="w-6 h-6 text-green-400" />,
    title: 'Daily Standup',
    description: 'A quick 15-minute check-in where each team member shares: what they did yesterday, what they\'re doing today, and any blockers they face.',
  },
  {
    icon: <MessageSquare className="w-6 h-6 text-purple-400" />,
    title: 'Sprint Review',
    description: 'The team demonstrates completed work to stakeholders. It\'s a chance to gather feedback and celebrate progress.',
  },
  {
    icon: <BookOpen className="w-6 h-6 text-amber-400" />,
    title: 'Retrospective',
    description: 'A reflection session where the team discusses what went well, what could improve, and commits to one actionable change.',
  },
];

function LandingPage() {
  const navigate = useNavigate();
  const [selectedProject, setSelectedProject] = useState<string | null>(null);
  const [showScrumInfo, setShowScrumInfo] = useState(true);

  const handleStart = () => {
    if (selectedProject) {
      navigate(`/chat/${selectedProject}`);
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0e1a] text-slate-100 overflow-y-auto">
      {/* Hero Section */}
      <header className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-amber-500/5 via-transparent to-transparent" />
        <div className="relative max-w-6xl mx-auto px-6 py-16 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-400 text-sm mb-6 animate-fade-in-up">
            <Zap className="w-4 h-4" />
            <span>Interactive Scrum Simulation</span>
          </div>
          
          <h1 className="text-5xl md:text-6xl font-bold tracking-tight mb-6 animate-fade-in-up" style={{ animationDelay: '100ms' }}>
            Welcome to <span className="text-amber-400">ScrumSim AI</span>
          </h1>
          
          <p className="text-lg text-slate-400 max-w-2xl mx-auto mb-8 animate-fade-in-up" style={{ animationDelay: '200ms' }}>
            Experience a realistic sprint planning session with AI teammates. 
            Learn Scrum by doing — no textbook required.
          </p>

          <div className="flex items-center justify-center gap-4 text-sm text-slate-500 animate-fade-in-up" style={{ animationDelay: '300ms' }}>
            <span className="flex items-center gap-1.5">
              <Clock className="w-4 h-4" />
              ~10 minutes
            </span>
            <span className="w-1 h-1 rounded-full bg-slate-600" />
            <span className="flex items-center gap-1.5">
              <Users className="w-4 h-4" />
              3 AI teammates
            </span>
            <span className="w-1 h-1 rounded-full bg-slate-600" />
            <span className="flex items-center gap-1.5">
              <Shield className="w-4 h-4" />
              No signup needed
            </span>
          </div>
        </div>

        {/* Scroll indicator */}
        <button 
          onClick={() => setShowScrumInfo(!showScrumInfo)}
          className="absolute bottom-4 left-1/2 -translate-x-1/2 text-slate-500 hover:text-slate-300 transition-colors animate-bounce"
        >
          <ChevronDown className="w-6 h-6" />
        </button>
      </header>

      {/* What is Scrum Section */}
      {showScrumInfo && (
        <section className="max-w-6xl mx-auto px-6 py-12 border-t border-slate-800/50">
          <div className="text-center mb-10">
            <h2 className="text-3xl font-bold mb-3">What is Scrum?</h2>
            <p className="text-slate-400 max-w-2xl mx-auto">
              Scrum is an agile framework for managing complex projects. It breaks work into 
              short cycles called <strong className="text-amber-400">sprints</strong> (usually 1-3 weeks), 
              with regular check-ins to adapt and improve.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {SCRUM_STEPS.map((step, i) => (
              <div 
                key={step.title}
                className="p-6 rounded-xl bg-slate-800/50 border border-slate-700/50 hover:border-slate-600/50 transition-all duration-300 hover:shadow-lg hover:shadow-slate-900/50 group animate-fade-in-up"
                style={{ animationDelay: `${i * 100}ms` }}
              >
                <div className="w-12 h-12 rounded-lg bg-slate-700/50 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  {step.icon}
                </div>
                <h3 className="text-lg font-semibold mb-2">{step.title}</h3>
                <p className="text-sm text-slate-400 leading-relaxed">{step.description}</p>
              </div>
            ))}
          </div>

          {/* Your Role */}
          <div className="mt-10 p-6 rounded-xl bg-gradient-to-r from-orange-500/10 to-amber-500/10 border border-orange-500/20 animate-fade-in">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-full bg-orange-500 flex items-center justify-center text-2xl shrink-0">
                🧑‍💻
              </div>
              <div>
                <h3 className="text-lg font-semibold mb-2">Your Role: Developer</h3>
                <p className="text-sm text-slate-400 leading-relaxed">
                  In this simulation, <strong className="text-orange-400">you are the Developer</strong> on the team. 
                  You’ll participate in sprint planning by sharing your thoughts on priorities, 
                  estimating story complexity, and committing to work for the sprint. 
                  Your AI teammates — Alex (Scrum Master), Maya (Product Owner), and Jordan (Tech Lead) — 
                  will guide the discussion and ask for your input.
                </p>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Project Selection */}
      <section className="max-w-6xl mx-auto px-6 py-12 border-t border-slate-800/50">
        <div className="text-center mb-10">
          <h2 className="text-3xl font-bold mb-3">Choose Your Project</h2>
          <p className="text-slate-400 max-w-2xl mx-auto">
            Select a project to plan. Each one has different challenges, stakeholders, and technical requirements.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-4xl mx-auto">
          {PROJECTS.map((project, i) => (
            <button
              key={project.id}
              onClick={() => setSelectedProject(project.id)}
              className={`relative p-6 rounded-xl border text-left transition-all duration-300 group animate-fade-in-up ${
                selectedProject === project.id
                  ? `${project.borderColor} bg-gradient-to-br ${project.color} shadow-lg shadow-${project.borderColor.replace('border-', '').replace('/30', '')}/10 ring-2 ring-${project.borderColor.replace('border-', '').replace('/30', '')}/30`
                  : `border-slate-700/50 bg-slate-800/30 ${project.hoverBorder} hover:bg-slate-800/50`
              }`}
              style={{ animationDelay: `${i * 100}ms` }}
            >
              <div className="flex items-start gap-4">
                <div className={`text-4xl shrink-0 transition-transform duration-300 ${selectedProject === project.id ? 'scale-110' : 'group-hover:scale-110'}`}>
                  {project.icon}
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-1">
                    <h3 className={`text-lg font-semibold ${selectedProject === project.id ? 'text-white' : ''}`}>{project.title}</h3>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-medium ${
                      project.difficulty === 'Beginner' ? 'bg-green-500/10 text-green-400 border border-green-500/20' :
                      project.difficulty === 'Intermediate' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' :
                      'bg-red-500/10 text-red-400 border border-red-500/20'
                    }`}>
                      {project.difficulty}
                    </span>
                  </div>
                  <p className={`text-sm mb-3 leading-relaxed ${selectedProject === project.id ? 'text-slate-200' : 'text-slate-400'}`}>{project.description}</p>
                  <div className="flex flex-wrap gap-1.5">
                    {project.tags.map(tag => (
                      <span key={tag} className={`px-2 py-0.5 rounded-md text-[10px] border ${
                        selectedProject === project.id 
                          ? 'bg-white/10 text-slate-200 border-white/20' 
                          : 'bg-slate-700/50 text-slate-400 border-slate-600/30'
                      }`}>
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {selectedProject === project.id && (
                <div className="absolute top-3 right-3 w-7 h-7 rounded-full bg-amber-400 flex items-center justify-center shadow-lg shadow-amber-400/30">
                  <svg className="w-4 h-4 text-slate-900" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
              )}
            </button>
          ))}
        </div>

        {/* Start Button */}
        <div className="text-center mt-10">
          <button
            onClick={handleStart}
            disabled={!selectedProject}
            className={`inline-flex items-center gap-3 px-8 py-4 rounded-xl font-semibold text-lg transition-all duration-300 ${
              selectedProject
                ? 'bg-amber-500 hover:bg-amber-400 text-slate-900 hover:shadow-lg hover:shadow-amber-500/20 active:scale-95'
                : 'bg-slate-700 text-slate-500 cursor-not-allowed'
            }`}
          >
            Start Sprint Planning
            <ArrowRight className="w-5 h-5" />
          </button>
          {!selectedProject && (
            <p className="text-sm text-slate-500 mt-3">Select a project above to begin</p>
          )}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-800/50 py-8 text-center text-sm text-slate-500">
        <p>Built for CS students learning agile development practices</p>
      </footer>
    </div>
  );
}

export default LandingPage;
