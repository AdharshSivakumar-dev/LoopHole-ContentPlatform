import React, { useContext } from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';

const ProtectedRoute = ({ allowedRoles }) => {
  const { user, isLoading, role } = useContext(AuthContext);

  if (isLoading) {
    return <div>Loading...</div>; // Could use a skeleton/Loader here
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(role)) {
    return <Navigate to="/" replace />; // Or /unauthorized
  }

  return <Outlet />;
};

export default ProtectedRoute;
