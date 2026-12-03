import { useEffect } from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { loadCurrentUser } from '../redux/slices/authSlice.js';

export const GuestRoute = () => {
  const dispatch = useDispatch();
  const { token, isAuthenticated, user, initialized } = useSelector((state) => state.auth);

  useEffect(() => {
    if (token && !initialized) {
      dispatch(loadCurrentUser());
    }
  }, [dispatch, token, initialized]);

  if (isAuthenticated && user) {
    return <Navigate to={user.role === 'admin' ? '/admin/dashboard' : '/dashboard'} replace />;
  }

  return <Outlet />;
};
