/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { Suspense, lazy, useEffect } from 'react';
import { Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { AppProvider, useApp } from './context/AppContext';
import { t } from './i18n/en';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { AuthGuard } from './components/guards/AuthGuard';
import { RoleGuard } from './components/guards/RoleGuard';
import { LiveCallModal } from './components/LiveCallModal';
import { CartSidebar, FloatingCartButton } from './components/CartSidebar';
import { LoginPage } from './pages/LoginPage';
import { UnauthorizedPage } from './pages/UnauthorizedPage';
import { RoleSelectionPage } from './components/RoleSelectionPage';
import { PatientProfileWizard } from './components/profile/PatientProfileWizard';
import { DoctorProfileWizard } from './components/profile/DoctorProfileWizard';
import { DoctorPendingScreen } from './components/profile/DoctorPendingScreen';
import { PageLoader } from './components/PageLoader';
import { Check, Info, AlertTriangle } from 'lucide-react';

const LandingPage = lazy(() => import('./components/LandingPage').then((m) => ({ default: m.LandingPage })));
const FindDoctors = lazy(() => import('./components/FindDoctors').then((m) => ({ default: m.FindDoctors })));
const BookAppointment = lazy(() => import('./components/BookAppointment').then((m) => ({ default: m.BookAppointment })));
const PatientDashboard = lazy(() => import('./components/PatientDashboard').then((m) => ({ default: m.PatientDashboard })));
const PhysicianDashboard = lazy(() => import('./components/PhysicianDashboard').then((m) => ({ default: m.PhysicianDashboard })));
const MedicineDatabaseApp = lazy(() => import('./components/dims/MedicineDatabaseApp'));
const AdminPanel = lazy(() => import('./components/admin/AdminPanel').then((m) => ({ default: m.AdminPanel })));
const OrderHistory = lazy(() => import('./components/patient/OrderHistory').then((m) => ({ default: m.OrderHistory })));
const PaymentSuccessPage = lazy(() => import('./pages/PaymentSuccessPage').then((m) => ({ default: m.PaymentSuccessPage })));
const PaymentFailPage = lazy(() => import('./pages/PaymentFailPage').then((m) => ({ default: m.PaymentFailPage })));

function dashboardPath(role: string): string {
  if (role === 'doctor') return '/doctor';
  if (role === 'admin') return '/admin';
  return '/patient/dashboard';
}

const AppShell: React.FC<{ children: React.ReactNode; floatingCart?: boolean }> = ({ children, floatingCart }) => {
  return (
    <div className="flex flex-col min-h-screen bg-[#f9f9ff] font-sans antialiased text-gray-800">
      <Header />
      <main className="flex-grow pt-16">{children}</main>
      <Footer />
      <LiveCallModal />
      <CartSidebar />
      {floatingCart && <FloatingCartButton />}
    </div>
  );
};

const ToastHost: React.FC = () => {
  const { toast } = useApp();
  if (!toast) return null;
  return (
    <div className="fixed bottom-6 left-6 z-[200] bg-gray-950 text-white rounded-2xl p-4 shadow-2xl border border-white/10 max-w-sm flex items-start gap-3">
      <div className="mt-0.5">
        {toast.type === 'success' && (
          <span className="p-1.5 bg-emerald-500/20 text-emerald-400 rounded-lg flex border border-emerald-500/30">
            <Check className="w-4 h-4" />
          </span>
        )}
        {toast.type === 'info' && (
          <span className="p-1.5 bg-blue-500/20 text-cyan-400 rounded-lg flex border border-blue-500/30">
            <Info className="w-4 h-4" />
          </span>
        )}
        {toast.type === 'error' && (
          <span className="p-1.5 bg-red-500/20 text-red-400 rounded-lg flex border border-red-500/30">
            <AlertTriangle className="w-4 h-4" />
          </span>
        )}
      </div>
      <div>
        <p className="font-extrabold text-[13px] text-white">{t('common.notification')}</p>
        <p className="text-[11px] text-gray-300 mt-1">{toast.message}</p>
      </div>
    </div>
  );
};

const HomeRedirect: React.FC = () => {
  const { isAuthenticated, userRole, profileGate, needsRoleSelection, sessionReady } = useApp();
  if (!sessionReady) return <PageLoader />;
  if (needsRoleSelection) return <Navigate to="/role-selection" replace />;
  if (isAuthenticated && profileGate === 'none') {
    return <Navigate to={dashboardPath(userRole)} replace />;
  }
  return (
    <AppShell>
      <Suspense fallback={<PageLoader />}>
        <LandingPage />
      </Suspense>
    </AppShell>
  );
};

const ProfileGateRouter: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { profileGate, setProfileGate, refreshProfileGate, addToast, needsRoleSelection, sessionReady } = useApp();
  const location = useLocation();

  if (!sessionReady) {
    return <PageLoader />;
  }

  if (
    (needsRoleSelection || profileGate === 'role-selection') &&
    location.pathname !== '/role-selection' &&
    location.pathname !== '/login'
  ) {
    return <Navigate to="/role-selection" replace />;
  }
  if (profileGate === 'patient-profile') {
    return (
      <PatientProfileWizard
        onComplete={async () => {
          await refreshProfileGate();
          setProfileGate('none');
        }}
        onToast={addToast}
      />
    );
  }
  if (profileGate === 'doctor-profile') {
    return (
      <DoctorProfileWizard
        onSubmitted={async () => {
          await refreshProfileGate();
        }}
        onToast={addToast}
      />
    );
  }
  if (profileGate === 'doctor-pending') {
    return <DoctorPendingScreen />;
  }

  return <>{children}</>;
};

