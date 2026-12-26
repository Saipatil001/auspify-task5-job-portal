import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import SeekerDashboard from "./SeekerDashboard.jsx";
import EmployerDashboard from "./EmployerDashboard.jsx";

// One /dashboard address, different screen depending on who is logged in
export default function Dashboard() {
  const { user } = useAuth();
  if (user.role === "employer") return <EmployerDashboard />;
  if (user.role === "jobseeker") return <SeekerDashboard />;
  return <Navigate to="/admin" replace />;
}
