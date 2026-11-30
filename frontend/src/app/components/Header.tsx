import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, UserPlus, Shield, Compass, Users, UserCheck } from 'lucide-react';
import { ClubLogo } from './ClubLogo';
import { Button } from './ui/button';

export function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();

  // Si on est dans l'espace admin (sauf login), l'AdminLayout s'occupe de la navigation
  if (location.pathname.startsWith('/admin') && location.pathname !== '/admin/login') {
    return null;
  }

  const navLinks = [
    { label: 'Accueil', path: '/' },
    { label: 'Le programme', path: '/programme' },
    { label: 'Devenir filleul', path: '/devenir-filleul' },
    { label: 'Devenir parrain', path: '/devenir-parrain' },
    { label: 'Orientations', path: '/orientations' },
  ];

  const isActive = (path: string) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname.startsWith(path);
  };

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-neutral-200/80 shadow-xs">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 group transition-transform hover:scale-[1.01]">
            <img
      src="/assets/logo_white.jpeg"
      alt="Logo Club Informatique UGB"
      className="h-12 w-auto object-contain"
    />
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-1 xl:gap-2">
            {navLinks.map((link) => {
              const active = isActive(link.path);
              return (
                <Link
                  key={link.path}
                  to={link.path}
                  className={`px-3.5 py-2 rounded-lg text-sm font-medium transition-all ${
                    active
                      ? 'text-red-600 bg-red-50/80 font-semibold'
                      : 'text-neutral-700 hover:text-red-600 hover:bg-neutral-100/70'
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          {/* CTA & Admin Link */}
          <div className="hidden lg:flex items-center gap-3">
            <Link to="/orientations">
              <Button
                variant="outline"
                size="sm"
                className="border-neutral-300 text-neutral-800 hover:bg-neutral-100 hover:border-neutral-400 font-medium"
              >
                <Compass className="w-4 h-4 mr-1.5 text-red-600" />
                Résultats
              </Button>
            </Link>

            <Link to="/devenir-filleul">
              <Button
                size="sm"
                className="bg-red-600 hover:bg-red-700 text-white shadow-sm hover:shadow-red-600/20 font-medium px-4"
              >
                <UserPlus className="w-4 h-4 mr-1.5" />
                S'inscrire
              </Button>
            </Link>

            <Link
              to="/admin/login"
              title="Espace Administrateur"
              className="text-neutral-400 hover:text-neutral-900 p-2 rounded-lg hover:bg-neutral-100 transition-colors ml-1"
            >
              <Shield className="w-4 h-4" />
            </Link>
          </div>

          {/* Mobile menu button */}
          <div className="flex items-center gap-2 lg:hidden">
            <Link to="/devenir-filleul">
              <Button size="sm" className="bg-red-600 hover:bg-red-700 text-white text-xs px-3 py-1.5">
                S'inscrire
              </Button>
            </Link>

            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg text-neutral-700 hover:text-neutral-900 hover:bg-neutral-100 focus:outline-none focus:ring-2 focus:ring-red-500"
              aria-label="Menu principal"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-b border-neutral-200 bg-white px-4 pt-3 pb-6 space-y-2 shadow-lg animate-in slide-in-from-top duration-200">
          <div className="space-y-1">
            {navLinks.map((link) => {
              const active = isActive(link.path);
              return (
                <Link
                  key={link.path}
                  to={link.path}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`block px-4 py-2.5 rounded-lg text-base font-medium transition-colors ${
                    active
                      ? 'bg-red-50 text-red-600 font-semibold'
                      : 'text-neutral-800 hover:bg-neutral-50 hover:text-red-600'
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </div>

          <div className="pt-4 border-t border-neutral-200 space-y-2">
            <Link
              to="/devenir-filleul"
              onClick={() => setMobileMenuOpen(false)}
              className="block w-full"
            >
              <Button className="w-full bg-red-600 hover:bg-red-700 text-white font-medium justify-center">
                <UserCheck className="w-4 h-4 mr-2" />
                Devenir Filleul (Bachelier)
              </Button>
            </Link>
            <Link
              to="/devenir-parrain"
              onClick={() => setMobileMenuOpen(false)}
              className="block w-full"
            >
              <Button
                variant="outline"
                className="w-full border-neutral-300 text-neutral-800 font-medium justify-center"
              >
                <Users className="w-4 h-4 mr-2 text-red-600" />
                Devenir Parrain (Étudiant)
              </Button>
            </Link>
            <Link
              to="/admin/login"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center justify-center gap-1.5 text-xs text-neutral-500 hover:text-neutral-800 py-2"
            >
              <Shield className="w-3.5 h-3.5" />
              <span>Accès Espace Administrateur</span>
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
