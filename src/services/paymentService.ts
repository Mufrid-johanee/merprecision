/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { apiRequest } from '../lib/api';

export async function initiateAppointmentPayment(
  appointmentId: string
): Promise<{ gateway_url: string }> {
  console.log('[PAYMENT] Initiating for appointment:', appointmentId);
  const res = await apiRequest<{ gateway_url: string }>('/payment/initiate-appointment', {
    method: 'POST',
    body: JSON.stringify({ appointment_id: Number(appointmentId) }),
  });
  console.log('[PAYMENT] SSLCommerz URL received:', res.data.gateway_url);
  console.log('[PAYMENT] Redirecting to payment...');
  return res.data;
}

export async function initiateOrderPayment(orderId: string): Promise<{ gateway_url: string }> {
  const res = await apiRequest<{ gateway_url: string }>('/payment/initiate-order', {
    method: 'POST',
    body: JSON.stringify({ order_id: Number(orderId) }),
  });
  return res.data;
}
