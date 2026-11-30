import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './routes/ProtectedRoute';
import Layout from './components/Layout';
import { ROLES } from './utils/constants';
import LoginPage from './pages/LoginPage';
import ApplyPage from './pages/ApplyPage';
import StatusPage from './pages/StatusPage';
import ReviewerDashboardPage from './pages/ReviewerDashboardPage';
import ReviewDetailPage from './pages/ReviewDetailPage';

// Wraps a page in the layout and the role check.
const guard = (roles, page) => (
  <ProtectedRoute allowedRoles={roles}>
    <Layout>{page}</Layout>
  </ProtectedRoute>
);

export default function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/apply" element={guard([ROLES.CUSTOMER], <ApplyPage />)} />
        <Route path="/status" element={guard([ROLES.CUSTOMER], <StatusPage />)} />
        <Route path="/reviewer" element={guard([ROLES.REVIEWER], <ReviewerDashboardPage />)} />
        <Route path="/reviewer/:id" element={guard([ROLES.REVIEWER], <ReviewDetailPage />)} />
        <Route path="*" element={<p className="p-6">Page not found</p>} />
      </Routes>
    </AuthProvider>
  );
}
