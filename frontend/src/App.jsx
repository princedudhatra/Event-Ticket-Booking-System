import { lazy, Suspense } from 'react';
import { MotionConfig } from 'motion/react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import AppLayout from './components/layout/AppLayout';
import { ROUTES } from './constants';
import { AuthProvider } from './context/AuthContext';
import AdminRoute from './routes/AdminRoute';
import ProtectedRoute from './routes/ProtectedRoute';

const AdminDashboardPage = lazy(() => import('./pages/AdminDashboardPage'));
const EventsDashboardPage = lazy(() => import('./pages/EventsDashboardPage'));
const MyBookingsPage = lazy(() => import('./pages/MyBookingsPage'));
const RegisterPage = lazy(() => import('./pages/RegisterPage'));

function PageLoader() {
  return (
    <div className="flex min-h-[50vh] items-center justify-center">
      <div
        className="h-7 w-7 animate-spin rounded-full border-2 border-[var(--border)] border-t-[var(--primary)]"
        role="status"
        aria-label="Loading page"
      />
    </div>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <AuthProvider>
          <AppLayout>
            <Suspense fallback={<PageLoader />}>
              <Routes>
                <Route path={ROUTES.LOGIN} element={<Navigate to={ROUTES.REGISTER} replace />} />
                <Route path={ROUTES.REGISTER} element={<RegisterPage />} />

                <Route path={ROUTES.HOME} element={<EventsDashboardPage />} />

                <Route
                  path={ROUTES.MY_BOOKINGS}
                  element={
                    <ProtectedRoute>
                      <MyBookingsPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path={ROUTES.ADMIN}
                  element={
                    <AdminRoute>
                      <AdminDashboardPage />
                    </AdminRoute>
                  }
                />

                <Route path="*" element={<Navigate to={ROUTES.HOME} replace />} />
              </Routes>
            </Suspense>
          </AppLayout>
        </AuthProvider>
      </BrowserRouter>
    </MotionConfig>
  );
}
