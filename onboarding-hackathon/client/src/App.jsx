import { Routes, Route, Navigate } from 'react-router-dom';
import LoginPage from './pages/LoginPage';
import ApplyPage from './pages/ApplyPage';
import StatusPage from './pages/StatusPage';
import ReviewerDashboardPage from './pages/ReviewerDashboardPage';
import ReviewDetailPage from './pages/ReviewDetailPage';

// TODO (A): wrap with AuthProvider and protect routes with ProtectedRoute by role.
export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/apply" element={<ApplyPage />} />
      <Route path="/status" element={<StatusPage />} />
      <Route path="/reviewer" element={<ReviewerDashboardPage />} />
      <Route path="/reviewer/:id" element={<ReviewDetailPage />} />
      <Route path="*" element={<p className="p-6">Page not found</p>} />
    </Routes>
  );
}
