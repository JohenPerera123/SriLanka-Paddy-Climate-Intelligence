from pptx import Presentation
from pptx.util import Pt

prs = Presentation("Final Presentation-Capstone Project in Data Science II.pptx")

def replace_text(slide, title_text, content_text):
    # This is a simple replacement. Often slide.shapes[0] is title, slide.shapes[1] is body
    # We will try to find the body shape and replace its text.
    body_shape = None
    for shape in slide.shapes:
        if shape.has_text_frame and shape != slide.shapes[0]:
            body_shape = shape
            break
    
    if body_shape:
        text_frame = body_shape.text_frame
        text_frame.clear()
        p = text_frame.paragraphs[0]
        p.text = content_text
        p.font.size = Pt(18)

# Slide 2: INTRODUCTION
slide_2_text = (
    "Motivation:\n"
    "- Paddy (rice) production is the foundation of Sri Lanka's rural economy and food security.\n"
    "- Yields are highly sensitive to seasonal rainfall and global climate changes.\n\n"
    "Scope of the Completed Project:\n"
    "- An end-to-end data science web application bridging historical agricultural data and global macro-climate drivers.\n"
    "- Analyzes Maha and Yala seasons across 25 districts from 1981-2024.\n"
    "- Integrates El Niño Southern Oscillation (ONI) and Indian Ocean Dipole (DMI) indices.\n"
    "- Features an ML prediction engine and an AI assistant for exploratory analytics."
)
replace_text(prs.slides[2], "INTRODUCTION", slide_2_text)

# Slide 3: BACKGROUND
slide_3_text = (
    "Background:\n"
    "- Agricultural planning requires accurate yield forecasting considering shifting climate patterns.\n"
    "- Historical data often lacks integration with macro-climate indices.\n\n"
    "Objectives:\n"
    "- To integrate localized yield records with global climate indices for actionable KPI insights.\n"
    "- To perform conditional future scenario predictions using machine learning (XGBoost).\n"
    "- To provide spatial exploration via a Map Explorer and a project-grounded AI assistant."
)
replace_text(prs.slides[3], "BACKGROUND", slide_3_text)

# Slide 4: DATA COLLECTION
slide_4_text = (
    "Process of Data Collection:\n"
    "- Yield Data: Historical Paddy Yields (Maha & Yala) from agricultural authorities.\n"
    "- Rainfall: District-level CHIRPS rainfall data.\n"
    "- Climate Indices: NOAA/CPC Oceanic Niño Index (ONI) and HadISST1.1 Dipole Mode Index (DMI).\n\n"
    "Nature of the Dataset:\n"
    "- Covers 25 administrative districts across 44 years (1981–2024).\n"
    "- Represents approximately 2,200 records post-processing.\n"
    "- Core Variables: yield_kg_per_ha, rainfall_mm, oni_mean, dmi_mean."
)
replace_text(prs.slides[4], "DATA COLLECTION", slide_4_text)

# Slide 5: DATA PREPROCESSING
slide_5_text = (
    "Data Preprocessing Steps:\n"
    "- Data standardization: Merging yield, rainfall, and climate datasets by year and season.\n"
    "- Handling Missing Values: Missing climate values (-9999) converted to NaN. 73 missing yield targets strictly dropped to ensure ground truth training.\n"
    "- Avoiding Data Leakage: Applied strict chronological split (Train: 1981–2015, Test: 2016–2024).\n"
    "- Normalization & Encoding: Used ColumnTransformer with OneHotEncoder for districts and StandardScaler for numeric features."
)
replace_text(prs.slides[5], "DATA PREPROCESSING", slide_5_text)

# Slide 6: SPECIFICATION & DESIGN
slide_6_text = (
    "System Architecture & Design:\n"
    "- Frontend: React 18 SPA with TypeScript, Tailwind CSS, Recharts, and React Leaflet.\n"
    "- Backend: FastAPI (Python 3.10+) serving analytical and prediction endpoints.\n"
    "- Machine Learning: Offline trained XGBoost model serialized via Joblib, loaded globally in FastAPI.\n"
    "- AI Assistant: Integrated Google Gemini API for contextual chat service querying backend data.\n"
    "- Interaction: Axios/React Query used to fetch data and render interactive visualizations dynamically."
)
replace_text(prs.slides[6], "SPECIFICATION & DESIGN", slide_6_text)

