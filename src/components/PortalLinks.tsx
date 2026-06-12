/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Copy, Check, User, Stethoscope, Shield } from 'lucide-react';
import { PORTAL_URLS } from '../lib/portalRoutes';

type LinkItem = {
  label: string;
  description: string;
  url: string;
  icon: React.ReactNode;
  color: string;
};

export const PortalLinks: React.FC = () => {
  const [copied, setCopied] = useState<string | null>(null);

  const links: LinkItem[] = [
    {
      label: 'Patient Portal',
      description: 'Book doctors, medicines, orders',
      url: PORTAL_URLS.patient(),
      icon: <User className="w-5 h-5" />,
      color: 'from-[#003d9b] to-[#0d56d0]',
    },
    {
      label: 'Doctor Portal',
      description: 'Consultations, queue, prescriptions',
      url: PORTAL_URLS.doctor(),
      icon: <Stethoscope className="w-5 h-5" />,
      color: 'from-[#0a2540] to-[#003d9b]',
    },
    {
      label: 'Admin Panel',
      description: 'Approve doctors, medicines, orders',
      url: PORTAL_URLS.admin(),
      icon: <Shield className="w-5 h-5" />,
      color: 'from-gray-800 to-gray-950',
    },
  ];

  const copyLink = async (url: string, label: string) => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(label);
      setTimeout(() => setCopied(null), 2000);
    } catch {
      window.prompt('Copy this link:', url);
    }
  };

  return (
    <section className="max-w-7xl mx-auto px-6 md:px-12 py-12">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-black text-gray-900 font-display">Portal Access Links</h2>
        <p className="text-sm text-gray-500 mt-2">Share or bookmark these direct links for each role</p>
      </div>
      <div className="grid md:grid-cols-3 gap-6">
        {links.map((item) => (
          <div key={item.label} className="bg-white border border-gray-200 rounded-2xl overflow-hidden shadow-sm">
            <div className={`bg-gradient-to-r ${item.color} text-white p-4 flex items-center gap-3`}>
              {item.icon}
              <div>
                <p className="font-bold text-sm">{item.label}</p>
                <p className="text-[10px] text-white/70">{item.description}</p>
              </div>
            </div>
            <div className="p-4 space-y-3">
              <code className="block text-[11px] bg-gray-50 border rounded-lg p-2.5 text-gray-700 break-all font-mono">
                {item.url}
              </code>
              <div className="flex gap-2">
                <a
                  href={item.url}
                  className="flex-1 text-center py-2 text-xs font-bold bg-[#003d9b] text-white rounded-lg hover:bg-[#0052cc]"
                >
                  Open
                </a>
                <button
                  type="button"
                  onClick={() => copyLink(item.url, item.label)}
                  className="px-3 py-2 text-xs font-bold border border-gray-200 rounded-lg hover:bg-gray-50 flex items-center gap-1"
                >
                  {copied === item.label ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                  {copied === item.label ? 'Copied' : 'Copy'}
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};
