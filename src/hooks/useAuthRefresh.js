import { useContext } from "react";
import AuthRefreshContext from "../components/AuthRefreshContext";

export default function useAuthRefresh() {
  return useContext(AuthRefreshContext);
}
