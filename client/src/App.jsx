import { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import WhatsAppButton from './components/WhatsAppButton';
import ProtectedRoute from './components/ProtectedRoute';
import UserProtectedRoute from './components/UserProtectedRoute';
import Home from './pages/Home';
import Services from './pages/Services';
import Portfolio from './pages/Portfolio';
import About from './pages/About';
import Contact from './pages/Contact';
import CustomerLogin from './pages/CustomerLogin';
import Login from './pages/admin/Login';
import Dashboard from './pages/admin/Dashboard';
import ManagePortfolio from './pages/admin/ManagePortfolio';
import Messages from './pages/admin/Messages';
import EditSettings from './pages/admin/EditSettings';
import UserDashboard from './pages/user/UserDashboard';
import { getSettings } from './services/api';

function AppContent({ settings, setSettings }) {
  const location = useLocation();
  const hidePublicChrome =
    location.pathname.startsWith('/dashboard') ||
    location.pathname.startsWith('/admin') ||
    location.pathname.startsWith('/login');

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      {!hidePublicChrome && <Navbar siteName={settings.siteName} />}
      <main style={{ flex: 1 }}>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<Home settings={settings} />} />
          <Route path="/services" element={<Services />} />
          <Route path="/portfolio" element={<Portfolio />} />
          <Route path="/about" element={<About settings={settings} />} />
          <Route path="/contact" element={<Contact settings={settings} />} />

          {/* Customer Auth & Protected Dashboard */}
          <Route path="/login" element={<CustomerLogin />} />
          <Route element={<UserProtectedRoute />}>
            <Route path="/dashboard" element={<UserDashboard />} />
          </Route>

          {/* Admin Login */}
          <Route path="/admin/login" element={<Login />} />

          {/* Protected Admin Routes */}
          <Route element={<ProtectedRoute />}>
            <Route path="/admin/dashboard" element={<Dashboard />} />
            <Route path="/admin/portfolio" element={<ManagePortfolio />} />
            <Route path="/admin/messages" element={<Messages />} />
            <Route
              path="/admin/settings"
              element={<EditSettings onSettingsUpdated={setSettings} />}
            />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      {!hidePublicChrome && <Footer settings={settings} />}
      {!hidePublicChrome && <WhatsAppButton number={settings.whatsappNumber} />}
    </div>
  );
}

function App() {
  const [settings, setSettings] = useState({});

  useEffect(() => {
    getSettings()
      .then((res) => setSettings(res.data?.data || res.data || {}))
      .catch(() => {});
  }, []);

  return (
    <BrowserRouter>
      <AppContent settings={settings} setSettings={setSettings} />
    </BrowserRouter>
  );
}

export default App;