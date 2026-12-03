import { Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import RequireAuth from './components/RequireAuth';
import RequireAdmin from './components/RequireAdmin';
import RequireOrg from './components/RequireOrg';

// Auth pages (ไม่มี Layout)
import LoginPage    from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';

// App pages (อยู่ใน Layout)
import HomePage                  from './pages/HomePage';
import ProfilePage               from './pages/ProfilePage';
import DonationsPage             from './pages/donations/DonationsPage';
import DonationDetailPage        from './pages/donations/DonationDetailPage';
import RequestsPage              from './pages/requests/RequestsPage';
import RequestDetailPage         from './pages/requests/RequestDetailPage';
import MatchesPage               from './pages/admin/MatchesPage';
import AdminPage                 from './pages/admin/AdminPage';
import CreateOrganizationPage    from './pages/organization/CreateOrganizationPage';

export default function App() {
  return (
    <Routes>
      {/* ── Public auth pages (no layout) ── */}
      <Route path="/login"    element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      {/* ── Protected app pages (inside Layout) ── */}
      <Route element={<RequireAuth><Layout /></RequireAuth>}>
        <Route index                   element={<HomePage />} />
        <Route path="profile"          element={<ProfilePage />} />
        <Route path="donations"        element={<DonationsPage />} />
        <Route path="donations/:id"    element={<DonationDetailPage />} />
        <Route path="requests"         element={<RequestsPage />} />
        <Route path="requests/:id"     element={<RequestDetailPage />} />
        <Route path="matches"          element={<MatchesPage />} />
        <Route
          path="organization/create"
          element={<RequireOrg><CreateOrganizationPage /></RequireOrg>}
        />
        <Route path="admin" element={<RequireAdmin><AdminPage /></RequireAdmin>} />
        <Route path="*"     element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
