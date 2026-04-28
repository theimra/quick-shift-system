// src/App.jsx
// ─── Quick Shift – Root Route Configuration ──────────────────

import { Routes, Route, Navigate } from "react-router-dom";

// ── Auth Pages ────────────────────────────────────────────────
import Welcome from "./pages/Welcome";
import Login   from "./pages/Login";
import Signup  from "./pages/Signup";

// ── Student Pages ─────────────────────────────────────────────
import Home            from "./pages/Home";
import ShiftDetail     from "./pages/ShiftDetail";
import MyRequests      from "./pages/MyRequests";
import Notifications   from "./pages/Notifications";
import Profile         from "./pages/Profile";

// ── Employer Pages ────────────────────────────────────────────
import EmployerHome          from "./pages/employer/EmployerHome";
import PostShift             from "./pages/employer/PostShift";
import ManageShifts          from "./pages/employer/ManageShifts";
import ManageRequests        from "./pages/employer/ManageRequests";
import EmployerProfile       from "./pages/employer/EmployerProfile";
import EmployerNotifications from "./pages/employer/EmployerNotifications";

// ─── Protected Route ─────────────────────────────────────────
// FIX: check BOTH localStorage (fast, no flicker) AND that the
// value is actually set — this prevents logout-on-refresh.
// The session cookie is handled by PHP; localStorage just stores
// display data. If userID exists in localStorage the user was
// logged in — the PHP session will still be active because the
// browser sends the session cookie automatically on every request.
// If the session has genuinely expired, individual pages will get
// a 401 from the API and redirect to /login themselves.
function ProtectedRoute({ children, role }) {
  const userID     = localStorage.getItem("userID");
  const storedRole = localStorage.getItem("role");

  // No userID in localStorage → not logged in
  if (!userID) return <Navigate to="/login" replace />;

  // Role mismatch → wrong dashboard
  if (role && storedRole !== role) {
    // Redirect employer to their home, student to theirs
    if (storedRole === "employer") return <Navigate to="/employer/home" replace />;
    return <Navigate to="/home" replace />;
  }

  return children;
}

// ─── Smart default redirect ───────────────────────────────────
// FIX: when the user opens "/" or refreshes, send them to the
// correct dashboard based on their stored role instead of always
// going to /welcome (which caused the "back to login" feeling).
function DefaultRedirect() {
  const userID = localStorage.getItem("userID");
  const role   = localStorage.getItem("role");

  if (!userID) return <Navigate to="/welcome" replace />;
  if (role === "employer") return <Navigate to="/employer/home" replace />;
  return <Navigate to="/home" replace />;
}

// ─── App ──────────────────────────────────────────────────────
export default function App() {
  return (
    <Routes>

      {/* ── Default redirect — role-aware ─────────────────── */}
      <Route path="/" element={<DefaultRedirect />} />

      {/* ── Public auth routes ──────────────────────────────── */}
      <Route path="/welcome" element={<Welcome />} />
      <Route path="/login"   element={<Login />} />
      <Route path="/signup"  element={<Signup />} />

      {/* ── Student routes ──────────────────────────────────── */}
      <Route path="/home" element={
        <ProtectedRoute role="student"><Home /></ProtectedRoute>
      } />
      <Route path="/shift/:shiftId" element={
        <ProtectedRoute role="student"><ShiftDetail /></ProtectedRoute>
      } />
      <Route path="/my-requests" element={
        <ProtectedRoute role="student"><MyRequests /></ProtectedRoute>
      } />
      <Route path="/notifications" element={
        <ProtectedRoute role="student"><Notifications /></ProtectedRoute>
      } />
      <Route path="/profile" element={
        <ProtectedRoute role="student"><Profile /></ProtectedRoute>
      } />

      {/* ── Employer routes ─────────────────────────────────── */}
      <Route path="/employer/home" element={
        <ProtectedRoute role="employer"><EmployerHome /></ProtectedRoute>
      } />
      <Route path="/employer/post-shift" element={
        <ProtectedRoute role="employer"><PostShift /></ProtectedRoute>
      } />
      <Route path="/employer/shifts" element={
        <ProtectedRoute role="employer"><ManageShifts /></ProtectedRoute>
      } />
      <Route path="/employer/requests" element={
        <ProtectedRoute role="employer"><ManageRequests /></ProtectedRoute>
      } />
      <Route path="/employer/profile" element={
        <ProtectedRoute role="employer"><EmployerProfile /></ProtectedRoute>
      } />
      <Route path="/employer/notifications" element={
        <ProtectedRoute role="employer"><EmployerNotifications /></ProtectedRoute>
      } />

      {/* ── Catch-all fallback ──────────────────────────────── */}
      <Route path="*" element={<DefaultRedirect />} />

    </Routes>
  );
}