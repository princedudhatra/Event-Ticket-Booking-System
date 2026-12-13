import { Navigate, useLocation } from 'react-router-dom';
import BookingsPageSkeleton from '../components/bookings/BookingsPageSkeleton';
import { ROUTES } from '../constants';
import { useAuth } from '../hooks/useAuth';

export default function ProtectedRoute({ children }) {
  const { isAuthenticated, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return <BookingsPageSkeleton count={3} includeHeader />;
  }

  if (!isAuthenticated) {
    return <Navigate to={ROUTES.REGISTER} state={{ from: location }} replace />;
  }

  return children;
}
