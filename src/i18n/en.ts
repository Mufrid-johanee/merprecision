/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export const en = {
  'app.name': 'MedPrecision',
  'app.tagline': 'Rural Telemedicine Platform',

  'common.loading': 'Loading...',
  'common.noData': 'No data found.',
  'common.error': 'Something went wrong. Please try again.',
  'common.save': 'Save',
  'common.cancel': 'Cancel',
  'common.close': 'Close',
  'common.submit': 'Submit',
  'common.back': 'Back',
  'common.next': 'Next',
  'common.tryAgain': 'Try Again',
  'common.goToDashboard': 'Go to Dashboard',
  'common.notification': 'Notification',

  'nav.findDoctors': 'Find Doctors',
  'nav.medicines': 'Medicines',
  'nav.orders': 'Orders',
  'nav.patientPortal': 'Patient Portal',
  'nav.doctorPortal': 'Doctor Portal',
  'nav.adminPanel': 'Admin Panel',
  'nav.myPortal': 'My Portal',
  'nav.signIn': 'Sign In',
  'nav.register': 'Register',
  'nav.signOut': 'Sign Out',
  'nav.signingOut': 'Signing out...',

  'login.title': 'Welcome to MedPrecision',
  'login.subtitle': 'Sign in with your Google account to continue',
  'login.button': 'Sign in with Google',
  'login.loading': 'Signing in...',
  'login.error': 'Login failed. Please try again.',
  'login.noAccount': "Don't have an account? Sign in with Google to create one automatically.",
  'login.firebaseMissing': 'Firebase is not configured. Add VITE_FIREBASE_* keys to .env.local',
  'login.apiError': 'Cannot connect to API server. Ensure Laravel is running on port 8000.',

  'role.title': 'Choose Your Role',
  'role.subtitle': 'How will you use MedPrecision?',
  'role.patient': 'Patient',
  'role.patientDesc': 'Find doctors, book appointments, order medicines',
  'role.doctor': 'Doctor',
  'role.doctorDesc': 'Consult patients, write prescriptions',
  'role.admin': 'Admin',
  'role.adminDesc': 'Manage the platform',
  'role.adminSecret': 'Admin Secret Code',
  'role.adminSecretPlaceholder': 'Enter secret code',
  'role.adminContinue': 'Continue as Admin',
  'role.verifying': 'Verifying...',
  'role.selecting': 'Selecting...',
  'role.invalidAdminCode': 'Invalid admin secret code.',
  'role.success': 'Account setup complete.',

  'unauthorized.title': 'Access Denied',
  'unauthorized.message': "You don't have permission to view this page.",

  'payment.successTitle': 'Payment successful! Appointment confirmed.',
  'payment.successRedirect': 'Redirecting to dashboard in 3 seconds...',
  'payment.failTitle': 'Payment failed. Please try again.',
  'payment.cancelled': 'Payment was cancelled.',

  'landing.heroTitle': 'Healthcare for Rural Bangladesh',
  'landing.heroSubtitle': 'Connect with verified doctors from home',
  'landing.searchDoctors': 'Find Doctors',
  'landing.howItWorks': 'How It Works',
  'landing.testimonialsTitle': 'What Our Patients Say',
  'landing.testimonial1Name': 'Rahim Uddin, Dhaka',
  'landing.testimonial1Text': 'Got consultation from home. Saved time and money.',
  'landing.testimonial2Name': 'Korim Ali, Rajshahi',
  'landing.testimonial2Text': 'Doctor was very helpful. Prescription was clear.',
  'landing.testimonial3Name': 'Fatema Begum, Chittagong',
  'landing.testimonial3Text': 'Easy to use. Would recommend to everyone.',

  'admin.dashboard': 'Dashboard',
  'admin.doctors': 'Doctors',
  'admin.medicines': 'Medicines',
  'admin.orders': 'Orders',
  'admin.reports': 'Reports',
  'admin.panelTitle': 'Admin Panel',
  'admin.loggedInAs': 'Logged in as',

  'doctor.dashboard': 'Doctor Dashboard',
  'doctor.online': 'You are now online.',
  'doctor.offline': 'You are now offline.',
  'doctor.queue': 'Waiting Queue',

  'patient.dashboard': 'Patient Dashboard',
  'patient.bookAppointment': 'Book Appointment',
  'patient.prescriptions': 'Prescriptions',
  'patient.healthRecords': 'Health Records',

  'medicines.searchPlaceholder': 'Search medicines...',
  'medicines.loadMore': 'Load more',
  'medicines.addToCart': 'Add to cart',

  'call.endCall': 'End Call',
  'call.mute': 'Mute',
  'call.camera': 'Camera',
  'call.settingUp': 'Setting up secure room...',
  'call.bandwidthGood': 'Connection: Good',
  'call.bandwidthFair': 'Connection: Fair',
  'call.bandwidthPoor': 'Connection: Poor',

  'toast.signedIn': 'Signed in successfully.',
  'toast.signedOut': 'Signed out successfully.',
  'toast.signInRequired': 'Please sign in to continue.',
} as const;

export type TranslationKey = keyof typeof en;

export function t(key: TranslationKey): string {
  return en[key];
}
