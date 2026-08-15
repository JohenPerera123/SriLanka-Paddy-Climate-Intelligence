import React from 'react';

const AboutPage: React.FC = () => {
  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <h1 className="text-3xl font-bold tracking-tight">About This Project</h1>
      <p className="text-lg text-muted-foreground">Sri Lankan Paddy Yield Prediction Using Climate Variability and Large-Scale Climate Indices.</p>
      
      <div className="bg-card border border-border rounded-xl p-8 shadow-sm space-y-6">
        <section>
          <h2 className="text-xl font-semibold mb-3">Project Objective</h2>
          <p className="text-slate-700 leading-relaxed">
            This platform serves as a modern agricultural climate intelligence tool. By analyzing historical paddy yield data (1981–2024) across 25 Sri Lankan districts, and mapping them against localized CHIRPS rainfall data and large-scale climate variability indices (Oceanic Niño Index [ONI] and Dipole Mode Index [DMI]), we aim to uncover actionable predictive insights.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold mb-3">Methodology & Machine Learning</h2>
          <p className="text-slate-700 leading-relaxed mb-3">
            The prediction engine utilizes an XGBoost Regressor trained on chronological historical data (1981-2015) and validated on a strict hold-out test set (2016-2024) to completely avoid temporal data leakage.
          </p>
          <p className="text-slate-700 leading-relaxed">
            The model primarily leverages standard and squared seasonal rainfall, ONI, and DMI metrics alongside district and year identifiers to establish a non-linear climate-expected baseline yield.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold mb-3">Limitations</h2>
          <p className="text-slate-700 leading-relaxed">
            The model mathematically predicts <strong>climate-expected yield</strong>. It does not possess data regarding socio-economic or political shocks (such as the 2021 agrochemical policy changes). Consequently, the model's predictions reflect what the yield <em>should</em> be based purely on historical technological trends and current climate conditions, and will not foresee unobserved human-driven supply chain failures. Additionally, correlations identified within this tool do not inherently prove biological or physical causation.
          </p>
        </section>
      </div>
    </div>
  );
};

export default AboutPage;
