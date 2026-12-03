import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { MainLayout, ProtectedRoute } from './components/layout/MainLayout';
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import {
  DashboardPage,
  ManageRoomsPage,
  BulkUtilityPage,
  ManageRepairsPage,
  TenantPortalPage
} from './pages/RolePages';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<MainLayout />}>
         
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={<LoginPage />} />

          
          <Route element={<ProtectedRoute allowedRoles={['landlord']} />}>
            <Route path="/landlord/dashboard" element={<DashboardPage />} />
            <Route path="/landlord/rooms" element={<ManageRoomsPage />} />
            <Route path="/landlord/utilities" element={<BulkUtilityPage />} />
            <Route path="/landlord/repairs" element={<ManageRepairsPage />} />
          </Route>

       
          <Route element={<ProtectedRoute allowedRoles={['tenant']} />}>
            <Route path="/tenant/portal" element={<TenantPortalPage />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;