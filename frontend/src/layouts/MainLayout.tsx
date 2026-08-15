import React from 'react';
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
  Info 
} from 'lucide-react';

const MainLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const location = useLocation();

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
    <div className="min-h-screen bg-background flex flex-col md:flex-row">
      {/* Sidebar */}
      <aside className="w-full md:w-64 bg-card border-r border-border flex flex-col">
        <div className="p-6">
          <h1 className="text-xl font-bold text-primary flex items-center gap-2">
            <CloudSun className="text-blue-500" />
            PaddyClimate AI
          </h1>
          <p className="text-xs text-muted-foreground mt-2">Sri Lanka Yield Intelligence</p>
        </div>
        <nav className="flex-1 px-4 pb-4 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center gap-3 px-3 py-2 rounded-md transition-colors ${
                  isActive 
                    ? 'bg-primary text-primary-foreground' 
                    : 'text-muted-foreground hover:bg-secondary hover:text-foreground'
                }`}
              >
                {item.icon}
                <span className="font-medium text-sm">{item.name}</span>
              </Link>
            );
          })}
        </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto p-4 md:p-8 bg-slate-50/50">
        {children}
      </main>
    </div>
  );
};

export default MainLayout;
