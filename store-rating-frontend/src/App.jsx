import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Navbar from './components/Navbar';
import './styles/global.css';

// Pages
import Login from './pages/Login';
import Register from './pages/Register';
import UpdatePassword from './pages/UpdatePassword';
import AdminDashboard from './pages/admin/Dashboard';
import AdminUsers from './pages/admin/Users';
import AdminStores from './pages/admin/Stores';
import UserDetail from './pages/admin/UserDetail';
import UserStores from './pages/user/Stores';
import OwnerDashboard from './pages/owner/Dashboard';

function AppLayout({ children }) {
  return (
    <div className="app-layout">
      <Navbar />
      <div className="app-content">
        {children}
      </div>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          {/* Public */}
          <Route path="/" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Admin routes */}
          <Route path="/admin/dashboard" element={
            <ProtectedRoute role="ADMIN">
              <AppLayout><AdminDashboard /></AppLayout>
            </ProtectedRoute>
          } />
          <Route path="/admin/users" element={
            <ProtectedRoute role="ADMIN">
              <AppLayout><AdminUsers /></AppLayout>
            </ProtectedRoute>
          } />
          <Route path="/admin/users/:id" element={
            <ProtectedRoute role="ADMIN">
              <AppLayout><UserDetail /></AppLayout>
            </ProtectedRoute>
          } />
          <Route path="/admin/stores" element={
            <ProtectedRoute role="ADMIN">
              <AppLayout><AdminStores /></AppLayout>
            </ProtectedRoute>
          } />
          <Route path="/admin/password" element={
            <ProtectedRoute role="ADMIN">
              <AppLayout><UpdatePassword /></AppLayout>
            </ProtectedRoute>
          } />

          {/* Normal User routes */}
          <Route path="/user/stores" element={
            <ProtectedRoute role="USER">
              <AppLayout><UserStores /></AppLayout>
            </ProtectedRoute>
          } />
          <Route path="/user/password" element={
            <ProtectedRoute role="USER">
              <AppLayout><UpdatePassword /></AppLayout>
            </ProtectedRoute>
          } />

          {/* Store Owner routes */}
          <Route path="/owner/dashboard" element={
            <ProtectedRoute role="STORE_OWNER">
              <AppLayout><OwnerDashboard /></AppLayout>
            </ProtectedRoute>
          } />
          <Route path="/owner/password" element={
            <ProtectedRoute role="STORE_OWNER">
              <AppLayout><UpdatePassword /></AppLayout>
            </ProtectedRoute>
          } />

          {/* Catch all */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
