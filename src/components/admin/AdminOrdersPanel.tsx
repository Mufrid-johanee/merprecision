/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import * as orderService from '../../services/orderService';
import type { Order } from '../../services/orderService';

type Props = {
  onToast: (msg: string, type?: 'success' | 'info' | 'error') => void;
};

const STATUS_STYLE: Record<string, string> = {
  pending: 'bg-amber-100 text-amber-800',
  pending_doctor_approval: 'bg-orange-100 text-orange-800',
  approved: 'bg-emerald-100 text-emerald-800',
  rejected: 'bg-red-100 text-red-800',
};

export const AdminOrdersPanel: React.FC<Props> = ({ onToast }) => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [filter, setFilter] = useState('pending');
  const [loading, setLoading] = useState(true);
  const [rejectId, setRejectId] = useState<number | null>(null);
  const [rejectReason, setRejectReason] = useState('');

  const load = async () => {
    setLoading(true);
    try {
      setOrders(await orderService.adminFetchOrders(filter || undefined));
    } catch (e) {
      onToast(e instanceof Error ? e.message : 'Failed to load orders', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [filter]);

  const approve = async (id: number) => {
    try {
      await orderService.adminApproveOrder(id);
      onToast('Order approved.', 'success');
      load();
    } catch (e) {
      onToast(e instanceof Error ? e.message : 'Approve failed', 'error');
    }
  };

  const reject = async () => {
    if (!rejectId) return;
    try {
      await orderService.adminRejectOrder(rejectId, rejectReason);
      onToast('Order rejected.', 'info');
      setRejectId(null);
      setRejectReason('');
      load();
    } catch (e) {
      onToast(e instanceof Error ? e.message : 'Reject failed', 'error');
    }
  };

  return (
    <div>
      <div className="flex flex-wrap gap-2 mb-4">
        {['pending', 'pending_doctor_approval', 'approved', 'rejected', ''].map((s) => (
          <button
            key={s || 'all'}
            type="button"
            onClick={() => setFilter(s)}
            className={`px-3 py-1.5 rounded-lg text-sm font-semibold capitalize ${filter === s ? 'bg-[#003d9b] text-white' : 'bg-gray-100'}`}
          >
            {s ? s.replace(/_/g, ' ') : 'All'}
          </button>
        ))}
      </div>

      {loading ? (
        <p className="text-gray-500">Loading orders...</p>
      ) : orders.length === 0 ? (
        <p className="text-gray-500">No orders in this category.</p>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div key={order.id} className="border rounded-xl p-4 bg-white">
              <div className="flex flex-wrap justify-between gap-2 mb-3">
                <div>
                  <p className="font-bold">Order #{order.id}</p>
                  <p className="text-sm text-gray-600">Patient: {order.patient_name ?? `#${order.patient_id}`}</p>
                  {order.doctor_name && <p className="text-sm text-gray-600">Doctor: {order.doctor_name}</p>}
                  {order.prescription_id && <p className="text-xs text-gray-400">Prescription #{order.prescription_id}</p>}
                </div>
                <span className={`text-xs font-bold px-2 py-1 rounded-full capitalize h-fit ${STATUS_STYLE[order.status] ?? 'bg-gray-100'}`}>
                  {order.status.replace(/_/g, ' ')}
                </span>
              </div>
              <table className="w-full text-sm mb-3">
                <thead>
                  <tr className="text-left text-gray-500 border-b">
                    <th className="py-1">Medicine</th>
                    <th>Qty</th>
                    <th>Price</th>
                  </tr>
                </thead>
                <tbody>
                  {order.items.map((item) => (
                    <tr key={item.id} className="border-b border-gray-50">
                      <td className="py-1">{item.medicine_name}</td>
                      <td>{item.quantity}</td>
                      <td>BDT {item.line_total_bdt.toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div className="flex flex-wrap justify-between items-center gap-2 text-sm">
                <div>
                  <span>Subtotal: BDT {order.subtotal_amount.toFixed(2)}</span>
                  {order.discount_percent > 0 && (
                    <span className="ml-2 text-emerald-600">-{order.discount_percent}%</span>
                  )}
                  <span className="ml-2 font-bold text-[#003d9b]">Total: BDT {order.total_amount.toFixed(2)}</span>
                </div>
                {['pending', 'pending_doctor_approval'].includes(order.status) && (
                  <div className="flex gap-2">
                    <button type="button" onClick={() => approve(order.id)} className="px-3 py-1.5 bg-emerald-600 text-white rounded-lg text-sm font-semibold">
                      Approve
                    </button>
                    <button type="button" onClick={() => setRejectId(order.id)} className="px-3 py-1.5 bg-red-600 text-white rounded-lg text-sm font-semibold">
                      Reject
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {rejectId && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl p-6 max-w-md w-full">
            <h3 className="font-bold mb-2">Reject Order #{rejectId}</h3>
            <textarea
              className="w-full border rounded-lg p-2 text-sm mb-4"
              rows={3}
              placeholder="Rejection reason..."
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
            />
            <div className="flex gap-2 justify-end">
              <button type="button" onClick={() => setRejectId(null)} className="px-4 py-2 border rounded-lg">Cancel</button>
              <button type="button" onClick={reject} className="px-4 py-2 bg-red-600 text-white rounded-lg">Reject</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
