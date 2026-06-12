/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import type { UserRole } from '../../services/authService';
import { PageLoader } from '../PageLoader';

type Props = {
  allowedRoles: UserRole[];
  children: React.ReactNode;
};

export const RoleGuard: React.FC<Props> = ({ allowedRoles, children }) => {
  const { userRole, isAuthenticated, needsRoleSelection, sessionReady } = useApp();
  const location = useLocation();
  const allowed = isAuthenticated && allowedRoles.includes(userRole);

  useEffect(() => {
    console.log('[GUARD] Checking auth for route:', location.pathname);
    console.log('[GUARD] User role:', userRole, '| Required:', allowedRoles.join(', '));
    console.log('[GUARD] Access:', allowed ? 'GRANTED' : 'DENIED');
  }, [location.pathname, userRole, allowedRoles, allowed]);

  if (!sessionReady) {
    return <PageLoader />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (userRole === 'pending' || needsRoleSelection) {
    return <Navigate to="/role-selection" replace />;
  }

  if (!allowedRoles.includes(userRole)) {
    return <Navigate to="/unauthorized" replace />;
  }

  return <>{children}</>;
};
