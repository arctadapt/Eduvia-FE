import {
  createBrowserRouter,
  createRoutesFromElements,
  Navigate,
  Route,
  RouterProvider,
  useLocation,
} from "react-router-dom";
import { MotionConfig } from "motion/react";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { logout } from "../services/auth";
import { useEffect } from "react";
import WorkspaceLayout from "../components/WorkspaceLayout";
import AuthPage from "../features/auth/AuthPage";

function ProtectedLayout() {
  const location = useLocation();
  return localStorage.getItem("token") ? (
    <WorkspaceLayout />
  ) : (
    <Navigate
      to="/"
      replace
      state={{ from: location.pathname + location.search }}
    />
  );
}
function Logout() {
  useEffect(() => {
    localStorage.removeItem("token");
    localStorage.removeItem("eduvia-user");
    logout().catch(() => {});
  }, []);
  return <Navigate to="/" replace />;
}
const router = createBrowserRouter(
  createRoutesFromElements(
    <>
      <Route path="/" element={<AuthPage key="login" />} />
      <Route path="/register" element={<AuthPage key="register" register />} />
      <Route
        element={<ProtectedLayout />}
        hydrateFallbackElement={
          <main
            className="shell page"
            role="status"
            aria-label="Memuat halaman"
          >
            <div className="skeleton" />
          </main>
        }
      >
        <Route
          path="/dashboard"
          lazy={async () => ({
            Component: (await import("../features/plans/DashboardPage"))
              .default,
          })}
        />
        <Route
          path="/add"
          lazy={async () => ({
            Component: (await import("../features/plans/PlanFormPage")).default,
          })}
        />
        <Route
          path="/edit/:id"
          lazy={async () => ({
            Component: (await import("../features/plans/PlanFormPage")).default,
          })}
        />
        <Route
          path="/detail-materi/:id"
          lazy={async () => ({
            Component: (await import("../features/plans/PlanDetailPage"))
              .default,
          })}
        />
        <Route
          path="/detail-history/:id"
          lazy={async () => {
            const Page = (await import("../features/plans/PlanDetailPage"))
              .default;
            return { element: <Page history /> };
          }}
        />
        <Route
          path="/history"
          lazy={async () => ({
            Component: (await import("../features/plans/HistoryPage")).default,
          })}
        />
        <Route
          path="/reports"
          lazy={async () => ({
            Component: (await import("../features/reports/ReportsPage"))
              .default,
          })}
        />
        <Route
          path="/admin"
          lazy={async () => ({
            Component: (await import("../features/admin/AdminPage")).default,
          })}
        />
        <Route
          path="/app-settings"
          lazy={async () => ({
            Component: (await import("../features/app/AppPage")).default,
          })}
        />
        <Route
          path="/profile"
          lazy={async () => ({
            Component: (await import("../features/profile/ProfilePage"))
              .default,
          })}
        />
      </Route>
      <Route path="/logout" element={<Logout />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </>,
  ),
);
export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <ToastContainer
        position="bottom-center"
        autoClose={2300}
        limit={1}
        closeOnClick
        hideProgressBar
      />
      <RouterProvider router={router} />
    </MotionConfig>
  );
}
