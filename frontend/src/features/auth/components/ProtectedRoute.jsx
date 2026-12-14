import { useEffect, useState } from "react";
import { Navigate, Outlet } from "react-router-dom";
import api from "../../../axios/axios";

function ProtectedRoute() {
  const [loading, setLoading] = useState(true);

  const [user, setUser] = useState(null);

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const response = await api.get("/auth/me");

        setUser(response.data.user);
      } catch (error) {
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    checkAuth();
  }, []);

  if (loading) {
    return <p>Checking authentication...</p>;
  }

  return user?._id ? (
    <Outlet context={{ user }} />
  ) : (
    <Navigate to="/login" replace />
  );
}

export default ProtectedRoute;
