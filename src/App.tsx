import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ToastProvider } from './components/ui/Toast';
import { ThemeProvider } from './context/ThemeContext';
import { OrchestratorProvider } from './context/OrchestratorContext';
import { CommandPalette } from './components/layout/CommandPalette';
import { AppShell } from './components/layout/AppShell';
import { RoutingPage } from './pages/RoutingPage';
import { OverviewPage } from './pages/OverviewPage';
import { TransactionsPage } from './pages/TransactionsPage';
import { OrchestrationPage } from './pages/OrchestrationPage';
import { RulesPage } from './pages/RulesPage';
import { PspsPage } from './pages/PspsPage';
import { AnalyticsPage } from './pages/AnalyticsPage';
import { SettlementsPage } from './pages/SettlementsPage';
import { ErrorsPage } from './pages/ErrorsPage';
import { NotificationsPage } from './pages/NotificationsPage';
import { IntegrationsPage } from './pages/IntegrationsPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { SettingsPage } from './pages/SettingsPage';

export default function App() {
  return (
    <ThemeProvider>
      <OrchestratorProvider>
        <ToastProvider>
          <BrowserRouter>
            <CommandPalette />
            <Routes>
              <Route path="/" element={<AppShell />}>
                {/* Launch directly into the flagship Payment Routing view while keeping Home at /home */}
                <Route index element={<Navigate to="/routing" replace />} />
                <Route path="routing" element={<RoutingPage />} />
                <Route path="home" element={<OverviewPage />} />
                <Route path="payments" element={<TransactionsPage />} />
                <Route path="transactions" element={<Navigate to="/payments" replace />} />
                <Route path="orchestration" element={<OrchestrationPage />} />
                <Route path="rules" element={<RulesPage />} />
                <Route path="psps" element={<PspsPage />} />
                <Route path="analytics" element={<AnalyticsPage />} />
                <Route path="settlements" element={<SettlementsPage />} />
                <Route path="errors" element={<ErrorsPage />} />
                <Route path="notifications" element={<NotificationsPage />} />
                <Route path="checkout" element={<CheckoutPage />} />
                <Route path="integrations" element={<IntegrationsPage />} />
                <Route path="settings" element={<SettingsPage />} />
                <Route path="*" element={<Navigate to="/routing" replace />} />
              </Route>
            </Routes>
          </BrowserRouter>
        </ToastProvider>
      </OrchestratorProvider>
    </ThemeProvider>
  );
}
