import UserDashboard from './pages/user/UserDashboard';

// Inside <Routes>:
<Route path="/dashboard" element={<UserDashboard />} />
import { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import WhatsAppButton from './components/WhatsAppButton';
import ProtectedRoute from './components/ProtectedRoute';
import Home from './pages/Home';
import Services from './pages/Services';
import Portfolio from './pages/Portfolio';
import About from './pages/About';
import Contact from './pages/Contact';
import Login from './pages/admin/Login';
import Dashboard from './pages/admin/Dashboard';
import ManagePortfolio from './pages/admin/ManagePortfolio';
import Messages from './pages/admin/Messages';
import EditSettings from './pages/admin/EditSettings';
import { getSettings } from './services/api';

function App() {
  const [settings, setSettings] = useState({});

  useEffect(() => {
    getSettings()
      .then((res) => setSettings(res.data?.data || res.data || {}))
      .catch(() => {});
  }, []);

  return (
    <BrowserRouter>
      <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
        <Navbar siteName={settings.siteName} />
        <main style={{ flex: 1 }}>
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<Home settings={settings} />} />
            <Route path="/services" element={<Services />} />
            <Route path="/portfolio" element={<Portfolio />} />
            <Route path="/about" element={<About settings={settings} />} />
            <Route path="/contact" element={<Contact settings={settings} />} />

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
        <Footer settings={settings} />
        <WhatsAppButton number={settings.whatsappNumber} />
      </div>
    </BrowserRouter>
  );
}

export default App;