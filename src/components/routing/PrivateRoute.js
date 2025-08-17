import React from 'react';
import { Navigate } from 'react-router-dom';

const PrivateRoute = ({ auth: { isAuthenticated, loading }, children }) => {
  if (loading) {
    return <div>Loading...</div>;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" />;
  }

  return children;
};

export default PrivateRoute;
