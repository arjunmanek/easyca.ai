import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import Layout from './components/Layout';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import Dashboard from './pages/Dashboard';
import ClientsPage from './pages/ClientsPage';
import ClientDetailPage from './pages/ClientDetailPage';
import TaskBoardPage from './pages/TaskBoardPage';
import DocumentVaultPage from './pages/DocumentVaultPage';
import DeadlineCalendarPage from './pages/DeadlineCalendarPage';
import TimeLoggingPage from './pages/TimeLoggingPage';
import InvoicesPage from './pages/InvoicesPage';
import AnalyticsPage from './pages/AnalyticsPage';
import TeamPage from './pages/TeamPage';
import ClientPortalPage from './pages/ClientPortalPage';
import SettingsPage from './pages/SettingsPage';

const PrivateRoute = ({ children, roles }: { children: React.ReactNode; roles?: string[] }) => {
  const { user, loading } = useAuth();
  if (loading) return <div className="loading"><div className="spinner" /></div>;
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) {
    return user.role === 'CLIENT' ? <Navigate to="/portal" replace /> : <Navigate to="/" replace />;
  }
  return <>{children}</>;
};

const AppRoutes = () => {
  const { user } = useAuth();
  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to="/" replace /> : <LoginPage />} />
      <Route path="/register" element={user ? <Navigate to="/" replace /> : <RegisterPage />} />
      <Route path="/portal" element={<PrivateRoute roles={['CLIENT']}><ClientPortalPage /></PrivateRoute>} />
      <Route element={<PrivateRoute roles={['ADMIN_CA', 'STAFF']}><Layout /></PrivateRoute>}>
        <Route path="/" element={<Dashboard />} />
        <Route path="/clients" element={<ClientsPage />} />
        <Route path="/clients/:id" element={<ClientDetailPage />} />
        <Route path="/tasks" element={<TaskBoardPage />} />
        <Route path="/documents" element={<DocumentVaultPage />} />
        <Route path="/deadlines" element={<DeadlineCalendarPage />} />
        <Route path="/time-logs" element={<TimeLoggingPage />} />
        <Route path="/invoices" element={<InvoicesPage />} />
        <Route path="/analytics" element={<AnalyticsPage />} />
        <Route path="/team" element={<PrivateRoute roles={['ADMIN_CA']}><TeamPage /></PrivateRoute>} />
        <Route path="/settings" element={<SettingsPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
