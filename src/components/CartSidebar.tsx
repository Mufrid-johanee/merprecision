/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { Minus, Plus, ShoppingCart, Trash2, X, CreditCard, Loader2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import * as cartService from '../services/cartService';
import * as orderService from '../services/orderService';
import * as paymentService from '../services/paymentService';
import * as patientProfileService from '../services/patientProfileService';

export const CartSidebar: React.FC = () => {
  const { cartOpen, setCartOpen, cart, refreshCart, addToast, isAuthenticated, userRole, openAuth } = useApp();
  const [loading, setLoading] = useState(false);
  const [discountPercent, setDiscountPercent] = useState(0);
  const [patientId, setPatientId] = useState('');
  const [prescriptionId, setPrescriptionId] = useState('');
  const [prescriptions, setPrescriptions] = useState<{ id: number; doctor_name?: string; date?: string }[]>([]);
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [pendingOrderId, setPendingOrderId] = useState<number | null>(null);
  const [pendingOrderTotal, setPendingOrderTotal] = useState(0);
  const [paymentLoading, setPaymentLoading] = useState(false);

  useEffect(() => {
    if (cartOpen && userRole === 'patient' && isAuthenticated) {
      patientProfileService.fetchPatientPrescriptions().then(setPrescriptions).catch(() => setPrescriptions([]));
    }
  }, [cartOpen, userRole, isAuthenticated]);

  if (!cartOpen) return null;

  const discountAmount = cart ? (cart.subtotal * discountPercent) / 100 : 0;
  const total = cart ? cart.subtotal - discountAmount : 0;

  const updateQty = async (itemId: number, qty: number) => {
    try {
      await cartService.updateCartItem(itemId, qty);
      await refreshCart();
    } catch (e) {
      addToast(e instanceof Error ? e.message : 'Update failed', 'error');
    }
  };

  const removeItem = async (itemId: number) => {
    try {
      await cartService.removeCartItem(itemId);
      await refreshCart();
    } catch (e) {
      addToast(e instanceof Error ? e.message : 'Remove failed', 'error');
    }
  };

  const placeOrder = async () => {
    if (!isAuthenticated) {
      openAuth();
      return;
    }
    if (!cart?.items.length) {
      addToast('Cart is empty.', 'info');
      return;
    }
    setLoading(true);
    try {
      const order = await orderService.placeOrder({
        patient_id: userRole === 'doctor' && patientId ? Number(patientId) : undefined,
        prescription_id: userRole === 'patient' && prescriptionId ? Number(prescriptionId) : undefined,
        discount_percent: userRole === 'doctor' ? discountPercent : 0,
        discount_reason: userRole === 'doctor' && discountPercent > 0 ? 'Doctor prescription discount' : undefined,
      });
      let finalOrder = order;
      if (userRole === 'patient' && prescriptionId && order.status === 'pending') {
        try {
          finalOrder = await orderService.applyPrescriptionToOrder(order.id, Number(prescriptionId), 10);
        } catch {
          /* prescription mismatch handled by API message */
        }
      }

      if (userRole === 'patient') {
        setPendingOrderId(finalOrder.id);
        setPendingOrderTotal(finalOrder.total_amount);
        setPaymentModalOpen(true);
        await refreshCart();
        return;
      }

      await refreshCart();
      addToast('Order submitted for your confirmation.', 'success');
      setCartOpen(false);
    } catch (e) {
      addToast(e instanceof Error ? e.message : 'Order failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleProceedToPayment = async () => {
    if (!pendingOrderId) return;
    setPaymentLoading(true);
    try {
      const { gateway_url } = await paymentService.initiateOrderPayment(String(pendingOrderId));
      window.location.href = gateway_url;
    } catch (e) {
      addToast(e instanceof Error ? e.message : 'Payment initiation failed', 'error');
      setPaymentLoading(false);
    }
  };

  const handleCancelPayment = () => {
    setPaymentModalOpen(false);
    setPendingOrderId(null);
    addToast('Order created. Complete payment from order history to confirm.', 'info');
    setCartOpen(false);
  };

  return (
    <div className="fixed inset-0 z-[90] flex justify-end">
      <button type="button" className="flex-1 bg-black/40" onClick={() => setCartOpen(false)} aria-label="Close cart" />
      <aside className="w-full max-w-md bg-white h-full shadow-2xl flex flex-col">
        <div className="flex items-center justify-between p-4 border-b">
          <h2 className="font-bold text-[#003d9b] flex items-center gap-2">
            <ShoppingCart className="w-5 h-5" /> Medicine Cart
          </h2>
          <button type="button" onClick={() => setCartOpen(false)} className="text-gray-400 hover:text-gray-600">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {!cart?.items.length ? (
            <p className="text-sm text-gray-500 text-center py-12">Your cart is empty.</p>
          ) : (
            cart.items.map((item) => (
              <div key={item.id} className="border rounded-xl p-3">
                <div className="flex justify-between gap-2">
                  <div>
                    <p className="font-semibold text-sm">{item.brand_name}</p>
                    <p className="text-xs text-gray-500">{item.generic_name} · {item.strength}</p>
                    <p className="text-xs text-[#003d9b] mt-1">BDT {item.price_at_addition.toFixed(2)} each</p>
                  </div>
                  <button type="button" onClick={() => removeItem(item.id)} className="text-red-500">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                <div className="flex items-center justify-between mt-2">
                  <div className="flex items-center gap-2">
                    <button type="button" onClick={() => updateQty(item.id, item.quantity - 1)} className="p-1 border rounded">
                      <Minus className="w-3 h-3" />
                    </button>
                    <span className="text-sm font-semibold w-6 text-center">{item.quantity}</span>
                    <button type="button" onClick={() => updateQty(item.id, item.quantity + 1)} className="p-1 border rounded">
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>
                  <span className="font-bold text-sm">BDT {item.line_total.toFixed(2)}</span>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="border-t p-4 space-y-3">
          <div className="flex justify-between text-sm">
            <span>Subtotal</span>
            <span className="font-semibold">BDT {(cart?.subtotal ?? 0).toFixed(2)}</span>
          </div>
          {userRole === 'doctor' && cart && cart.items.length > 0 && (
            <div>
              <label className="text-xs font-semibold text-gray-600">Patient ID (required)</label>
              <input
                type="number"
                className="w-full border rounded-lg px-2 py-1.5 text-sm mt-1"
                placeholder="Patient ID"
                value={patientId}
                onChange={(e) => setPatientId(e.target.value)}
              />
            </div>
          )}
          {userRole === 'patient' && prescriptions.length > 0 && (
            <div>
              <label className="text-xs font-semibold text-gray-600">Apply prescription (optional)</label>
              <select className="w-full border rounded-lg px-2 py-1.5 text-sm mt-1" value={prescriptionId} onChange={(e) => setPrescriptionId(e.target.value)}>
                <option value="">None</option>
                {prescriptions.map((rx) => (
                  <option key={rx.id} value={rx.id}>
                    #{rx.id} — Dr. {rx.doctor_name} ({rx.date})
                  </option>
                ))}
              </select>
            </div>
          )}
          {userRole === 'doctor' && cart && cart.items.length > 0 && (
            <div>
              <label className="text-xs font-semibold text-gray-600">Prescription discount (%)</label>
              <input
                type="range"
                min={0}
                max={50}
                value={discountPercent}
                onChange={(e) => setDiscountPercent(Number(e.target.value))}
                className="w-full"
              />
              <p className="text-xs text-gray-500">{discountPercent}% off · saves BDT {discountAmount.toFixed(2)}</p>
            </div>
          )}
          <div className="flex justify-between font-bold text-[#003d9b]">
            <span>Total</span>
            <span>BDT {total.toFixed(2)}</span>
          </div>
          <button
            type="button"
            disabled={loading || !cart?.items.length}
            onClick={placeOrder}
            className="w-full py-3 bg-[#003d9b] text-white rounded-xl font-semibold disabled:opacity-50"
          >
            {loading ? 'Placing order...' : 'Place Order'}
          </button>
        </div>
      </aside>

      {paymentModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <button type="button" className="absolute inset-0 bg-black/50" onClick={handleCancelPayment} aria-label="Close payment dialog" />
          <div className="relative bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 border border-gray-100">
            <button
              type="button"
              onClick={handleCancelPayment}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
              aria-label="Close"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-3 mb-4">
              <span className="p-2 bg-[#003d9b]/10 text-[#003d9b] rounded-xl">
                <CreditCard className="w-5 h-5" />
              </span>
              <h3 className="font-bold text-lg text-gray-900">Complete Payment</h3>
            </div>
            <p className="text-sm text-gray-600 leading-relaxed mb-6">
              Total: <strong>BDT {pendingOrderTotal.toFixed(2)} BDT</strong> — You will be redirected to SSLCommerz to complete payment via bKash, Nagad, or Card.
            </p>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={handleCancelPayment}
                disabled={paymentLoading}
                className="flex-1 py-3 border border-gray-200 rounded-xl text-sm font-bold text-gray-600 hover:bg-gray-50 disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleProceedToPayment}
                disabled={paymentLoading}
                className="flex-1 py-3 bg-[#003d9b] text-white rounded-xl text-sm font-bold hover:bg-[#0052cc] disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {paymentLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
                {paymentLoading ? 'Redirecting...' : 'Proceed to Payment'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export const FloatingCartButton: React.FC = () => {
  const { cart, setCartOpen } = useApp();
  const count = cart?.item_count ?? 0;

  return (
    <button
      type="button"
      onClick={() => setCartOpen(true)}
      className="fixed bottom-6 right-6 z-40 p-4 bg-[#003d9b] text-white rounded-full shadow-2xl hover:scale-105 transition-transform"
      aria-label="Open cart"
    >
      <ShoppingCart className="w-6 h-6" />
      {count > 0 && (
        <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-bold w-6 h-6 rounded-full flex items-center justify-center">
          {count > 99 ? '99+' : count}
        </span>
      )}
    </button>
  );
};
