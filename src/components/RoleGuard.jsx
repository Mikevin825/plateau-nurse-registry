import { useCallback, useEffect, useState } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { ShieldAlert } from "lucide-react";
import { getCurrentUser } from "../apiService";
import { AppHeader, Button, EmptyState, PageSkeleton } from "./ui";
import AuthUserProvider from "./AuthUserProvider";
import AuthRefreshContext from "./AuthRefreshContext";
import useAuthUser from "../hooks/useAuthUser";

function homeForRole(role) {
  if (role === "nurse") return "/nurse/dashboard";
  if (role === "hr") return "/hr/dashboard";
  if (role === "facility-admin") return "/facility/dashboard";
  if (role === "supervisor" || role === "super_admin")
    return "/admin/dashboard";
  return "/";
}

export default function RoleGuard({
  roles,
  children,
  redirectTo = "/nurse/login",
}) {
  const token = localStorage.getItem("token");
  const location = useLocation();
  const inheritedUser = useAuthUser();
  const [authState, setAuthState] = useState({
    token: null,
    user: null,
    invalid: false,
  });

  useEffect(() => {
    if (!token || inheritedUser) return undefined;
    let active = true;
    getCurrentUser(token)
      .then((result) => {
        if (active) setAuthState({ token, user: result, invalid: false });
      })
      .catch(() => {
        localStorage.removeItem("token");
        if (active) setAuthState({ token, user: null, invalid: true });
      });
    return () => {
      active = false;
    };
  }, [token, inheritedUser]);

  const refreshUser = useCallback(async () => {
    if (!token) return null;
    const result = await getCurrentUser(token);
    setAuthState({ token, user: result, invalid: false });
    return result;
  }, [token]);

  if (!token) {
    return <Navigate to={redirectTo} replace state={{ from: location }} />;
  }

  const loading = !inheritedUser && authState.token !== token;
  if (loading) {
    return (
      <div className="pnr-plain-page">
        <AppHeader brandTo="/" statusLabel="LOADING" />
        <main className="pnr-main pnr-shell-wide" role="status">
          <PageSkeleton cards={3} />
        </main>
      </div>
    );
  }

  const user =
    inheritedUser || (authState.token === token ? authState.user : null);
  if (authState.invalid || !user) {
    const expiredTarget = redirectTo.includes("?")
      ? `${redirectTo}&expired=1`
      : `${redirectTo}?expired=1`;
    return <Navigate to={expiredTarget} replace state={{ from: location }} />;
  }

  if (!roles.includes(user.role)) {
    return (
      <div className="pnr-plain-page">
        <AppHeader
          brandTo={homeForRole(user.role)}
          statusLabel="ACCESS RESTRICTED"
          cta={{ label: "Go to my portal", to: homeForRole(user.role) }}
        />
        <main className="pnr-main pnr-shell-narrow">
          <EmptyState
            icon={ShieldAlert}
            title="You do not have access to this page"
            description="Your current account does not include permission for this workspace."
            actionLabel="Return to your portal"
            actionTo={homeForRole(user.role)}
          />
          <div style={{ marginTop: "var(--space-4)", textAlign: "center" }}>
            <Button variant="ghost" size="compact" to="/">
              Back to home
            </Button>
          </div>
        </main>
      </div>
    );
  }

  return (
    <AuthUserProvider user={user}>
      <AuthRefreshContext.Provider value={refreshUser}>
        {children}
      </AuthRefreshContext.Provider>
    </AuthUserProvider>
  );
}
