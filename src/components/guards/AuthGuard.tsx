/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { PageLoader } from '../PageLoader';

type Props = { children: React.ReactNode };

export const AuthGuard: React.FC<Props> = ({ children }) => {
  const { isAuthenticated, userRole, sessionReady } = useApp();
  const location = useLocation();

  useEffect(() => {
    console.log('[GUARD] Checking auth for route:', location.pathname);
    console.log('[GUARD] User role:', userRole, '| Authenticated:', isAuthenticated);
    console.log('[GUARD] Access:', isAuthenticated ? 'GRANTED' : 'DENIED');
  }, [location.pathname, isAuthenticated, userRole]);

  if (!sessionReady) {
    return <PageLoader />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  return <>{children}</>;
};
