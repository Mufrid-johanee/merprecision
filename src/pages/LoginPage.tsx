/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { Activity } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { t } from '../i18n/en';
import {
  isFirebaseConfigured,
  startGoogleSignIn,
  completeGoogleRedirectSignIn,
} from '../lib/firebase';
import * as authService from '../services/authService';
import { ApiError } from '../lib/api';
import { PageLoader } from '../components/PageLoader';

function dashboardPath(role: string): string {
  if (role === 'doctor') return '/doctor';
  if (role === 'admin') return '/admin';
  return '/patient/dashboard';
}

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const { isAuthenticated, userRole, profileGate, needsRoleSelection, completeAuthFlow, applyLoginSession, sessionReady } = useApp();
  const [loading, setLoading] = useState(false);
  const [checkingRedirect, setCheckingRedirect] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const formatError = useCallback((err: unknown): string => {
    if (err instanceof ApiError) return err.message || t('login.error');
    if (err instanceof TypeError && /fetch|network/i.test((err as Error).message)) {
      return t('login.apiError');
    }
    if (err instanceof Error && err.message) return err.message;
    return t('login.error');
  }, []);

  const finishLogin = useCallback(async (idToken: string) => {
    const data = await authService.loginWithFirebase(idToken);

    if (data.is_new_user || data.needs_role_selection || data.user.role === 'pending') {
      await applyLoginSession(data);
      navigate('/role-selection', { replace: true });
      return;
    }

    await completeAuthFlow(data);
    navigate(dashboardPath(data.user.role), { replace: true });
  }, [applyLoginSession, completeAuthFlow, navigate]);

  useEffect(() => {
    if (!sessionReady || !isFirebaseConfigured()) {
      setCheckingRedirect(false);
      return;
    }

    let cancelled = false;

    (async () => {
      try {
        const idToken = await completeGoogleRedirectSignIn();
        if (cancelled || !idToken) return;

        setLoading(true);
        setError(null);
        await finishLogin(idToken);
      } catch (err) {
        if (!cancelled) {
          console.log('[LoginPage] Google redirect auth failed:', err);
          setError(formatError(err));
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
          setCheckingRedirect(false);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [sessionReady, finishLogin, formatError]);

  if (!sessionReady || checkingRedirect) {
    return <PageLoader />;
  }

  if (isAuthenticated && profileGate === 'none' && !needsRoleSelection) {
    return <Navigate to={dashboardPath(userRole)} replace />;
  }

  const handleGoogleSignIn = async () => {
    if (!isFirebaseConfigured()) {
      setError(t('login.firebaseMissing'));
      return;
    }

    setLoading(true);
    setError(null);
    try {
      await startGoogleSignIn();
    } catch (err) {
      console.log('[LoginPage] Google auth failed:', err);
      setError(formatError(err));
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-teal-50 to-white flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-8">
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 text-teal-700 mb-4">
            <span className="p-2 bg-teal-100 rounded-xl">
              <Activity className="w-6 h-6" />
            </span>
            <span className="text-2xl font-extrabold">{t('app.name')}</span>
          </div>
          <h1 className="text-xl font-bold text-gray-900">{t('login.title')}</h1>
          <p className="text-sm text-gray-500 mt-2">{t('login.subtitle')}</p>
        </div>

        {error && (
          <p className="text-sm text-red-600 mb-4 bg-red-50 rounded-lg px-3 py-2" role="alert">
            {error}
          </p>
        )}

        <button
          type="button"
          disabled={loading}
          onClick={handleGoogleSignIn}
          className="w-full flex items-center justify-center gap-3 border-2 border-gray-200 rounded-xl py-3.5 font-semibold text-gray-800 hover:bg-gray-50 hover:border-teal-300 disabled:opacity-60 transition-colors"
        >
          <img
            src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg"
            alt=""
            className="w-5 h-5"
            loading="lazy"
          />
          {loading ? t('login.loading') : t('login.button')}
        </button>

        <p className="text-xs text-gray-400 text-center mt-4 leading-relaxed">{t('login.noAccount')}</p>
      </div>
    </div>
  );
};
