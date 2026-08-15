import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Map, LineChart, MessageSquare } from 'lucide-react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Sphere, MeshDistortMaterial } from '@react-three/drei';

const Dashboard: React.FC = () => {
  return (
    <div className="space-y-6">
      {/* Hero Section */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-blue-900 to-slate-900 text-white p-8 md:p-12 shadow-xl">
        <div className="absolute right-0 top-0 w-1/2 h-full hidden md:block opacity-60">
          {/* Simple 3D Climate/Earth abstraction */}
          <Canvas>
            <OrbitControls enableZoom={false} autoRotate autoRotateSpeed={0.5} />
            <ambientLight intensity={0.5} />
            <directionalLight position={[2, 5, 2]} intensity={1} />
            <Sphere args={[2, 64, 64]}>
              <MeshDistortMaterial color="#3b82f6" attach="material" distort={0.3} speed={1.5} roughness={0.2} />
            </Sphere>
          </Canvas>
        </div>
        
        <div className="relative z-10 max-w-xl">
          <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight mb-4">
            PaddyClimate AI
          </h1>
          <p className="text-lg text-blue-100 mb-8 opacity-90">
            Sri Lankan Paddy Yield Prediction & Climate Intelligence Platform. 
            Leveraging historical agricultural data and macro-climate indicators to drive food security insights.
          </p>
          <div className="flex flex-wrap gap-4">
            <Link to="/prediction" className="bg-white text-blue-900 px-6 py-3 rounded-lg font-semibold hover:bg-blue-50 transition-colors flex items-center gap-2">
              Predict Yield <ArrowRight size={18} />
            </Link>
            <Link to="/explore/map" className="bg-blue-800/50 backdrop-blur-sm border border-blue-400/30 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-800/70 transition-colors flex items-center gap-2">
              Explore Map <Map size={18} />
            </Link>
          </div>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Districts Covered', value: '25', desc: 'All Sri Lanka' },
          { label: 'Historical Years', value: '1981 - 2024', desc: '44 years of data' },
          { label: 'Seasons', value: 'Maha & Yala', desc: 'Biannual cycles' },
          { label: 'Model Baseline R²', value: '47.5%', desc: 'XGBoost test performance' }
        ].map((kpi, idx) => (
          <div key={idx} className="bg-card border border-border rounded-xl p-5 shadow-sm">
            <h3 className="text-sm font-medium text-muted-foreground">{kpi.label}</h3>
            <p className="text-2xl font-bold mt-2">{kpi.value}</p>
            <p className="text-xs text-muted-foreground mt-1">{kpi.desc}</p>
          </div>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Link to="/bi" className="group bg-card border border-border p-6 rounded-xl shadow-sm hover:shadow-md transition-all">
          <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-lg flex items-center justify-center mb-4 group-hover:bg-blue-600 group-hover:text-white transition-colors">
            <LineChart size={24} />
          </div>
          <h3 className="text-lg font-semibold mb-2">Business Intelligence</h3>
          <p className="text-sm text-muted-foreground">Analyze historical yields, rainfall patterns, and climate correlations.</p>
        </Link>
        <Link to="/ai-assistant" className="group bg-card border border-border p-6 rounded-xl shadow-sm hover:shadow-md transition-all">
          <div className="w-12 h-12 bg-purple-100 text-purple-600 rounded-lg flex items-center justify-center mb-4 group-hover:bg-purple-600 group-hover:text-white transition-colors">
            <MessageSquare size={24} />
          </div>
          <h3 className="text-lg font-semibold mb-2">AI Assistant</h3>
          <p className="text-sm text-muted-foreground">Ask questions about Sri Lankan agriculture and get data-driven answers.</p>
        </Link>
        <Link to="/model-insights" className="group bg-card border border-border p-6 rounded-xl shadow-sm hover:shadow-md transition-all">
          <div className="w-12 h-12 bg-green-100 text-green-600 rounded-lg flex items-center justify-center mb-4 group-hover:bg-green-600 group-hover:text-white transition-colors">
            <LineChart size={24} />
          </div>
          <h3 className="text-lg font-semibold mb-2">Model Insights</h3>
          <p className="text-sm text-muted-foreground">Understand the machine learning architecture and feature importance.</p>
        </Link>
      </div>
    </div>
  );
};

export default Dashboard;
