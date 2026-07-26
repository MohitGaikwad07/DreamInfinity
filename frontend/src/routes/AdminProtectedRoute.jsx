import React, { useEffect } from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { loadCurrentUser } from '../redux/slices/authSlice.js';

export const AdminProtectedRoute = () => {
  const dispatch = useDispatch();
  const { token, isAuthenticated, user, initialized, loading } = useSelector((state) => state.auth);

  useEffect(() => {
    if (token && !initialized) {
      dispatch(loadCurrentUser());
    }
  }, [dispatch, token, initialized]);

  if (token && !initialized && loading) {
    return (
      <div className="auth-canvas grid min-h-screen place-items-center text-violet-100">
        Verifying administrator credentials…
      </div>
    );
  }

  // Check if authenticated AND role is admin
  const isAdmin = isAuthenticated && user && user.role === 'admin';

  if (!token || (initialized && !isAdmin)) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
};
