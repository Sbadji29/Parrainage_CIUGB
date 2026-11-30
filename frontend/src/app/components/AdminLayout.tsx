import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  UserCheck,
  Users,
  Compass,
  Settings,
  LogOut,
  Menu,
  X,
  ExternalLink,
  Shield,
  ChevronRight,
  Bell,
} from 'lucide-react';
import { authService } from '../../services/authService';
import { ClubLogo } from './ClubLogo';
import { Button } from './ui/button';

interface AdminLayoutProps {
  children: React.ReactNode;
  title?: string;
  subtitle?: string;
}

export function AdminLayout({ children, title, subtitle }: AdminLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const currentAdmin = authService.getCurrentAdmin();

  const handleLogout = () => {
    authService.logout();
    navigate('/admin/login');
  };

  const navItems = [
    {
      label: 'Tableau de bord',
      path: '/admin/dashboard',
      icon: LayoutDashboard,
    },
    {
      label: 'Gestion des Filleuls',
      path: '/admin/filleuls',
      icon: UserCheck,
    },
    {
      label: 'Gestion des Parrains',
      path: '/admin/parrains',
      icon: Users,
    },
    {
      label: 'Gestion des Orientations',
      path: '/admin/orientations',
      icon: Compass,
    },
    {
      label: 'Paramètres',
      path: '/admin/parametres',
      icon: Settings,
    },
  ];

  const isActive = (path: string) => location.pathname === path;

  return (
    <div className="min-h-screen bg-neutral-100 flex">
      {/* Sidebar Desktop */}
      <aside className="hidden lg:flex lg:flex-col lg:w-72 bg-neutral-950 text-white shrink-0 border-r border-neutral-800">
        <div className="p-6 border-b border-neutral-800">
  <Link to="/" className="inline-block">
    <img
      src="/assets/logo_black.jpeg"
      alt="Logo Club Informatique UGB"
      className="h-12 w-auto object-contain"
    />
  </Link>

  <div className="mt-4 px-3 py-1.5 rounded-lg bg-red-950/60 border border-red-800/60 text-red-300 text-xs font-semibold flex items-center gap-1.5">
    <Shield className="w-3.5 h-3.5" />
    <span>Espace Administration Sécurisé</span>
  </div>
</div>

        <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const active = isActive(item.path);
            const Icon = item.icon;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center gap-3 px-3.5 py-3 rounded-xl text-sm font-medium transition-colors ${
                  active
                    ? 'bg-red-600 text-white shadow-md shadow-red-900/30 font-semibold'
                    : 'text-neutral-300 hover:bg-neutral-900 hover:text-white'
                }`}
              >
                <Icon className={`w-5 h-5 ${active ? 'text-white' : 'text-neutral-400'}`} />
                <span>{item.label}</span>
                {active && <ChevronRight className="w-4 h-4 ml-auto opacity-70" />}
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-neutral-800 space-y-3">
          <div className="px-3 py-2 rounded-xl bg-neutral-900 border border-neutral-800">
            <p className="text-xs text-neutral-400">Connecté en tant que</p>
            <p className="text-sm font-semibold text-white truncate">{currentAdmin?.nom || 'Administrateur'}</p>
            <p className="text-xs text-neutral-400 truncate">{currentAdmin?.email || 'admin@clubinfo-ugb.sn'}</p>
          </div>

          <div className="flex items-center gap-2">
            <Link to="/" target="_blank" className="flex-1">
              <Button
                variant="outline"
                size="sm"
                className="w-full border-neutral-700 bg-neutral-900 hover:bg-neutral-800 text-neutral-200 text-xs justify-center"
              >
                <ExternalLink className="w-3.5 h-3.5 mr-1.5" />
                Voir le site
              </Button>
            </Link>

            <Button
              variant="outline"
              size="sm"
              onClick={handleLogout}
              className="border-red-900/50 bg-red-950/40 text-red-300 hover:bg-red-900 hover:text-white text-xs px-3"
              title="Déconnexion"
            >
              <LogOut className="w-3.5 h-3.5" />
            </Button>
          </div>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-neutral-950/70 backdrop-blur-xs" onClick={() => setSidebarOpen(false)} />
          <div className="relative w-72 bg-neutral-950 text-white flex flex-col h-full shadow-2xl z-10">
            <div className="p-5 flex items-center justify-between border-b border-neutral-800">
             <img
      src="/assets/logo_black.jpeg"
      alt="Logo Club Informatique UGB"
      className="h-12 w-auto object-contain"
    />
              <button onClick={() => setSidebarOpen(false)} className="text-neutral-400 hover:text-white p-1">
                <X className="w-6 h-6" />
              </button>
            </div>

            <nav className="flex-1 px-4 py-5 space-y-1 overflow-y-auto">
              {navItems.map((item) => {
                const active = isActive(item.path);
                const Icon = item.icon;
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    onClick={() => setSidebarOpen(false)}
                    className={`flex items-center gap-3 px-3.5 py-3 rounded-xl text-sm font-medium transition-colors ${
                      active
                        ? 'bg-red-600 text-white font-semibold'
                        : 'text-neutral-300 hover:bg-neutral-900 hover:text-white'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>

            <div className="p-4 border-t border-neutral-800 space-y-2">
              <Button
                variant="outline"
                onClick={handleLogout}
                className="w-full border-red-900 bg-red-950/50 text-red-200 hover:bg-red-900 text-sm"
              >
                <LogOut className="w-4 h-4 mr-2" />
                Déconnexion
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Contenu principal */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top Header */}
        <header className="bg-white border-b border-neutral-200/90 h-18 flex items-center justify-between px-4 sm:px-8 shrink-0">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-lg text-neutral-600 hover:bg-neutral-100"
            >
              <Menu className="w-6 h-6" />
            </button>
            <div>
              <h1 className="text-lg sm:text-xl font-bold text-neutral-900 truncate">
                {title || 'Tableau de bord administrateur'}
              </h1>
              {subtitle && <p className="text-xs text-neutral-500 hidden sm:block">{subtitle}</p>}
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link to="/" target="_blank" className="hidden sm:inline-flex">
              <Button variant="outline" size="sm" className="text-xs border-neutral-300">
                <ExternalLink className="w-3.5 h-3.5 mr-1" />
                Accéder au site public
              </Button>
            </Link>
            <div className="h-8 w-[1px] bg-neutral-200 hidden sm:block" />
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-red-100 text-red-700 font-bold flex items-center justify-center text-xs">
                {currentAdmin?.nom?.charAt(0) || 'A'}
              </div>
              <div className="hidden md:block text-left">
                <p className="text-xs font-semibold text-neutral-900 leading-tight">
                  {currentAdmin?.nom || 'Admin'}
                </p>
                <p className="text-[10px] text-neutral-500">Commission Parrainage</p>
              </div>
            </div>
          </div>
        </header>

        {/* Corps de page */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          <div className="max-w-7xl mx-auto space-y-6">{children}</div>
        </main>
      </div>
    </div>
  );
}
