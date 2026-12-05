import { useContext } from "react";
import HRDirectoryContext from "./HRDirectoryContext";

export default function useHRDirectory() {
  const directory = useContext(HRDirectoryContext);
  if (!directory) throw new Error("useHRDirectory must be used within HRDirectoryProvider.");
  return directory;
}
