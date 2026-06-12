/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { t } from '../i18n/en';
import { Activity, LogOut } from 'lucide-react';
import { NotificationBell } from './NotificationBell';

export const Header: React.FC = () => {
  const { userRole, isAuthenticated, signOut } = useApp();
  const navigate = useNavigate();
  const location = useLocation();
  const [signingOut, setSigningOut] = useState(false);

  const navClass = (path: string) =>
    `text-sm font-semibold ${
      location.pathname.startsWith(path) ? 'text-teal-700 border-b-2 border-teal-600 pb-1' : 'text-gray-500'
    }`;

  const handleSignOut = async () => {
    if (signingOut) return;
    setSigningOut(true);
    try {
      await signOut();
    } finally {
      setSigningOut(false);
    }
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-sm border-b border-gray-100 shadow-sm">
      <nav className="flex justify-between items-center w-full px-4 md:px-12 h-16 max-w-7xl mx-auto">
        <div className="flex items-center gap-6 md:gap-10">
          <Link to="/" className="text-xl md:text-2xl font-extrabold text-teal-700 flex items-center gap-2">
            <span className="p-1.5 bg-teal-100 rounded-lg">
              <Activity className="w-5 h-5 stroke-[2.5]" />
            </span>
            <span>{t('app.name')}</span>
          </Link>
          <div className="hidden md:flex items-center gap-6">
            <Link to="/patient/search" className={navClass('/patient/search')}>
              {t('nav.findDoctors')}
            </Link>
            <Link to="/patient/medicines" className={navClass('/patient/medicines')}>
              {t('nav.medicines')}
            </Link>
            {isAuthenticated && userRole === 'patient' && (
              <>
                <Link to="/patient/orders" className={navClass('/patient/orders')}>
                  {t('nav.orders')}
                </Link>
                <Link to="/patient/dashboard" className={navClass('/patient/dashboard')}>
                  {t('nav.patientPortal')}
                </Link>
              </>
            )}
            {isAuthenticated && userRole === 'doctor' && (
              <Link to="/doctor" className={navClass('/doctor')}>
                {t('nav.doctorPortal')}
              </Link>
            )}
            {isAuthenticated && userRole === 'admin' && (
              <Link to="/admin" className={navClass('/admin')}>
                {t('nav.adminPanel')}
              </Link>
            )}
          </div>
        </div>
        <div className="flex items-center gap-2 md:gap-3">
          {isAuthenticated ? (
            <>
              <NotificationBell />
              <button
                type="button"
                onClick={() => {
                  if (userRole === 'doctor') navigate('/doctor');
                  else if (userRole === 'admin') navigate('/admin');
                  else navigate('/patient/dashboard');
                }}
                className="hidden sm:block text-sm font-semibold text-teal-700"
              >
                {t('nav.myPortal')}
              </button>
              <button
                type="button"
                onClick={handleSignOut}
                disabled={signingOut}
                className="flex items-center gap-1.5 px-3 py-2 text-sm font-semibold text-gray-700 border border-gray-200 rounded-lg hover:bg-gray-50 disabled:opacity-60"
              >
                <LogOut className="w-4 h-4" />
                {signingOut ? t('nav.signingOut') : t('nav.signOut')}
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => navigate('/login')}
              className="px-4 py-2 text-sm font-semibold text-white bg-teal-600 rounded-lg hover:bg-teal-700"
            >
              {t('nav.signIn')}
            </button>
          )}
        </div>
      </nav>
    </header>
  );
};
