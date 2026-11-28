import { Suspense, lazy } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import { ThemeProvider } from './context/ThemeContext';
import ErrorBoundary from './components/common/ErrorBoundary';
import ProtectedRoute from './components/common/ProtectedRoute';
import PublicLayout from './layouts/PublicLayout';
import DashboardLayout from './layouts/DashboardLayout';
import { ROLES } from './utils/constants';

const LandingPage = lazy(() => import('./pages/public/LandingPage'));
const LoginPage = lazy(() => import('./pages/public/LoginPage'));
const RegisterPage = lazy(() => import('./pages/public/RegisterPage'));
const NotFoundPage = lazy(() => import('./pages/public/NotFoundPage'));

const StudentDashboardPage = lazy(() => import('./pages/student/StudentDashboardPage'));
const StudentProfilePage = lazy(() => import('./pages/student/StudentProfilePage'));
const MyApplicationsPage = lazy(() => import('./pages/student/MyApplicationsPage'));
const PlacementDrivesPage = lazy(() => import('./pages/student/PlacementDrivesPage'));
const PlacementDriveDetailsPage = lazy(() => import('./pages/student/PlacementDriveDetailsPage'));
const CompanyDirectoryPage = lazy(() => import('./pages/student/CompanyDirectoryPage'));
const CompanyDetailPage = lazy(() => import('./pages/student/CompanyDetailPage'));
const NotificationsPage = lazy(() => import('./pages/student/NotificationsPage'));

const AdminDashboardPage = lazy(() => import('./pages/admin/AdminDashboardPage'));
const StudentManagementPage = lazy(() => import('./pages/admin/StudentManagementPage'));
const CompanyManagementPage = lazy(() => import('./pages/admin/CompanyManagementPage'));
const DriveManagementPage = lazy(() => import('./pages/admin/DriveManagementPage'));
const ApplicationManagementPage = lazy(() => import('./pages/admin/ApplicationManagementPage'));
const AnalyticsPage = lazy(() => import('./pages/admin/AnalyticsPage'));

const SuperAdminDashboardPage = lazy(() => import('./pages/superadmin/SuperAdminDashboardPage'));

function PageLoader() {
  return (
    <div className="flex min-h-[50vh] items-center justify-center">
      <div className="h-8 w-8 animate-spin rounded-full border-4 border-royal-600 border-t-transparent" />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider>
        <ToastProvider>
          <AuthProvider>
            <BrowserRouter>
              <Suspense fallback={<PageLoader />}>
                <Routes>
                  {/* Public Routes */}
                  <Route element={<PublicLayout />}>
                    <Route path="/" element={<LandingPage />} />
                    <Route path="/login" element={<LoginPage />} />
                    <Route path="/register" element={<RegisterPage />} />
                  </Route>

                  {/* Shared Authenticated Routes */}
                  <Route
                    element={
                      <ProtectedRoute
                        allowedRoles={[ROLES.STUDENT, ROLES.OFFICER, ROLES.SUPER_ADMIN]}
                      />
                    }
                  >
                    <Route element={<DashboardLayout />}>
                      <Route path="/drives" element={<PlacementDrivesPage />} />
                      <Route path="/drives/:id" element={<PlacementDriveDetailsPage />} />
                      <Route path="/companies" element={<CompanyDirectoryPage />} />
                      <Route path="/companies/:id" element={<CompanyDetailPage />} />
                      <Route path="/notifications" element={<NotificationsPage />} />
                    </Route>
                  </Route>

                  {/* Student Routes */}
                  <Route element={<ProtectedRoute allowedRoles={[ROLES.STUDENT]} />}>
                    <Route element={<DashboardLayout />}>
                      <Route path="/student/dashboard" element={<StudentDashboardPage />} />
                      <Route path="/student/profile" element={<StudentProfilePage />} />
                      <Route path="/student/applications" element={<MyApplicationsPage />} />
                    </Route>
                  </Route>

                  {/* Placement Officer & Super Admin Routes */}
                  <Route
                    element={<ProtectedRoute allowedRoles={[ROLES.OFFICER, ROLES.SUPER_ADMIN]} />}
                  >
                    <Route element={<DashboardLayout />}>
                      <Route path="/admin/dashboard" element={<AdminDashboardPage />} />
                      <Route path="/admin/students" element={<StudentManagementPage />} />
                      <Route path="/admin/companies" element={<CompanyManagementPage />} />
                      <Route path="/admin/drives" element={<DriveManagementPage />} />
                      <Route path="/admin/applications" element={<ApplicationManagementPage />} />
                      <Route path="/admin/analytics" element={<AnalyticsPage />} />
                    </Route>
                  </Route>

                  {/* Super Admin Only Route */}
                  <Route element={<ProtectedRoute allowedRoles={[ROLES.SUPER_ADMIN]} />}>
                    <Route element={<DashboardLayout />}>
                      <Route path="/super-admin/dashboard" element={<SuperAdminDashboardPage />} />
                    </Route>
                  </Route>

                  {/* 404 Fallback */}
                  <Route element={<PublicLayout />}>
                    <Route path="*" element={<NotFoundPage />} />
                  </Route>
                </Routes>
              </Suspense>
            </BrowserRouter>
          </AuthProvider>
        </ToastProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}
