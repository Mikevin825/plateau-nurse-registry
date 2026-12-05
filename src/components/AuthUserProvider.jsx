import AuthUserContext from "./AuthUserContext";

export default function AuthUserProvider({ user, children }) {
  return (
    <AuthUserContext.Provider value={user}>{children}</AuthUserContext.Provider>
  );
}
