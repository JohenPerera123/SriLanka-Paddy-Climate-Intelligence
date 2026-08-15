import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Map, LineChart, MessageSquare, AlertTriangle } from 'lucide-react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Sphere, MeshDistortMaterial } from '@react-three/drei';
import { useSummary } from '../hooks/useQueries';

const Dashboard: React.FC = () => {
  const { data: summary, isLoading, isError, refetch } = useSummary();

  return (
    <div className="space-y-6">
      {/* Hero Section */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-blue-900 to-slate-900 text-white p-8 md:p-12 shadow-xl">
        <div className="absolute right-0 top-0 w-1/2 h-full hidden md:block opacity-60">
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
      {isLoading && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 animate-pulse">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="bg-card border border-border rounded-xl p-5 shadow-sm h-28 bg-slate-100 dark:bg-slate-800"></div>
          ))}
        </div>
      )}

      {isError && (
        <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-xl flex items-center justify-between">
          <div className="flex items-center gap-3">
            <AlertTriangle size={24} />
            <p>Failed to load summary statistics from the backend.</p>
          </div>
          <button onClick={() => refetch()} className="bg-red-100 hover:bg-red-200 px-4 py-2 rounded-lg text-sm font-medium transition-colors">
            Retry
          </button>
        </div>
      )}

      {!isLoading && !isError && summary && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-card border border-border rounded-xl p-5 shadow-sm hover:shadow-md transition-shadow">
              <h3 className="text-sm font-medium text-muted-foreground">Districts Covered</h3>
              <p className="text-2xl font-bold mt-2">{summary.districts_covered}</p>
              <p className="text-xs text-muted-foreground mt-1">Across all of Sri Lanka</p>
            </div>
            <div className="bg-card border border-border rounded-xl p-5 shadow-sm hover:shadow-md transition-shadow">
              <h3 className="text-sm font-medium text-muted-foreground">Historical Years</h3>
              <p className="text-2xl font-bold mt-2">{summary.historical_years}</p>
              <p className="text-xs text-muted-foreground mt-1">{summary.total_observations} total observations</p>
            </div>
            <div className="bg-card border border-border rounded-xl p-5 shadow-sm hover:shadow-md transition-shadow">
              <h3 className="text-sm font-medium text-muted-foreground">Average Yield</h3>
              <p className="text-2xl font-bold mt-2">
                {summary.average_yield ? summary.average_yield.toLocaleString('en-US', { maximumFractionDigits: 0 }) : 'N/A'}
              </p>
              <p className="text-xs text-muted-foreground mt-1">kg/ha historically</p>
            </div>
            <div className="bg-card border border-border rounded-xl p-5 shadow-sm hover:shadow-md transition-shadow">
              <h3 className="text-sm font-medium text-muted-foreground">Average Rainfall</h3>
              <p className="text-2xl font-bold mt-2">
                {summary.average_rainfall ? summary.average_rainfall.toLocaleString('en-US', { maximumFractionDigits: 0 }) : 'N/A'}
              </p>
              <p className="text-xs text-muted-foreground mt-1">mm per season</p>
            </div>
          </div>
          
          <div className="text-xs text-muted-foreground flex gap-4 px-2">
            <span>Maha records: {summary.maha_observations}</span>
            <span>Yala records: {summary.yala_observations}</span>
            <span>Missing yield records: {summary.missing_yield_count}</span>
          </div>
        </>
      )}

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
