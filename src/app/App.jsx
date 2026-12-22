import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { MotionConfig } from "motion/react";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import WorkspaceLayout from "../components/WorkspaceLayout";
import AuthPage from "../features/auth/AuthPage";
import DashboardPage from "../features/plans/DashboardPage";
import HistoryPage from "../features/plans/HistoryPage";
import PlanFormPage from "../features/plans/PlanFormPage";
import PlanDetailPage from "../features/plans/PlanDetailPage";
import ProfilePage from "../features/profile/ProfilePage";

function ProtectedLayout() {
  return localStorage.getItem("token") ? (
    <WorkspaceLayout />
  ) : (
    <Navigate to="/" replace />
  );
}
function Logout() {
  localStorage.removeItem("token");
  localStorage.removeItem("eduvia-user");
  return <Navigate to="/" replace />;
}
export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <ToastContainer position="top-right" autoClose={3000} />
        <Routes>
          <Route path="/" element={<AuthPage key="login" />} />
          <Route
            path="/register"
            element={<AuthPage key="register" register />}
          />
          <Route element={<ProtectedLayout />}>
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/add" element={<PlanFormPage />} />
            <Route path="/edit/:id" element={<PlanFormPage />} />
            <Route path="/detail-materi/:id" element={<PlanDetailPage />} />
            <Route
              path="/detail-history/:id"
              element={<PlanDetailPage history />}
            />
            <Route path="/history" element={<HistoryPage />} />
            <Route path="/profile" element={<ProfilePage />} />
          </Route>
          <Route path="/logout" element={<Logout />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </MotionConfig>
  );
}
