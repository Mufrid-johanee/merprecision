/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Clock } from 'lucide-react';

export const DoctorPendingScreen: React.FC = () => (
  <div className="min-h-screen bg-[#f9f9ff] pt-24 pb-16 flex items-center justify-center px-6">
    <div className="max-w-md bg-white rounded-2xl border shadow-lg p-8 text-center">
      <Clock className="w-12 h-12 text-amber-500 mx-auto mb-4" />
      <h1 className="text-xl font-bold text-[#003d9b] mb-2">Profile Under Review</h1>
      <p className="text-sm text-gray-600">
        Your doctor registration has been submitted. An administrator must approve your BMDC credentials before you can access the dashboard and go online.
      </p>
    </div>
  </div>
);
