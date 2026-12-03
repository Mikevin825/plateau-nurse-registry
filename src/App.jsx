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
import AdminDashboard from './pages/Admin/AdminDashboard';
import AdminNurseList from './pages/Admin/AdminNurseList';
import AdminNurseProfile from './pages/Admin/AdminNurseProfile';
import AdminRenewalReview from './pages/Admin/AdminRenewalReview';
import AdminFlaggedRecords from './pages/Admin/AdminFlaggedRecords';
import AdminHospitals from './pages/Admin/AdminHospitals';
import AdminLicenceRenewals from './pages/Admin/AdminLicenceRenewals';
import AdminHRUsers from './pages/Admin/AdminHRUsers';
import AdminSupervisors from './pages/Admin/AdminSupervisors';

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

          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/admin/nurses" element={<AdminNurseList />} />
          <Route path="/admin/nurse/:nurseId/profile"
            element={<AdminNurseProfile />} />
          <Route path="/admin/renewals/:nurseId"
            element={<AdminRenewalReview />} />
          <Route path="/admin/flagged"
            element={<AdminFlaggedRecords />} />
          <Route path="/admin/hospitals"
            element={<AdminHospitals />} />
          <Route path="/admin/licence-renewals"
            element={<AdminLicenceRenewals />} />
          <Route path="/admin/hr-users"
            element={<AdminHRUsers />} />
          <Route path="/admin/supervisors"
            element={<AdminSupervisors />} />
        </Routes>
      </AppShell>
    </Router>
  );
};

export default App;