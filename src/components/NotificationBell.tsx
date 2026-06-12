/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useRef, useEffect, useState } from 'react';
import { Bell } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const NotificationBell: React.FC = () => {
  const { notifications, unreadNotificationCount, markNotificationsRead } = useApp();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  if (!notifications.length && unreadNotificationCount === 0) {
    return (
      <button type="button" className="relative p-2 text-gray-400" title="Notifications">
        <Bell className="w-5 h-5" />
      </button>
    );
  }

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => {
          setOpen((v) => !v);
          if (!open) markNotificationsRead();
        }}
        className="relative p-2 text-gray-600 hover:text-[#003d9b]"
        aria-label="Notifications"
      >
        <Bell className="w-5 h-5" />
        {unreadNotificationCount > 0 && (
          <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 bg-red-600 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
            {unreadNotificationCount > 9 ? '9+' : unreadNotificationCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-80 bg-white border border-gray-200 rounded-xl shadow-xl z-[60] overflow-hidden">
          <div className="px-4 py-3 border-b bg-gray-50">
            <p className="text-xs font-bold text-gray-800">Notifications</p>
          </div>
          <ul className="max-h-72 overflow-y-auto">
            {notifications.slice(0, 5).map((n) => (
              <li
                key={n.id}
                className={`px-4 py-3 border-b last:border-b-0 text-xs ${n.read ? 'bg-white' : 'bg-blue-50/40'}`}
              >
                <p className="font-bold text-gray-900">{n.title}</p>
                <p className="text-gray-600 mt-0.5">{n.message}</p>
                <p className="text-[10px] text-gray-400 mt-1">{n.time}</p>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};
