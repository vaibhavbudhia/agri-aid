// Route wiring. Not implemented — components below are stubs until each
// phase fills them in.

import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import Login from './pages/Login';
import AdminLogin from './pages/AdminLogin';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import ResourceSearch from './pages/ResourceSearch';
import Bookings from './pages/Bookings';
import BreakdownReport from './pages/BreakdownReport';
import BreakdownQueue from './pages/BreakdownQueue';
import Support from './pages/Support';
import LabourRequests from './pages/LabourRequests';
import Ledger from './pages/Ledger';
import Schemes from './pages/Schemes';
import Claims from './pages/Claims';
import AdminDashboard from './pages/AdminDashboard';

function Protected({ children, admin = false }) {
  const location = useLocation();
  const token = localStorage.getItem('agriaid_token');
  if (!token) return <Navigate to={admin ? '/admin/login' : '/login'} replace state={{ from: location.pathname }} />;
  if (admin) {
    try {
      const payload = JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
      if (payload.role !== 'admin') return <Navigate to="/dashboard" replace />;
    } catch { return <Navigate to="/admin/login" replace state={{ from: location.pathname }} />; }
  }
  return children;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="/login" element={<Login />} />
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route path="/register" element={<Register />} />
        <Route path="/dashboard" element={<Protected><Dashboard /></Protected>} />
        <Route path="/resources" element={<Protected><ResourceSearch /></Protected>} />
        <Route path="/bookings" element={<Protected><Bookings /></Protected>} />
        <Route path="/breakdowns" element={<Protected><BreakdownReport /></Protected>} />
        <Route path="/repair-queue" element={<Protected><BreakdownQueue /></Protected>} />
        <Route path="/support" element={<Protected><Support /></Protected>} />
        <Route path="/labour" element={<Protected><LabourRequests /></Protected>} />
        <Route path="/ledger" element={<Protected><Ledger /></Protected>} />
        <Route path="/schemes" element={<Protected><Schemes /></Protected>} />
        <Route path="/claims" element={<Protected><Claims /></Protected>} />
        <Route path="/admin" element={<Protected admin><AdminDashboard /></Protected>} />
      </Routes>
    </BrowserRouter>
  );
}
