import React, { useEffect, useState } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import api from "./api/axiosConfig";
import Sidebar from "./components/Sidebar";
import Dashboard from "./pages/Dashboard";
import Patients from "./pages/Patients";
import Doctors from "./pages/Doctors";
import Treatments from "./pages/Treatments";
import Rooms from "./pages/Rooms";
import CasePapers from "./pages/CasePapers";
import Bookings from "./pages/Bookings";
import AuthPage from "./pages/AuthPage";
import AdminApprovals from "./pages/AdminApprovals";

export default function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
}

function AppRoutes() {
  const [user, setUser] = useState(null);
  const [checkingSession, setCheckingSession] = useState(true);
  const [authError, setAuthError] = useState("");

  useEffect(() => {
    let active = true;
    const restoreSession = async () => {
      try {
        await api.get("/auth/csrf");
        const response = await api.get("/auth/me");
        if (active) setUser(response.data);
      } catch (error) {
        if (active && error.response?.status !== 401) {
          setAuthError("Could not connect to the hospital service. Start the backend and try again.");
        }
      } finally {
        if (active) setCheckingSession(false);
      }
    };
    restoreSession();
    return () => { active = false; };
  }, []);

  const handleLogout = async () => {
    setAuthError("");
    try {
      await api.post("/auth/logout");
      setUser(null);
    } catch (error) {
      setAuthError(error.response?.data?.message || "Could not sign out. Please try again.");
    }
  };

  const handleAuthenticated = (authenticatedUser) => {
    setUser(authenticatedUser);
    setAuthError("");
  };

  if (checkingSession) {
    return <div className="app-loading" role="status">Loading secure clinic access…</div>;
  }

  if (!user) {
    return <AuthPage onAuthenticated={handleAuthenticated} initialError={authError} />;
  }

  return (
    <div className="app-shell">
      <Sidebar user={user} onLogout={handleLogout} />
      <div className="main-content">
        {authError && <div className="auth-message auth-error" role="alert">{authError}</div>}
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/patients" element={<Patients />} />
          <Route path="/doctors" element={<Doctors />} />
          <Route path="/treatments" element={<Treatments />} />
          <Route path="/rooms" element={<Rooms />} />
          <Route path="/case-papers" element={<CasePapers />} />
          <Route path="/bookings" element={<Bookings />} />
          <Route
            path="/admin/accounts"
            element={user.role === "ADMIN" ? <AdminApprovals /> : <Navigate to="/" replace />}
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </div>
  );
}
