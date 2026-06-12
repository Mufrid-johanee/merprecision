/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { apiRequest } from '../lib/api';

export type CallRoomCredentials = {
  room_url: string;
  token: string;
};

export async function createRoom(appointmentId: string): Promise<CallRoomCredentials> {
  console.log('[CALL] Creating room...');
  const res = await apiRequest<CallRoomCredentials>('/calls/create-room', {
    method: 'POST',
    body: JSON.stringify({ appointment_id: Number(appointmentId) }),
  });
  console.log('[CALL] Room created:', res.data.room_url);
  return res.data;
}

export async function joinRoom(appointmentId: string): Promise<CallRoomCredentials> {
  console.log('[CALL] Joining room...');
  const res = await apiRequest<CallRoomCredentials>('/calls/join-room', {
    method: 'POST',
    body: JSON.stringify({ appointment_id: Number(appointmentId) }),
  });
  console.log('[CALL] Connected to call');
  return res.data;
}

export async function endRoom(appointmentId: string): Promise<void> {
  console.log('[CALL] Call ended');
  await apiRequest('/calls/end-room', {
    method: 'POST',
    body: JSON.stringify({ appointment_id: Number(appointmentId) }),
  });
}
