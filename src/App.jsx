import { Suspense, lazy } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import RoleGuard from "./components/RoleGuard";
import { AppHeader, PageSkeleton } from "./components/ui";
import WelcomePage from "./pages/WelcomePage";
import PublicVerify from "./pages/PublicVerify";
import PublicCard from "./pages/PublicCard";
import NurseLogin from "./pages/NurseLogin";
import HospitalLogin from "./pages/HospitalLogin";
import NurseRegister from "./pages/NurseRegister";
import HRRegistration from "./pages/HRRegistration";
import { ForgotPassword, ResetPassword } from "./pages/PasswordRecovery";
import NotFound from "./pages/NotFound";

const AccountSecurity = lazy(() => import("./pages/AccountSecurity"));

const NurseLayout = lazy(() => import("./components/nurse/NurseLayout"));
const NurseDashboard = lazy(() => import("./pages/NurseDashboard"));
const NurseProfile = lazy(() => import("./pages/NurseProfile"));
const LicenceManagement = lazy(() => import("./pages/LicenceManagement"));
const DigitalIDCard = lazy(() => import("./pages/DigitalIDCard"));
const NurseNotifications = lazy(() => import("./pages/NurseNotifications"));

const HRLayout = lazy(() => import("./components/hr/HRLayout"));
const HRDashboard = lazy(() => import("./pages/hr/HRDashboard"));
const HRNurseDirectory = lazy(() => import("./pages/hr/HRNurseDirectory"));
const HRLicenceMonitoring = lazy(() => import("./pages/hr/HRLicenceMonitoring"));
const HREmploymentVerification = lazy(() => import("./pages/hr/HREmploymentVerification"));
const HRReports = lazy(() => import("./pages/hr/HRReports"));
const HRSettings = lazy(() => import("./pages/hr/HRSettings"));

const AdminLayout = lazy(() => import("./components/admin/AdminLayout"));
const AdminDashboard = lazy(() => import("./pages/admin/AdminDashboard"));
const AdminNurses = lazy(() => import("./pages/admin/AdminNurses"));
const RenewalReview = lazy(() => import("./pages/admin/RenewalReview"));
const AdminHRUsers = lazy(() => import("./pages/admin/AdminHRUsers"));
const AdminSupervisors = lazy(() => import("./pages/admin/AdminSupervisors"));
const AdminHospitals = lazy(() => import("./pages/admin/AdminHospitals"));
const AdminAuditLog = lazy(() => import("./pages/admin/AdminAuditLog"));

function RouteFallback() {
  return (
    <div className="pnr-plain-page">
      <AppHeader brandTo="/" statusLabel="LOADING" />
      <main className="pnr-main pnr-shell-wide" role="status">
        <PageSkeleton cards={3} />
      </main>
    </div>
  );
}

export default function App() {
  return (
    <Suspense fallback={<RouteFallback />}>
      <Routes>
        {/* Public */}
        <Route path="/" element={<WelcomePage />} />
        <Route path="/verify" element={<PublicVerify />} />
        <Route path="/verify/:nanmId" element={<PublicVerify />} />
        <Route path="/card/:token" element={<PublicCard />} />

        {/* Authentication & Registration */}
        <Route path="/nurse/login" element={<NurseLogin />} />
        <Route path="/nurse/register" element={<NurseRegister />} />
        <Route path="/register" element={<Navigate to="/nurse/register" replace />} />
        <Route path="/hospital/login" element={<HospitalLogin />} />
        <Route path="/hospital/register" element={<HRRegistration />} />
        <Route path="/admin/login" element={<NurseLogin portal="admin" />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password/:uidb64/:token" element={<ResetPassword />} />

        {/* Nurse Portal */}
        <Route
          path="/nurse"
          element={
            <RoleGuard roles={["nurse"]} redirectTo="/nurse/login">
              <NurseLayout />
            </RoleGuard>
          }
        >
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<NurseDashboard />} />
          <Route path="profile" element={<NurseProfile />} />
          <Route path="licence" element={<LicenceManagement />} />
          <Route path="id-card" element={<DigitalIDCard />} />
          <Route path="notifications" element={<NurseNotifications />} />
        </Route>

        {/* Hospital HR Portal */}
        <Route
          path="/hr"
          element={
            <RoleGuard roles={["hr"]} redirectTo="/hospital/login">
              <HRLayout />
            </RoleGuard>
          }
        >
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<HRDashboard />} />
          <Route path="nurses" element={<HRNurseDirectory />} />
          <Route path="licences" element={<HRLicenceMonitoring />} />
          <Route path="employment" element={<HREmploymentVerification />} />
          <Route path="reports" element={<HRReports />} />
          <Route path="settings" element={<HRSettings />} />
        </Route>

        {/* Registry Staff Portal */}
        <Route
          path="/admin"
          element={
            <RoleGuard roles={["super_admin", "supervisor"]} redirectTo="/admin/login">
              <AdminLayout />
            </RoleGuard>
          }
        >
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<AdminDashboard />} />
          <Route path="nurses" element={<AdminNurses />} />
          <Route path="renewals" element={<RenewalReview />} />
          <Route path="hr-registrations" element={<Navigate to="/admin/hr-users?tab=review" replace />} />
          <Route path="hr-users" element={<AdminHRUsers />} />
          <Route
            path="hospitals"
            element={
              <RoleGuard roles={["super_admin"]} redirectTo="/admin/login">
                <AdminHospitals />
              </RoleGuard>
            }
          />
          <Route
            path="supervisors"
            element={
              <RoleGuard roles={["super_admin"]} redirectTo="/admin/login">
                <AdminSupervisors />
              </RoleGuard>
            }
          />
          <Route
            path="audit-log"
            element={
              <RoleGuard roles={["super_admin"]} redirectTo="/admin/login">
                <AdminAuditLog />
              </RoleGuard>
            }
          />
        </Route>

        {/* Shared Account Security */}
        <Route
          path="/account/security"
          element={
            <RoleGuard roles={["nurse", "hr", "super_admin", "supervisor"]}>
              <AccountSecurity />
            </RoleGuard>
          }
        />

        {/* Custom 404 */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Suspense>
  );
}
