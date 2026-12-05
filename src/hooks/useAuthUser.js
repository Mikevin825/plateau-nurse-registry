import { useContext } from "react";
import AuthUserContext from "../components/AuthUserContext";

export default function useAuthUser() {
  return useContext(AuthUserContext);
}
