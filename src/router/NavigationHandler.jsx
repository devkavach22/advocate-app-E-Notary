import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { clearRedirect } from '../store/authSlice';

// Watches Redux redirectTo and imperatively navigates
export default function NavigationHandler() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const redirectTo = useSelector((s) => s.auth.redirectTo);

  useEffect(() => {
    if (redirectTo) {
      navigate(redirectTo, { replace: true });
      dispatch(clearRedirect());
    }
  }, [redirectTo, navigate, dispatch]);

  return null;
}
