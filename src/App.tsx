import { Routes, Route } from 'react-router';
import Home from './pages/Home';
import Tlamatini from './pages/Tlamatini';
import Tlachihuani from './pages/Tlachihuani';
import Launch from './pages/Launch';
import Login from './pages/Login';
import TlamatiniRC from './pages/TlamatiniRC';
import NotFound from './pages/NotFound';
import DownloadStats from './pages/DownloadStats';
import Visits from './pages/Visits';
import AnalyticsConsent from './components/AnalyticsConsent';

export default function App() {
  return (
    <>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/tlamatini" element={<Tlamatini />} />
        <Route path="/tlachihuani" element={<Tlachihuani />} />
        <Route path="/launch" element={<Launch />} />
        <Route path="/login" element={<Login />} />
        <Route path="/tlamatini-rc" element={<TlamatiniRC />} />
        <Route path="/stats" element={<DownloadStats />} />
        <Route path="/visits" element={<Visits />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
      <AnalyticsConsent />
    </>
  );
}
