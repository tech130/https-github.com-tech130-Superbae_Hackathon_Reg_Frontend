import { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { ConfigProvider } from 'antd';
import { LandingPage } from './pages/LandingPage';
import { StatusPage } from './pages/StatusPage';
import { UploadPage } from './pages/UploadPage';
import { AdminLoginPage } from './pages/admin/AdminLoginPage';
import { AdminSignupPage } from './pages/admin/AdminSignupPage';
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import { trackSiteVisit } from './lib/analytics';

function RouteVisitTracker() {
  const location = useLocation();
  useEffect(() => {
    trackSiteVisit(location.pathname);
  }, [location.pathname]);
  return null;
}

export default function App() {
  return (
    <ConfigProvider
      theme={{
        token: {
          colorPrimary: '#4f46e5',
          borderRadius: 10,
          fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
        },
      }}
    >
      <BrowserRouter>
        <RouteVisitTracker />
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/status" element={<StatusPage />} />
          <Route path="/status/:registrationId" element={<StatusPage />} />
          <Route path="/upload/:registrationId" element={<UploadPage />} />
          <Route path="/admin/login" element={<AdminLoginPage />} />
          <Route path="/admin/signup" element={<AdminSignupPage />} />
          <Route path="/admin" element={<AdminDashboardPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </ConfigProvider>
  );
}
