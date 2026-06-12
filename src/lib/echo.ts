/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import Echo from 'laravel-echo';
import Pusher from 'pusher-js';
import { tokenStorage } from './api';

declare global {
  interface Window {
    Pusher: typeof Pusher;
    Echo?: Echo<'reverb'>;
  }
}

window.Pusher = Pusher;

const key = import.meta.env.VITE_REVERB_APP_KEY as string | undefined;
const host = (import.meta.env.VITE_REVERB_HOST as string | undefined) ?? 'localhost';
const port = Number(import.meta.env.VITE_REVERB_PORT ?? 8080);
const scheme = (import.meta.env.VITE_REVERB_SCHEME as string | undefined) ?? 'http';
const apiBase = import.meta.env.VITE_API_URL ?? 'http://127.0.0.1:8000/api/v1';
const apiOrigin = apiBase.replace(/\/api\/v1\/?$/, '');

let echoInstance: Echo<'reverb'> | null = null;

export function getEcho(): Echo<'reverb'> | null {
  if (!key) return null;

  if (!echoInstance) {
    echoInstance = new Echo({
      broadcaster: 'reverb',
      key,
      wsHost: host,
      wsPort: port,
      wssPort: port,
      forceTLS: scheme === 'https',
      enabledTransports: ['ws', 'wss'],
      authEndpoint: `${apiOrigin}/broadcasting/auth`,
      auth: {
        headers: {
          Authorization: `Bearer ${tokenStorage.get() ?? ''}`,
          Accept: 'application/json',
        },
      },
    });
  }

  return echoInstance;
}

export function disconnectEcho(): void {
  if (echoInstance) {
    echoInstance.disconnect();
    echoInstance = null;
  }
}

export function refreshEchoAuth(): void {
  disconnectEcho();
  getEcho();
}
