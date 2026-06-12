/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { X, Phone } from 'lucide-react';

const LINES = [
  { name: 'National Health Helpline', number: '16263' },
  { name: 'Emergency', number: '999' },
  { name: 'Ambulance', number: '199' },
];

type Props = { open: boolean; onClose: () => void };

export const EmergencyHelplineModal: React.FC<Props> = ({ open, onClose }) => {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[80] bg-black/50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-sm w-full p-6 relative">
        <button type="button" onClick={onClose} className="absolute top-4 right-4 text-gray-400"><X className="w-5 h-5" /></button>
        <h2 className="text-lg font-bold text-red-600 mb-4 flex items-center gap-2"><Phone className="w-5 h-5" /> Emergency Helplines</h2>
        <ul className="space-y-3">
          {LINES.map((l) => (
            <li key={l.number} className="border rounded-xl p-3">
              <p className="font-semibold text-sm">{l.name}</p>
              <a href={`tel:${l.number}`} className="text-xl font-black text-[#003d9b]">{l.number}</a>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};
