/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import * as orderService from '../../services/orderService';
import type { Order } from '../../services/orderService';

const STATUS_STYLE: Record<string, string> = {
  pending: 'bg-amber-100 text-amber-800',
  pending_doctor_approval: 'bg-orange-100 text-orange-800',
  approved: 'bg-emerald-100 text-emerald-800',
  rejected: 'bg-red-100 text-red-800',
  cancelled: 'bg-gray-100 text-gray-600',
};

type Props = {
  onToast: (msg: string, type?: 'success' | 'info' | 'error') => void;
};

export const OrderHistory: React.FC<Props> = ({ onToast }) => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');

  const load = async () => {
    setLoading(true);
    try {
      setOrders(await orderService.fetchOrders(filter || undefined));
    } catch (e) {
      onToast(e instanceof Error ? e.message : 'Failed to load orders', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [filter]);

  return (
    <div className="bg-white rounded-2xl border p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <h3 className="font-bold text-[#003d9b]">Order History</h3>
        <select className="border rounded-lg px-3 py-1.5 text-sm" value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="">All statuses</option>
          <option value="pending">Pending</option>
          <option value="pending_doctor_approval">Doctor Review</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
        </select>
      </div>

      {loading ? (
        <p className="text-sm text-gray-500">Loading orders...</p>
      ) : orders.length === 0 ? (
        <p className="text-sm text-gray-500">No orders yet.</p>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div key={order.id} className="border rounded-xl p-4">
              <div className="flex flex-wrap justify-between gap-2 mb-2">
                <div>
                  <p className="font-semibold text-sm">Order #{order.id}</p>
                  <p className="text-xs text-gray-500">{order.created_at ? new Date(order.created_at).toLocaleString() : ''}</p>
                </div>
                <span className={`text-xs font-bold px-2 py-1 rounded-full capitalize ${STATUS_STYLE[order.status] ?? 'bg-gray-100'}`}>
                  {order.status.replace(/_/g, ' ')}
                </span>
              </div>
              <ul className="text-xs text-gray-600 space-y-1 mb-2">
                {order.items.map((item) => (
                  <li key={item.id}>
                    {item.medicine_name} × {item.quantity} — BDT {item.line_total_bdt.toFixed(2)}
                  </li>
                ))}
              </ul>
              <div className="flex justify-between text-sm font-semibold">
                <span>
                  {order.discount_percent > 0 && (
                    <span className="text-emerald-600 text-xs mr-2">{order.discount_percent}% discount</span>
                  )}
                </span>
                <span className="text-[#003d9b]">Total: BDT {order.total_amount.toFixed(2)}</span>
              </div>
              {order.rejection_reason && (
                <p className="text-xs text-red-600 mt-2">Rejected: {order.rejection_reason}</p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
