import { Navigate, Outlet } from 'react-router-dom';
import useAuthStore from '../store/authStore.js';

const RoleRoute = ({ allowedRoles }) => {
  const { user } = useAuthStore();
  if (!user) return <Navigate to="/login" replace />;
  if (!allowedRoles.includes(user.role)) return <Navigate to="/dashboard" replace />;
  return <Outlet />;
};

export default RoleRoute;
