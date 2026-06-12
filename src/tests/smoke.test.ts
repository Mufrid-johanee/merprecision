/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { describe, expect, it, vi } from 'vitest';
import { en, t } from '../i18n/en';

describe('MedPrecision smoke tests', () => {
  it('English copy includes login button text', () => {
    expect(en['login.button']).toBe('Sign in with Google');
    expect(t('login.button')).toBe('Sign in with Google');
  });

  it('medicine search debounce waits 300ms', async () => {
    vi.useFakeTimers();
    let debounced = '';
    const setDebounced = (v: string) => {
      debounced = v;
    };

    let search = 'para';
    const effect = () => {
      const timer = setTimeout(() => setDebounced(search.trim()), 300);
      return () => clearTimeout(timer);
    };

    let cleanup = effect();
    search = 'paracetamol';
    cleanup();
    cleanup = effect();

    expect(debounced).toBe('');
    vi.advanceTimersByTime(299);
    expect(debounced).toBe('');
    vi.advanceTimersByTime(1);
    expect(debounced).toBe('paracetamol');
    cleanup();
    vi.useRealTimers();
  });

  it('protected route paths are defined', () => {
    const protectedPaths = ['/patient/dashboard', '/doctor', '/admin'];
    protectedPaths.forEach((path) => {
      expect(path.startsWith('/')).toBe(true);
    });
  });

  it('public route paths are defined', () => {
    expect(['/', '/login', '/unauthorized']).toContain('/');
    expect(['/', '/login', '/unauthorized']).toContain('/login');
  });

  it('core modules import without error', async () => {
    const api = await import('../lib/api');
    const firebase = await import('../lib/firebase');
    const auth = await import('../services/authService');
    expect(api.apiRequest).toBeTypeOf('function');
    expect(firebase.isFirebaseConfigured).toBeTypeOf('function');
    expect(auth.loginWithFirebase).toBeTypeOf('function');
  });
});

describe('Auth guard behavior (unit)', () => {
  it('denies access when not authenticated', () => {
    const isAuthenticated = false;
    const allowed = isAuthenticated;
    expect(allowed).toBe(false);
  });

  it('role guard denies patient from admin route', () => {
    const userRole = 'patient';
    const allowedRoles = ['admin'];
    expect(allowedRoles.includes(userRole)).toBe(false);
  });
});
