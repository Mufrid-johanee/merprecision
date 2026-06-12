/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { apiRequest } from '../lib/api';

export type CartItem = {
  id: number;
  medicine_brand_id: number;
  brand_name?: string;
  generic_name?: string;
  strength?: string;
  form?: string;
  quantity: number;
  price_at_addition: number;
  line_total: number;
};

export type Cart = {
  id: number;
  items: CartItem[];
  item_count: number;
  subtotal: number;
};

export async function fetchCart(): Promise<Cart> {
  const res = await apiRequest<Cart>('/cart');
  return res.data;
}

export async function addToCart(medicineBrandId: number, quantity = 1): Promise<Cart> {
  const res = await apiRequest<Cart>('/cart/items', {
    method: 'POST',
    body: JSON.stringify({ medicine_brand_id: medicineBrandId, quantity }),
  });
  return res.data;
}

export async function updateCartItem(itemId: number, quantity: number): Promise<Cart> {
  const res = await apiRequest<Cart>(`/cart/items/${itemId}`, {
    method: 'PATCH',
    body: JSON.stringify({ quantity }),
  });
  return res.data;
}

export async function removeCartItem(itemId: number): Promise<Cart> {
  const res = await apiRequest<Cart>(`/cart/items/${itemId}`, { method: 'DELETE' });
  return res.data;
}

export async function clearCart(): Promise<Cart> {
  const res = await apiRequest<Cart>('/cart', { method: 'DELETE' });
  return res.data;
}
