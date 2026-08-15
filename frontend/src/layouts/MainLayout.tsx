import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
  Home, 
  Map, 
  LineChart, 
  PieChart, 
  CloudSun, 
  History, 
  BrainCircuit, 
  MessageSquare, 
  Info,
  Menu,
  X
} from 'lucide-react';

const MainLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const location = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const navItems = [
    { name: 'Dashboard', path: '/', icon: <Home size={20} /> },
    { name: 'Map Explorer', path: '/explore/map', icon: <Map size={20} /> },
    { name: 'Yield Prediction', path: '/prediction', icon: <LineChart size={20} /> },
    { name: 'Business Intelligence', path: '/bi', icon: <PieChart size={20} /> },
    { name: 'Climate Intelligence', path: '/explore/climate', icon: <CloudSun size={20} /> },
    { name: 'Historical Analysis', path: '/explore/history', icon: <History size={20} /> },
    { name: 'Model Insights', path: '/model-insights', icon: <BrainCircuit size={20} /> },
    { name: 'AI Assistant', path: '/ai-assistant', icon: <MessageSquare size={20} /> },
    { name: 'About', path: '/about', icon: <Info size={20} /> },
  ];

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row w-full font-sans text-slate-900">
      {/* Mobile Header */}
      <div className="md:hidden bg-primary text-primary-foreground p-4 flex items-center justify-between shadow-md z-20 shrink-0 w-full">
        <h1 className="text-xl font-extrabold flex items-center gap-2">
          <CloudSun className="text-accent" size={24} />
          PaddyClimate AI
        </h1>
        <button 
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          className="p-2 rounded-lg bg-primary-foreground/10 hover:bg-primary-foreground/20 transition-colors focus:outline-none focus:ring-2 focus:ring-accent"
          aria-label="Toggle navigation menu"
        >
          {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Sidebar */}
      <aside className={`
        ${isMobileMenuOpen ? 'flex' : 'hidden'} 
        md:flex w-full md:w-72 bg-primary text-primary-foreground border-r border-primary/20 flex-col shadow-2xl z-10 shrink-0 transition-all duration-300
      `}>
        <div className="p-6 hidden md:block">
          <h1 className="text-2xl font-extrabold flex items-center gap-3 tracking-tight">
            <CloudSun className="text-accent drop-shadow-sm" size={32} />
            PaddyClimate
          </h1>
          <p className="text-xs text-emerald-200/80 mt-2 font-bold tracking-widest uppercase">Sri Lanka Intelligence</p>
        </div>
        
        <nav className="flex-1 px-4 py-4 md:pb-4 space-y-2 overflow-y-auto custom-scrollbar">
          {navItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setIsMobileMenuOpen(false)}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group ${
                  isActive 
                    ? 'bg-secondary text-secondary-foreground shadow-md font-bold transform scale-[1.02]' 
                    : 'text-emerald-50/70 hover:bg-white/10 hover:text-white font-medium hover:translate-x-1'
                }`}
              >
                <div className={`${isActive ? 'text-secondary-foreground' : 'text-emerald-200/50 group-hover:text-emerald-200 transition-colors'}`}>
                  {item.icon}
                </div>
                <span className="text-sm tracking-wide">{item.name}</span>
              </Link>
            );
          })}
        </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-1 min-w-0 flex flex-col h-full md:h-screen overflow-y-auto bg-slate-50/80 relative">
        <div className="max-w-7xl mx-auto w-full p-4 sm:p-6 md:p-8">
          {children}
        </div>
      </main>
    </div>
  );
};

export default MainLayout;
