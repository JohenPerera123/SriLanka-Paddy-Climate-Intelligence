import pandas as pd
import json

df = pd.read_csv('data/processed/paddy_climate_master.csv')
df_maha_2024 = df[(df['year'] == 2024) & (df['season'] == 'Maha')]
dataset_districts = df_maha_2024['district'].str.lower().str.strip().tolist()

f = open('frontend/src/assets/data/sri-lanka-districts.json', encoding='utf-8')
geo_data = json.load(f)
geo_districts = [f['properties']['shapeName'].replace(' District', '').lower().strip() for f in geo_data['features']]

print(f"{'GeoJSON Match':<20} | {'Dataset Match':<20} | {'Yield Available':<15}")
print('-'*60)

for gd in geo_districts:
    cd = gd
    if gd == 'monaragala':
        cd = 'moneragala'
    elif gd == 'mullaitivu':
        cd = 'mullattivu'
    has_data = cd in dataset_districts
    print(f"{gd:<20} | {cd:<20} | {str(has_data):<15}")
