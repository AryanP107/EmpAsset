import { Navigate, Route, BrowserRouter as Router, Routes } from 'react-router-dom';
import { ProtectedRoute } from './components/common/ProtectedRoute';
import { Layout } from './components/layout/Layout';
import { AuthProvider } from './context/AuthContext';

// Pages
import AuditManagement from './pages/admin/AuditManagement';
import { default as ManageRequests } from './pages/admin/ManageRequests';
import ManageServiceRequests from './pages/admin/ManageServiceRequests';
import Assets from './pages/Assets';
import ForgotPassword from './pages/auth/ForgotPassword';
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import Dashboard from './pages/Dashboard';
import MyAssets from './pages/MyAssets';
import MyRequests from './pages/MyRequests';
import MyServiceRequests from './pages/MyServiceRequest';


export default function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* Public Routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />

          {/* Protected General Routes */}
          <Route element={<ProtectedRoute />}>
            <Route path="/" element={<Layout><Dashboard /></Layout>} />
            <Route path="/assets" element={<Layout><Assets /></Layout>} />
          </Route>

          {/* Employee Only Routes */}
          <Route element={<ProtectedRoute allowedRoles={['Employee']} />}>
            <Route path="/my-assets" element={<Layout><MyAssets /></Layout>} />
            <Route path="/my-requests" element={<Layout><MyRequests /></Layout>} />
            <Route path="/my-service" element={<Layout><MyServiceRequests /></Layout>} />
          </Route>

          {/* Admin Only Routes */}
          <Route element={<ProtectedRoute allowedRoles={['Admin']} />}>
            <Route path="/admin/requests" element={<Layout><ManageRequests /></Layout>} />
            <Route path="/admin/service" element={<Layout><ManageServiceRequests /></Layout>} />
            <Route path="/admin/audit" element={<Layout><AuditManagement /></Layout>} />
          </Route>

          {/* Catch all */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}
