import { Routes, Route, useLocation } from 'react-router-dom';
import BottomNav from '@/components/BottomNav';
import HomePage from '@/pages/HomePage';
import BatchesPage from '@/pages/BatchesPage';
import BatchDetailPage from '@/pages/BatchDetailPage';
import BatchRegisterPage from '@/pages/BatchRegisterPage';
import RecallPage from '@/pages/RecallPage';
import RecallDetailPage from '@/pages/RecallDetailPage';
import InitiateRecallPage from '@/pages/InitiateRecallPage';
import FlowRegisterPage from '@/pages/FlowRegisterPage';
import SchedulePage from '@/pages/SchedulePage';
import OccupancyPage from '@/pages/OccupancyPage';
import OccupancyViewPage from '@/pages/OccupancyViewPage';
import ProfilePage from '@/pages/ProfilePage';

const App = () => {
  const location = useLocation();

  const showBottomNav = ['/', '/batches', '/schedule', '/occupancy', '/profile'];
  const shouldShowNav = showBottomNav.some(
    (path) => location.pathname === path || location.pathname.startsWith(path) && path !== '/'
  ) || location.pathname === '/';

  return (
    <div className="app-container">
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/batches" element={<BatchesPage />} />
        <Route path="/batches/:id" element={<BatchDetailPage />} />
        <Route path="/batches/register" element={<BatchRegisterPage />} />
        <Route path="/recall" element={<RecallPage />} />
        <Route path="/recall/:id" element={<RecallDetailPage />} />
        <Route path="/recall/initiate" element={<InitiateRecallPage />} />
        <Route path="/flow/register" element={<FlowRegisterPage />} />
        <Route path="/schedule" element={<SchedulePage />} />
        <Route path="/occupancy" element={<OccupancyPage />} />
        <Route path="/occupancy/view" element={<OccupancyViewPage />} />
        <Route path="/profile" element={<ProfilePage />} />
      </Routes>
      {shouldShowNav && <BottomNav />}
    </div>
  );
};

export default App;
