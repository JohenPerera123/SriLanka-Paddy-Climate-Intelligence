# Phase 6.3: Gemini AI Assistant & Interactive Intelligence

## Overview
Phase 6.3 integrates the **Google Gemini API** into the PaddyClimate web platform. This provides a natural language conversational interface capable of retrieving historical paddy yields, comparing climate indices (ONI, DMI), analyzing district trends, and explaining the Phase 4 XGBoost prediction pipeline.

## LLM Configuration & Cost Control
- **Provider**: Google Gemini via `google-generativeai`.
- **Selected Model**: Conforms to the `GEMINI_MODEL` environment variable (defaulting to `gemini-1.5-flash`), balancing speed and low-cost execution.
- **Cost Minimization Strategies**:
  - The API endpoint `/api/chat` truncates the conversational history to the last 10 messages before submission.
  - Generative AI responses are constrained via a strict system prompt to reduce token verbosity.
  - The model does not execute arbitrary code or search the web; it is bounded entirely to deterministic local tools.

## Architecture
The application flow isolates the LLM entirely on the backend:
1. **Frontend**: React handles chat UI and structural rendering (`AIAssistantPage.tsx`).
2. **FastAPI**: The `/api/chat` endpoint ingests message arrays.
3. **AIService**: Manages the Gemini session and maps Gemini's function calling logic to the internal `DataService`.
4. **DataService**: Queries the immutable `paddy_climate_master.csv` file.

## Allowed Tool Whitelist (Function Calling)
The AI is restricted to calling:
1. `get_summary()`
2. `get_districts()`
3. `get_bi_data()`
4. `get_climate_data()`
5. `get_history(district, season, start_year, end_year)`
6. `get_model_insights()`
7. `predict_yield(district, season, year, rainfall_mm, oni_mean, dmi_mean)`

All arguments provided by the LLM are validated via type coercion in the backend python wrappers.

## Security Controls
- **API Key Masking**: `GEMINI_API_KEY` is completely isolated in the backend `.env`. It is ignored in `.gitignore`.
- **System Prompt Boundaries**: The AI is instructed to deny queries outside the agricultural/climate context of Sri Lanka.
- **Graceful Fallbacks**: If the API key is missing or the Gemini service drops, the backend intercepts the exception and serves a graceful fallback JSON packet to the frontend instead of a 500 error stack trace.

## Data Interpretation Boundaries
- **Causality vs. Association**: The AI's system prompt dictates that SHAP values and historical climate trends must be framed as "associations" or "correlations", never definitive causations. 
- **Future Forecasts**: The AI is instructed that it cannot invent future meteorological inputs. It will gracefully explain that predictions require verified future climate scenarios.

## Interactive Chart & Map Integration
- The frontend dynamically maps the `structured_data` returned by the LLM into responsive `Recharts` bar charts embedded inline within the chat stream.
- If the AI returns a `map_directive` (e.g., `{"district": "Ampara", "metric": "yield"}`), the frontend renders a dedicated button enabling the user to pivot directly to the Map Explorer contextualized to that district.

## Testing Strategy
- Run `pytest backend/tests -v` to validate the Pydantic schemas, endpoint integration, and mocked LLM exception trapping.
- Run `npm run build` in `/frontend` to assure TypeScript schema compliance in the React client.
