/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { User, Stethoscope, Settings, Lock } from 'lucide-react';
import * as authService from '../services/authService';
import type { UserRole } from '../services/authService';
import { ApiError } from '../lib/api';
import { t } from '../i18n/en';

const ADMIN_SECRET = import.meta.env.VITE_ADMIN_SECRET_CODE ?? '';

type Props = {
  googleAvatar?: string | null;
  googleName?: string | null;
  onComplete: (role: UserRole, auth: authService.AuthUser) => void;
};

type RoleOption = 'patient' | 'doctor' | 'admin';

export const RoleSelectionPage: React.FC<Props> = ({ googleAvatar, googleName, onComplete }) => {
  const [loading, setLoading] = useState<RoleOption | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [adminMode, setAdminMode] = useState(false);
  const [adminCode, setAdminCode] = useState('');

  const handleSelect = async (role: RoleOption) => {
    if (role === 'admin' && !adminMode) {
      setAdminMode(true);
      return;
    }

    if (role === 'admin') {
      if (!adminCode.trim()) {
        setError(t('role.adminSecretPlaceholder'));
        return;
      }
      if (ADMIN_SECRET && adminCode !== ADMIN_SECRET) {
        setError(t('role.invalidAdminCode'));
        return;
      }
    }

    setLoading(role);
    setError(null);

    try {
      const data = await authService.setRole(role, role === 'admin' ? adminCode : undefined);
      onComplete(role, data);
    } catch (err) {
      console.log('[RoleSelection] setRole failed:', err);
      const msg =
        err instanceof ApiError
          ? err.message
          : err instanceof Error
            ? err.message
            : t('common.error');
      setError(msg);
    } finally {
      setLoading(null);
    }
  };

  const cards: { role: RoleOption; icon: React.ReactNode; label: string; desc: string }[] = [
    { role: 'patient', icon: <User className="w-10 h-10 text-teal-700" />, label: t('role.patient'), desc: t('role.patientDesc') },
    { role: 'doctor', icon: <Stethoscope className="w-10 h-10 text-emerald-600" />, label: t('role.doctor'), desc: t('role.doctorDesc') },
    { role: 'admin', icon: <Settings className="w-10 h-10 text-amber-600" />, label: t('role.admin'), desc: t('role.adminDesc') },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-teal-50 to-white flex items-center justify-center p-4">
      <div className="w-full max-w-2xl">
        <div className="text-center mb-8">
          {googleAvatar ? (
            <img src={googleAvatar} alt="" className="w-16 h-16 rounded-full mx-auto mb-3 border-2 border-teal-600" loading="lazy" />
          ) : null}
          <h1 className="text-2xl font-bold text-teal-800">
            {t('role.title')}{googleName ? `, ${googleName}` : ''}
          </h1>
          <p className="text-gray-500 mt-2">{t('role.subtitle')}</p>
        </div>

        {error && (
          <p className="text-sm text-red-600 mb-4 text-center bg-red-50 rounded-lg px-4 py-2" role="alert">{error}</p>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
          {cards.map(({ role, icon, label, desc }) => (
            <button
              key={role}
              type="button"
              disabled={loading !== null}
              onClick={() => handleSelect(role)}
              className="flex flex-col items-center gap-3 p-6 bg-white rounded-2xl border-2 border-gray-100 hover:border-teal-600 hover:shadow-lg transition-all disabled:opacity-60"
            >
              {icon}
              <span className="font-bold text-lg text-gray-800">{label}</span>
              <span className="text-xs text-gray-400 text-center leading-relaxed">{desc}</span>
              {loading === role && <span className="text-xs text-teal-700 font-semibold">{t('role.selecting')}</span>}
            </button>
          ))}
        </div>

        {adminMode && (
          <div className="bg-white rounded-xl border border-amber-200 p-4 max-w-sm mx-auto">
            <div className="flex items-center gap-2 mb-3 text-amber-700">
              <Lock className="w-4 h-4" />
              <span className="text-sm font-semibold">{t('role.adminSecret')}</span>
            </div>
            <input
              type="password"
              value={adminCode}
              onChange={(e) => setAdminCode(e.target.value)}
              placeholder={t('role.adminSecretPlaceholder')}
              aria-label={t('role.adminSecret')}
              className="w-full border rounded-lg px-3 py-2 text-sm mb-3"
            />
            <button
              type="button"
              disabled={loading !== null}
              onClick={() => handleSelect('admin')}
              className="w-full py-2 bg-amber-600 text-white rounded-lg font-semibold text-sm disabled:opacity-60"
            >
              {loading === 'admin' ? t('role.verifying') : t('role.adminContinue')}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
