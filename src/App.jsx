import React from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import AppShell from './components/layout/AppShell';
import WelcomePage from './pages/WelcomePage';
import NurseDashboard from './pages/NurseDashboard';
import NurseProfile from './pages/NurseProfile';
import PublicVerify from './pages/PublicVerify';
import PublicCard from './pages/PublicCard';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import AdminPage from './pages/Admin/AdminPage';

const App = () => {
  const location = useLocation(); // needed for PublicVerify ?nanmId=

  return (
    <Router>
      <AppShell>
        <Routes>
          <Route path="/" element={<WelcomePage />} />
          <Route path="/nurse/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />

          <Route path="/nurse" element={<NurseDashboard />} />
          <Route path="/nurse/profile" element={<NurseProfile />} />

          <Route path="/verify" element={<PublicVerify location={location} />} />
          <Route path="/card/:token" element={<PublicCard />} />

          {/* Admin routes – all point to the placeholder AdminPage for now */}
          <Route path="/admin" element={<AdminPage />} />
          <Route path="/admin/nurses" element={<AdminPage />} />
          <Route path="/admin/nurse/:nurseId/profile" element={<AdminPage />} />
          <Route path="/admin/renewals/:nurseId" element={<AdminPage />} />
          <Route path="/admin/flagged" element={<AdminPage />} />
          <Route path="/admin/hospitals" element={<AdminPage />} />
          <Route path="/admin/licence-renewals" element={<AdminPage />} />
          <Route path="/admin/hr-users" element={<AdminPage />} />
          <Route path="/admin/supervisors" element={<AdminPage />} />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AppShell>
    </Router>
  );
};

export default App;