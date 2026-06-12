/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { apiRequest, tokenStorage } from '../lib/api';
import { firebaseSignOut } from '../lib/firebase';

const ROLE_KEY = 'medprecision_role';
const USER_KEY = 'medprecision_user';

export type UserRole = 'patient' | 'doctor' | 'admin' | 'pending';

export type AuthUser = {
  user: {
    id: number;
    email?: string;
    name?: string;
    role: UserRole;
    google_avatar?: string | null;
    google_name?: string | null;
  };
  token: string;
  role?: UserRole;
  is_new_user?: boolean;
  needs_role_selection?: boolean;
  profile_complete?: boolean;
  needs_profile?: boolean;
  doctor_status?: string | null;
};

export const userStorage = {
  get: (): AuthUser['user'] | null => {
    const raw = sessionStorage.getItem(USER_KEY);
    if (!raw) return null;
    try {
      return JSON.parse(raw) as AuthUser['user'];
    } catch {
      return null;
    }
  },
  set: (user: AuthUser['user']) => sessionStorage.setItem(USER_KEY, JSON.stringify(user)),
  clear: () => sessionStorage.removeItem(USER_KEY),
};

export const roleStorage = {
  get: (): UserRole | null => sessionStorage.getItem(ROLE_KEY) as UserRole | null,
  set: (role: UserRole) => sessionStorage.setItem(ROLE_KEY, role),
  clear: () => sessionStorage.removeItem(ROLE_KEY),
};

function persistAuth(data: AuthUser) {
  if (data.token) {
    tokenStorage.set(data.token);
  }
  if (data.user.role && data.user.role !== 'pending') {
    roleStorage.set(data.user.role as 'patient' | 'doctor' | 'admin');
  } else {
    roleStorage.clear();
  }
  userStorage.set(data.user);
}

function authResponse(data: AuthUser): AuthUser {
  persistAuth(data);
  return data;
}

export async function loginWithFirebase(idToken: string): Promise<AuthUser> {
  const res = await apiRequest<AuthUser>('/auth/firebase', {
    method: 'POST',
    body: JSON.stringify({ id_token: idToken }),
  });
  console.log('[AUTH] Laravel response:', {
    role: res.data.user?.role ?? res.data.role,
    is_new_user: res.data.is_new_user,
  });
  return authResponse(res.data);
}

export async function fetchSession(): Promise<AuthUser> {
  const res = await apiRequest<Omit<AuthUser, 'token'> & { token?: string | null }>('/auth/me');
  const token = tokenStorage.get() ?? '';
  const data = { ...res.data, token, user: res.data.user } as AuthUser;
  return authResponse(data);
}

export async function setRole(
  role: 'patient' | 'doctor' | 'admin',
  adminSecretCode?: string
): Promise<AuthUser> {
  const res = await apiRequest<Omit<AuthUser, 'token'> & { token?: string }>('/auth/set-role', {
    method: 'POST',
    body: JSON.stringify({
      role,
      admin_secret_code: adminSecretCode ?? undefined,
    }),
  });
  const token = res.data.token ?? tokenStorage.get() ?? '';
  return authResponse({ ...res.data, token, user: { ...res.data.user, role } } as AuthUser);
}

export async function logout(): Promise<void> {
  try {
    await apiRequest('/auth/logout', { method: 'POST' });
  } finally {
    await firebaseSignOut().catch(() => {});
    tokenStorage.clear();
    roleStorage.clear();
    userStorage.clear();
  }
}
