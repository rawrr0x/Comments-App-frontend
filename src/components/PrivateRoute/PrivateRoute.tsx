import { Navigate } from 'react-router-dom';
import { useAuth } from '../../context/useAuth';
import { ROUTES } from '../../common/constants';
import type { ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

function PrivateRoute({ children }: Props) {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return null;
  }

  if (!user) {
    return <Navigate to={ROUTES.LOGIN} replace />;
  }

  return <>{children}</>;
}

export default PrivateRoute;
