import { Navigate } from 'react-router-dom';
import AdminConsoleSkeleton from '../components/admin/AdminConsoleSkeleton';
import { ROUTES } from '../constants';
import { useAuth } from '../hooks/useAuth';

export default function AdminRoute({ children }) {
  const { isAuthenticated, isAdmin, loading } = useAuth();

  if (loading) {
    return <AdminConsoleSkeleton rows={5} />;
  }

  if (!isAuthenticated) {
    return <Navigate to={ROUTES.REGISTER} replace />;
  }

  if (!isAdmin) {
    return <Navigate to={ROUTES.HOME} replace />;
  }

  return children;
}
