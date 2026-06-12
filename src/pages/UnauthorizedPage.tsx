/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { t } from '../i18n/en';
import { useApp } from '../context/AppContext';

function dashboardPath(role: string): string {
  if (role === 'doctor') return '/doctor';
  if (role === 'admin') return '/admin';
  return '/patient/dashboard';
}

export const UnauthorizedPage: React.FC = () => {
  const { userRole, isAuthenticated } = useApp();

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
      <div className="bg-white rounded-2xl shadow-xl p-8 max-w-md text-center">
        <ShieldAlert className="w-14 h-14 text-amber-500 mx-auto mb-4" />
        <h1 className="text-2xl font-bold text-gray-900 mb-2">{t('unauthorized.title')}</h1>
        <p className="text-gray-500 mb-6">{t('unauthorized.message')}</p>
        <Link
          to={isAuthenticated ? dashboardPath(userRole) : '/login'}
          className="inline-flex px-6 py-3 bg-teal-600 text-white font-semibold rounded-lg hover:bg-teal-700"
        >
          {t('common.goToDashboard')}
        </Link>
      </div>
    </div>
  );
};