const RoleSelectionRoute: React.FC = () => {
  const { authUser, needsRoleSelection, isAuthenticated, completeAuthFlow, addToast, sessionReady } = useApp();
  const navigate = useNavigate();

  if (!sessionReady) return <PageLoader />;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (!needsRoleSelection && authUser?.role && authUser.role !== 'pending') {
    return <Navigate to={dashboardPath(authUser.role)} replace />;
  }

  return (
    <RoleSelectionPage
      googleAvatar={authUser?.google_avatar}
      googleName={authUser?.google_name}
      onComplete={async (role, auth) => {
        await completeAuthFlow({ ...auth, user: { ...auth.user, role } }, { silent: true });
        addToast(t('role.success'), 'success');
        navigate(dashboardPath(role), { replace: true });
      }}
    />
  );
};

const AppRoutes: React.FC = () => {
  const { addToast, refreshFromApi } = useApp();

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const payment = params.get('payment');
    if (payment === 'success') {
      addToast('Payment successful! Appointment confirmed.', 'success');
      refreshFromApi();
    } else if (payment === 'failed') {
      addToast('Payment failed. Please try again.', 'error');
    } else if (payment === 'cancelled') {
      addToast('Payment was cancelled.', 'info');
    }
    if (payment) {
      window.history.replaceState({}, '', window.location.pathname);
    }
  }, [addToast, refreshFromApi]);

  return (
    <ProfileGateRouter>
      <ToastHost />
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/role-selection" element={<RoleSelectionRoute />} />
        <Route path="/unauthorized" element={<UnauthorizedPage />} />
        <Route path="/payment/success" element={<Suspense fallback={<PageLoader />}><PaymentSuccessPage /></Suspense>} />
        <Route path="/payment/fail" element={<Suspense fallback={<PageLoader />}><PaymentFailPage /></Suspense>} />
        <Route path="/" element={<HomeRedirect />} />

        <Route
          path="/patient/*"
          element={
            <AuthGuard>
              <RoleGuard allowedRoles={['patient']}>
                <AppShell floatingCart>
                  <Suspense fallback={<PageLoader />}>
                    <Routes>
                      <Route path="dashboard" element={<PatientDashboard />} />
                      <Route path="search" element={<FindDoctors />} />
                      <Route path="booking" element={<BookAppointment />} />
                      <Route path="medicines" element={<MedicineDatabaseApp />} />
                      <Route path="orders" element={<OrderHistory onToast={addToast} />} />
                      <Route path="*" element={<Navigate to="/patient/dashboard" replace />} />
                    </Routes>
                  </Suspense>
                </AppShell>
              </RoleGuard>
            </AuthGuard>
          }
        />

        <Route
          path="/doctor/*"
          element={
            <AuthGuard>
              <RoleGuard allowedRoles={['doctor']}>
                <AppShell floatingCart>
                  <Suspense fallback={<PageLoader />}>
                    <Routes>
                      <Route index element={<PhysicianDashboard />} />
                      <Route path="*" element={<Navigate to="/doctor" replace />} />
                    </Routes>
                  </Suspense>
                </AppShell>
              </RoleGuard>
            </AuthGuard>
          }
        />

        <Route
          path="/admin/*"
          element={
            <AuthGuard>
              <RoleGuard allowedRoles={['admin']}>
                <AppShell>
                  <Suspense fallback={<PageLoader />}>
                    <Routes>
                      <Route index element={<AdminPanel onToast={addToast} />} />
                      <Route path="*" element={<Navigate to="/admin" replace />} />
                    </Routes>
                  </Suspense>
                </AppShell>
              </RoleGuard>
            </AuthGuard>
          }
        />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </ProfileGateRouter>
  );
};

export default function App() {
  return (
    <AppProvider>
      <AppRoutes />
    </AppProvider>
  );
}
