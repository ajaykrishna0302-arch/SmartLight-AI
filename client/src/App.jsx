import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { SmartLightProvider } from './context/SmartLightContext';
import LandingPage from './pages/LandingPage';
import DashboardLayout from './components/DashboardLayout';
import MainDashboard from './pages/MainDashboard';
import PolesManagementPage from './pages/PolesManagementPage';
import LogicEnginePage from './pages/LogicEnginePage';
import FaultManagementPage from './pages/FaultManagementPage';
import EnergyMonitoringPage from './pages/EnergyMonitoringPage';
import AlertsPage from './pages/AlertsPage';
import ReportsPage from './pages/ReportsPage';
import SettingsPage from './pages/SettingsPage';
import HardwareIntegrationPage from './pages/HardwareIntegrationPage';

export default function App() {
  return (
    <SmartLightProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/dashboard" element={<DashboardLayout />}>
            <Route index element={<MainDashboard />} />
            <Route path="poles" element={<PolesManagementPage />} />
            <Route path="logic" element={<LogicEnginePage />} />
            <Route path="faults" element={<FaultManagementPage />} />
            <Route path="energy" element={<EnergyMonitoringPage />} />
            <Route path="alerts" element={<AlertsPage />} />
            <Route path="reports" element={<ReportsPage />} />
            <Route path="settings" element={<SettingsPage />} />
            <Route path="hardware" element={<HardwareIntegrationPage />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </SmartLightProvider>
  );
}
