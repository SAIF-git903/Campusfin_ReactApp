import { Navigate } from "react-router-dom";

function ProtectedRoute({ element }) {
  const isLoggedIn = Boolean(localStorage.getItem("user"));

  if (!isLoggedIn) {
    return <Navigate to="/login" replace />; // اگر login نہیں تو login page پر redirect
  }

  return element; // اگر login ہے تو element render کرے
}

export default ProtectedRoute;
