import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

// Layout
import MainLayout from './layouts/MainLayout';
import { FilterProvider } from './contexts/FilterContext';

// Pages
import Dashboard from './pages/Dashboard';
import MapPage from './pages/MapPage';
import PredictionPage from './pages/PredictionPage';
import BIPage from './pages/BIPage';
import ClimatePage from './pages/ClimatePage';
import HistoryPage from './pages/HistoryPage';
import ModelInsightsPage from './pages/ModelInsightsPage';
import AIAssistantPage from './pages/AIAssistantPage';
import AboutPage from './pages/AboutPage';

// Create a client
const queryClient = new QueryClient();

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <Router>
        <FilterProvider>
          <MainLayout>
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/explore/map" element={<MapPage />} />
              <Route path="/prediction" element={<PredictionPage />} />
              <Route path="/bi" element={<BIPage />} />
              <Route path="/explore/climate" element={<ClimatePage />} />
              <Route path="/explore/history" element={<HistoryPage />} />
              <Route path="/model-insights" element={<ModelInsightsPage />} />
              <Route path="/ai-assistant" element={<AIAssistantPage />} />
              <Route path="/about" element={<AboutPage />} />
            </Routes>
          </MainLayout>
        </FilterProvider>
      </Router>
    </QueryClientProvider>
  );
}

export default App;
