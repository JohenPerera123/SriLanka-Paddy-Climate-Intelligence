import React from 'react';
import { Info, Database, Brain, Globe2, ShieldCheck } from 'lucide-react';

const AboutPage: React.FC = () => {
  return (
    <div className="max-w-3xl mx-auto space-y-8 pb-12">
      <div className="text-center">
        <h1 className="text-4xl font-extrabold tracking-tight mb-4">About PaddyClimate AI</h1>
        <p className="text-lg text-muted-foreground">
          Sri Lankan Paddy Yield Prediction & Climate Intelligence Platform
        </p>
      </div>

      <div className="bg-card border border-border rounded-2xl p-8 shadow-sm">
        <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
          <Info className="text-blue-500" /> Project Overview
        </h2>
        <p className="text-muted-foreground leading-relaxed mb-6">
          PaddyClimate AI is an advanced agricultural intelligence platform built to explore historical 
          rice yields in Sri Lanka and understand their relationship with large-scale climate phenomena. 
          The system leverages historical data, statistical machine learning, and interactive visualizations 
          to support food security analysis without relying on unfounded causal claims.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
          <div className="flex gap-4">
            <div className="w-12 h-12 bg-blue-100 text-blue-700 rounded-xl flex items-center justify-center shrink-0">
              <Database size={24} />
            </div>
            <div>
              <h3 className="font-semibold mb-1">Historical Dataset</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Aggregates 44 years of data (1981–2024) across 25 Sri Lankan districts, covering both the major Maha and Yala cultivation seasons.
              </p>
            </div>
          </div>
          
          <div className="flex gap-4">
            <div className="w-12 h-12 bg-emerald-100 text-emerald-700 rounded-xl flex items-center justify-center shrink-0">
              <Globe2 size={24} />
            </div>
            <div>
              <h3 className="font-semibold mb-1">Climate Integration</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Incorporates macro-climate indicators including the Oceanic Niño Index (ONI) and Dipole Mode Index (DMI) alongside local seasonal rainfall.
              </p>
            </div>
          </div>

          <div className="flex gap-4">
            <div className="w-12 h-12 bg-purple-100 text-purple-700 rounded-xl flex items-center justify-center shrink-0">
              <Brain size={24} />
            </div>
            <div>
              <h3 className="font-semibold mb-1">Machine Learning</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Powered by an Extreme Gradient Boosting (XGBoost) model, rigorously tested against a chronological hold-out set to prevent temporal data leakage.
              </p>
            </div>
          </div>

          <div className="flex gap-4">
            <div className="w-12 h-12 bg-amber-100 text-amber-700 rounded-xl flex items-center justify-center shrink-0">
              <ShieldCheck size={24} />
            </div>
            <div>
              <h3 className="font-semibold mb-1">Data Integrity</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                No artificial target imputation is performed. Missing yields remain missing to guarantee statistical honesty in all aggregations and insights.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AboutPage;
