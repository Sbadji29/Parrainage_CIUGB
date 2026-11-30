import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { LandingPage } from './pages/LandingPage';
import { DevenirFilleulPage } from './pages/DevenirFilleulPage';
import { DevenirParrainPage } from './pages/DevenirParrainPage';
import { ConfirmationPage } from './pages/ConfirmationPage';
import { OrientationsPage } from './pages/OrientationsPage';
import { ProgrammePage } from './pages/ProgrammePage';
import { NotFoundPage } from './pages/NotFoundPage';

import { AdminLoginPage } from './pages/admin/AdminLoginPage';
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import { AdminFilleulsPage } from './pages/admin/AdminFilleulsPage';
import { AdminParrainsPage } from './pages/admin/AdminParrainsPage';
import { AdminOrientationsPage } from './pages/admin/AdminOrientationsPage';
import { AdminParametresPage } from './pages/admin/AdminParametresPage';
import { ProtectedRoute } from './components/ProtectedRoute';
import { Toaster } from './components/ui/sonner';

export default function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen flex flex-col bg-white text-neutral-900 selection:bg-red-600 selection:text-white font-sans antialiased">
        <Header />
        <div className="flex-1">
          <Routes>
            {/* Espace Public */}
            <Route path="/" element={<LandingPage />} />
            <Route path="/programme" element={<ProgrammePage />} />
            <Route path="/devenir-filleul" element={<DevenirFilleulPage />} />
            <Route path="/devenir-parrain" element={<DevenirParrainPage />} />
            <Route path="/confirmation" element={<ConfirmationPage />} />
            <Route path="/orientations" element={<OrientationsPage />} />

            {/* Rétrocompatibilité avec les anciennes URLs */}
            <Route path="/filleuls" element={<Navigate to="/devenir-filleul" replace />} />
            <Route path="/parrains" element={<Navigate to="/devenir-parrain" replace />} />
            <Route path="/resultats" element={<Navigate to="/orientations" replace />} />

            {/* Espace Administrateur */}
            <Route path="/admin/login" element={<AdminLoginPage />} />
            <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
            <Route
              path="/admin/dashboard"
              element={
                <ProtectedRoute>
                  <AdminDashboardPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/filleuls"
              element={
                <ProtectedRoute>
                  <AdminFilleulsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/parrains"
              element={
                <ProtectedRoute>
                  <AdminParrainsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/orientations"
              element={
                <ProtectedRoute>
                  <AdminOrientationsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/parametres"
              element={
                <ProtectedRoute>
                  <AdminParametresPage />
                </ProtectedRoute>
              }
            />

            {/* Route 404 */}
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </div>
        <Footer />
        <Toaster />
      </div>
    </BrowserRouter>
  );
}
