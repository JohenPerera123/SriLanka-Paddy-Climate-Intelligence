import joblib
import os

model_path = 'models/best_yield_model.pkl'
backup_path = 'models/best_yield_model_backup.pkl'

print(f"1. Model exists: {os.path.exists(model_path)}")
print(f"2. Backup exists: {os.path.exists(backup_path)}")

model = joblib.load(model_path)
print(f"3. Features: {model.feature_names_in_ if hasattr(model, 'feature_names_in_') else 'Unknown'}")
print(f"4. Pipeline steps: {model.named_steps.keys()}")

xgb = model.named_steps['regressor']
print(f"5. XGBoost params: n_estimators={xgb.get_params().get('n_estimators')}, max_depth={xgb.get_params().get('max_depth')}, learning_rate={xgb.get_params().get('learning_rate')}, subsample={xgb.get_params().get('subsample')}, random_state={xgb.get_params().get('random_state')}")
