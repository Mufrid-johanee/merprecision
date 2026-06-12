/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Link } from 'react-router-dom';
import { XCircle } from 'lucide-react';
import { t } from '../i18n/en';

export const PaymentFailPage: React.FC = () => {

  return (
    <div className="min-h-screen flex items-center justify-center bg-red-50 p-4">
      <div className="bg-white rounded-2xl shadow-xl p-8 max-w-md text-center">
        <XCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
        <h1 className="text-2xl font-bold text-gray-800 mb-2">{t('payment.failTitle')}</h1>
        <div className="flex flex-col sm:flex-row gap-3 justify-center mt-6">
          <button
            type="button"
            onClick={() => window.history.back()}
            className="px-5 py-2.5 bg-teal-600 text-white font-semibold rounded-lg hover:bg-teal-700"
          >
            {t('common.tryAgain')}
          </button>
          <Link
            to="/patient/dashboard"
            className="px-5 py-2.5 border border-gray-200 text-gray-700 font-semibold rounded-lg hover:bg-gray-50"
          >
            {t('common.goToDashboard')}
          </Link>
        </div>
      </div>
    </div>
  );
};
