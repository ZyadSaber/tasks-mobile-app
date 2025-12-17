import { useContext } from "react";
import { AuthContext } from "../constants";

const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be inside of the AuthProvider");
  }
  return context;
};

export default useAuth;
