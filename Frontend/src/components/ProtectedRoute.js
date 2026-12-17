import { useContext } from "react";
import { Navigate } from "react-router-dom";
import { SwiftAPIContext } from "../context/SwiftAPIContext";

export default function ProtectedRoute({ children }) {
  const { authToken, authLoading } = useContext(SwiftAPIContext);

  if (authLoading) {
    return <p>Loading...</p>;
  }

  if (!authToken) {
    return <Navigate to="/login" replace />;
  }

  return children;
}
