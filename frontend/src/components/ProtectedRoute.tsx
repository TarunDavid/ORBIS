import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { getPlatformProfile } from '../lib/platformAuth';

interface ProtectedRouteProps {
  children: ReactNode;
  allowedRoles?: string[];
}

/** Guards competency-platform pages: requires a /api/core/ login. */
export default function ProtectedRoute({ children, allowedRoles }: ProtectedRouteProps) {
  const location = useLocation();
  const profile = getPlatformProfile();

  if (!profile) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }
  if (allowedRoles && !allowedRoles.includes(profile.role)) {
    return <Navigate to="/unauthorized" replace />;
  }
  return <>{children}</>;
}