# Slide 7: FEATURE ENGINEERING AND SELECTION
slide_7_text = (
    "Feature Engineering Steps:\n"
    "- Time Features: Extracted year, season, and season_num.\n"
    "- Secondary Seasonal Variance Metrics: Engineered non-linear and boundary climate features to capture extremes.\n"
    "- Derived Features: \n"
    "   - rainfall_mm_sq (captures non-linear flooding/drought impacts)\n"
    "   - oni_std, oni_min, oni_max (ENSO variance)\n"
    "   - dmi_std, dmi_min, dmi_max (IOD variance)\n"
    "- These features allow the model to learn not just from averages, but from intra-seasonal extreme climate events."
)
replace_text(prs.slides[7], "FEATURE ENGINEERING AND SELECTION", slide_7_text)

# Slide 8: MODEL SELECTION TRAININNG AND TESTING
slide_8_text = (
    "Model Evaluation & Selection:\n"
    "- Compared 7 models: Linear, Ridge, Random Forest, Extra Trees, Gradient Boosting, XGBoost, CatBoost.\n"
    "- Test Metrics (XGBoost on unseen 2016-2024 test set):\n"
    "   - RMSE: 661.89 kg/ha, R²: 0.4748, MAE: 515.54, MAPE: 14.10%\n\n"
    "Why XGBoost?\n"
    "- While CatBoost had slightly lower test RMSE, a Wilcoxon signed-rank test confirmed no statistically significant difference.\n"
    "- XGBoost was selected for production as the highly robust, standard-integrated pipeline."
)
replace_text(prs.slides[8], "MODEL SELECTION  TRAININNG AND TESTING", slide_8_text)

# Slide 9: MODEL DEPLOYMENT AND INTEGRATION
slide_9_text = (
    "Deployment & Technologies:\n"
    "- ML Serialization: Scikit-Learn Pipeline and XGBoost model saved as best_yield_model.pkl.\n"
    "- Integration: FastAPI dynamically imputes missing historical data and performs inference via the /api/predict endpoint.\n"
    "- Web Stack: React 18, TypeScript, Vite, Tailwind CSS.\n"
    "- Data Stack: Python, Pandas, Scikit-learn, XGBoost.\n"
    "- Hardware Requirements: Standard consumer PC or basic cloud VM capable of running a Python REST server and a node.js dev server."
)
replace_text(prs.slides[9], "MODEL DEPLOYMENT AND INTEGRATION", slide_9_text)

# Slide 10: RESULTS & CONCLUSION
slide_10_text = (
    "Final Outcomes & Conclusion:\n"
    "- Successfully built a comprehensive Paddy Climate Intelligence Platform.\n"
    "- An R² of 0.4748 demonstrates that macro-climate indices significantly influence yield variance, though other factors (fertilizer, pests) are also at play.\n"
    "- The system enables actionable insights through interactive dashboards, a map explorer, and AI-assisted queries.\n"
    "- Proved that conditional forecasting is viable within historical climate boundaries."
)
replace_text(prs.slides[10], "RESULTS & CONCLUSION", slide_10_text)

# Slide 11: FUTURE WORKS & RECOMMENDATION
slide_11_text = (
    "Future Works & Recommendations:\n"
    "- Data Integration: Integrate with real-time NOAA or meteorological APIs for live climate tracking.\n"
    "- Geospatial Features: Incorporate satellite-derived NDVI (Vegetation Index) for high-resolution spatial yield estimation.\n"
    "- Socio-Economic Data: Include supply chain variables such as fertilizer subsidies, pesticide use, or irrigation improvements.\n"
    "- Probabilistic Forecasts: Provide predictions with confidence intervals.\n"
    "- Explainability: Implement interactive SHAP value charts for localized prediction interpretability."
)
replace_text(prs.slides[11], "FUTURE WORKS & RECOMMENDATION", slide_11_text)

prs.save("Final Presentation-Capstone Project in Data Science II.pptx")
print("Presentation updated successfully.")
