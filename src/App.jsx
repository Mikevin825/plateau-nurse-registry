import { Suspense, lazy } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import RoleGuard from "./components/RoleGuard";
import useAuthUser from "./hooks/useAuthUser";
import { AppHeader, PageSkeleton } from "./components/ui";
import WelcomePage from "./pages/WelcomePage";

const PublicVerify = lazy(() => import("./pages/PublicVerify"));
const PublicCard = lazy(() => import("./pages/PublicCard"));
const NurseLogin = lazy(() => import("./pages/NurseLogin"));
const HospitalLogin = lazy(() => import("./pages/HospitalLogin"));
const NurseRegister = lazy(() => import("./pages/NurseRegister"));
const ForgotPassword = lazy(() =>
  import("./pages/PasswordRecovery").then((module) => ({
    default: module.ForgotPassword,
  })),
);
const ResetPassword = lazy(() =>
  import("./pages/PasswordRecovery").then((module) => ({
    default: module.ResetPassword,
  })),
);
const NotFound = lazy(() => import("./pages/NotFound"));
const TermsPage = lazy(() => import("./pages/TermsPage"));
const PrivacyPage = lazy(() => import("./pages/PrivacyPage"));
const AccountSecurity = lazy(() => import("./pages/AccountSecurity"));

const NurseLayout = lazy(() => import("./components/nurse/NurseLayout"));
const NurseDashboard = lazy(() => import("./pages/NurseDashboard"));
const NurseProfile = lazy(() => import("./pages/NurseProfile"));
const LicenceManagement = lazy(() => import("./pages/LicenceManagement"));
const DigitalIDCard = lazy(() => import("./pages/DigitalIDCard"));
const NurseNotifications = lazy(() => import("./pages/NurseNotifications"));
const FacilityOnboardingWizard = lazy(() => import("./pages/FacilityOnboardingWizard"));
const FacilityOnboarding = lazy(() => import("./pages/FacilityOnboarding"));
const FacilityDashboard = lazy(() => import("./pages/FacilityDashboard"));
const FacilityLayout = lazy(() => import("./components/facility/FacilityLayout"));
const VerifyNotice = lazy(() => import("./pages/VerifyNotice"));
const VerifyFacilityEmail = lazy(() => import("./pages/VerifyFacilityEmail"));

const HRLayout = lazy(() => import("./components/hr/HRLayout"));
const HRDashboard = lazy(() => import("./pages/hr/HRDashboard"));
const HRNurseDirectory = lazy(() => import("./pages/hr/HRNurseDirectory"));
const HRLicenceMonitoring = lazy(
  () => import("./pages/hr/HRLicenceMonitoring"),
);
const HREmploymentVerification = lazy(
  () => import("./pages/hr/HREmploymentVerification"),
);
const HRReports = lazy(() => import("./pages/hr/HRReports"));
const HRSettings = lazy(() => import("./pages/hr/HRSettings"));

const AdminLayout = lazy(() => import("./components/admin/AdminLayout"));
const AdminDashboard = lazy(() => import("./pages/admin/AdminDashboard"));
const AdminNurses = lazy(() => import("./pages/admin/AdminNurses"));
const RenewalReview = lazy(() => import("./pages/admin/RenewalReview"));
const AdminFacilities = lazy(() => import("./pages/admin/AdminFacilities"));
const AdminSupervisors = lazy(() => import("./pages/admin/AdminSupervisors"));
const AdminAuditLog = lazy(() => import("./pages/admin/AdminAuditLog"));
const AdminBackup = lazy(() => import("./pages/admin/AdminBackup"));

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

function AccountSettingsRedirect() {
  const user = useAuthUser();
  const settingsPath =
    {
      nurse: "/nurse/profile#security",
      hr: "/hr/settings",
      super_admin: "/admin/settings",
      supervisor: "/admin/settings",
    }[user?.role] || "/";

  return <Navigate to={settingsPath} replace />;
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
        <Route path="/terms" element={<TermsPage />} />
        <Route path="/privacy" element={<PrivacyPage />} />

        {/* Authentication & Registration */}

        <Route path="/nurse/login" element={<NurseLogin />} />
        <Route path="/nurse/register" element={<NurseRegister />} />
        <Route
          path="/register"
          element={<Navigate to="/nurse/register" replace />}
        />
        <Route path="/hospital/login" element={<HospitalLogin />} />
        <Route path="/hospital/register" element={<Navigate to="/facility/register" replace />} />
        <Route path="/admin/login" element={<NurseLogin portal="admin" />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route
          path="/reset-password/:uidb64/:token"
          element={<ResetPassword />}
        />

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
          <Route
            path="settings"
            element={<Navigate to="/nurse/profile#security" replace />}
          />
        </Route>

        {/* Facility onboarding */}
        <Route path="/facility/register" element={<FacilityOnboardingWizard />} />
        <Route path="/facility/verify-notice" element={<VerifyNotice />} />
        <Route
          path="/facility/verify-email/:token"
          element={<VerifyFacilityEmail />}
        />
        <Route
          path="/facility"
          element={
            <RoleGuard roles={["hr"]} redirectTo="/facility/register">
              <FacilityLayout />
            </RoleGuard>
          }
        >
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<FacilityDashboard />} />
          <Route path="onboarding" element={<FacilityOnboarding />} />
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
          <Route path="employment" element={<HREmploymentVerification />} />
          <Route path="workforce" element={<HRLicenceMonitoring />} />
          <Route
            path="licences"
            element={<Navigate to="/hr/workforce" replace />}
          />
          <Route path="reports" element={<HRReports />} />
          <Route path="settings" element={<HRSettings />} />
        </Route>

        {/* Registry Staff Portal */}
        <Route
          path="/admin"
          element={
            <RoleGuard
              roles={["super_admin", "supervisor"]}
              redirectTo="/admin/login"
            >
              <AdminLayout />
            </RoleGuard>
          }
        >
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<AdminDashboard />} />
          <Route path="nurses" element={<AdminNurses />} />
          <Route path="nurses/:nurseId" element={<AdminNurses />} />
          <Route path="renewals" element={<RenewalReview />} />
          <Route path="facilities" element={<AdminFacilities />} />
          <Route
            path="supervisors"
            element={
              <RoleGuard roles={["super_admin"]} redirectTo="/admin/login">
                <AdminSupervisors />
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
          <Route path="settings" element={<AccountSecurity />} />
          <Route path="backup" element={<AdminBackup />} />
        </Route>

        {/* Shared Account Security */}
        <Route
          path="/account/security"
          element={
            <RoleGuard roles={["nurse", "hr", "super_admin", "supervisor"]}>
              <AccountSettingsRedirect />
            </RoleGuard>
          }
        />

        {/* Custom 404 */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Suspense>
  );
}
