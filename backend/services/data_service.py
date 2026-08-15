import pandas as pd
import os
import numpy as np
from typing import List, Dict, Any, Optional

BASE_DIR = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
DATA_PATH = os.path.join(BASE_DIR, "data", "processed", "paddy_climate_master.csv")

class DataService:
    _instance = None
    _df = None

    def __new__(cls):
        if cls._instance is None:
            cls._instance = super(DataService, cls).__new__(cls)
            cls._instance.load_data()
        return cls._instance

    def load_data(self):
        if self._df is None:
            try:
                self._df = pd.read_csv(DATA_PATH)
                self._df = self._df.replace({np.nan: None})
            except Exception as e:
                print(f"Error loading data: {e}")
                self._df = pd.DataFrame()

    def get_dataframe(self) -> pd.DataFrame:
        return self._df

    def get_districts(self) -> List[str]:
        if self._df.empty:
            return []
        districts = self._df['district'].dropna().unique().tolist()
        districts.sort()
        return districts

    def get_summary(self) -> Dict[str, Any]:
        if self._df.empty:
            return {}
        
        total_obs = len(self._df)
        maha_obs = len(self._df[self._df['season'].str.lower() == 'maha'])
        yala_obs = len(self._df[self._df['season'].str.lower() == 'yala'])
        missing_yield = self._df['yield_kg_per_ha'].isna().sum()
        
        valid_yields = self._df['yield_kg_per_ha'].dropna()
        avg_yield = valid_yields.mean() if not valid_yields.empty else None
        
        valid_rainfall = self._df['rainfall_mm'].dropna()
        avg_rainfall = valid_rainfall.mean() if not valid_rainfall.empty else None
        
        return {
            "districts_covered": self._df['district'].nunique(),
            "historical_years": self._df['year'].nunique(),
            "average_yield": float(avg_yield) if avg_yield is not None else None,
            "average_rainfall": float(avg_rainfall) if avg_rainfall is not None else None,
            "total_observations": total_obs,
            "maha_observations": maha_obs,
            "yala_observations": yala_obs,
            "missing_yield_count": int(missing_yield)
        }

    def get_bi_data(self) -> Dict[str, Any]:
        if self._df.empty:
            return {"district_summary": [], "season_comparison": [], "yearly_trends": []}
            
        rename_cols = {'yield_kg_per_ha': 'average_yield', 'rainfall_mm': 'average_rainfall'}
        
        dist_grp = self._df.groupby('district').agg({
            'yield_kg_per_ha': 'mean',
            'rainfall_mm': 'mean'
        }).reset_index().rename(columns=rename_cols).replace({np.nan: None})
        district_summary = dist_grp.to_dict('records')

        seas_grp = self._df.groupby('season').agg({
            'yield_kg_per_ha': 'mean',
            'rainfall_mm': 'mean'
        }).reset_index().rename(columns=rename_cols).replace({np.nan: None})
        season_comparison = seas_grp.to_dict('records')

        year_grp = self._df.groupby('year').agg({
            'yield_kg_per_ha': 'mean',
            'rainfall_mm': 'mean'
        }).reset_index().rename(columns=rename_cols).replace({np.nan: None})
        yearly_trends = year_grp.to_dict('records')

        return {
            "district_summary": district_summary,
            "season_comparison": season_comparison,
            "yearly_trends": yearly_trends
        }

    def get_climate_data(self) -> Dict[str, Any]:
        if self._df.empty:
            return {"yearly_stats": [], "maha_rainfall_avg": None, "yala_rainfall_avg": None}
            
        year_grp = self._df.groupby('year').agg({
            'oni_mean': 'mean',
            'oni_std': 'mean',
            'dmi_mean': 'mean',
            'dmi_std': 'mean',
            'rainfall_mm': 'mean'
        }).reset_index().rename(columns={'rainfall_mm': 'rainfall_mean'}).replace({np.nan: None})
        yearly_stats = year_grp.to_dict('records')
        
        maha_rain = self._df[self._df['season'].str.lower() == 'maha']['rainfall_mm'].mean()
        yala_rain = self._df[self._df['season'].str.lower() == 'yala']['rainfall_mm'].mean()

        return {
            "yearly_stats": yearly_stats,
            "maha_rainfall_avg": float(maha_rain) if pd.notna(maha_rain) else None,
            "yala_rainfall_avg": float(yala_rain) if pd.notna(yala_rain) else None
        }

    def get_history(self, district: Optional[str] = None, season: Optional[str] = None, start_year: Optional[int] = None, end_year: Optional[int] = None) -> List[Dict[str, Any]]:
        if self._df.empty:
            return []
            
        filtered = self._df.copy()
        
        if district:
            filtered = filtered[filtered['district'].str.lower() == district.lower()]
        if season:
            filtered = filtered[filtered['season'].str.lower() == season.lower()]
        if start_year:
            filtered = filtered[filtered['year'] >= start_year]
        if end_year:
            filtered = filtered[filtered['year'] <= end_year]
            
        cols = ['year', 'district', 'season', 'yield_kg_per_ha', 'rainfall_mm', 'oni_mean', 'dmi_mean']
        filtered = filtered[cols].replace({np.nan: None})
        
        return filtered.to_dict('records')
