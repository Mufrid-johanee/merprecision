/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { PlatformFeedback } from './PlatformFeedback';

export const Footer: React.FC = () => {
  return (
    <>
      <PlatformFeedback />
      <footer className="w-full bg-[#d6e3ff]/30 text-gray-700 py-10 px-6 md:px-12 border-t border-gray-200 mt-auto">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
        <div className="flex flex-col items-center md:items-start gap-2">
          <div className="flex items-center gap-2">
            <span className="text-lg font-bold text-[#003d9b] font-display">MedPrecision</span>
          </div>
          <p className="text-xs text-gray-500 text-center md:text-left">
            © {new Date().getFullYear()} MedPrecision Telemedicine. Secure encrypted consultation pathways.
          </p>
        </div>

        <div className="flex flex-wrap justify-center gap-6 text-xs font-semibold text-gray-500">
          <button 
            onClick={() => window.open('#', '_blank')}
            className="hover:text-[#003d9b] transition-colors focus:outline-none"
          >
            Privacy Policy
          </button>
          <button 
            onClick={() => window.open('#', '_blank')}
            className="hover:text-[#003d9b] transition-colors focus:outline-none"
          >
            Terms of Service
          </button>
          <button 
            onClick={() => {
              alert('Medical Disclaimer: MedPrecision provides telemedicine consultation services. For physical emergencies, dial 999 (Bangladesh) or visit the nearest hospital immediately.');
            }}
            className="hover:text-[#003d9b] transition-colors focus:outline-none"
          >
            Medical Disclaimer
          </button>
          <button 
            onClick={() => alert('Contact Support: support@medprecision-telehealth.com')}
            className="hover:text-[#003d9b] transition-colors focus:outline-none"
          >
            Contact Support
          </button>
        </div>
      </div>
    </footer>
    </>
  );
};
