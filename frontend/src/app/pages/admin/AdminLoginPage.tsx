import React, { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { Shield, Lock, Mail, ArrowRight, AlertCircle, Sparkles } from 'lucide-react';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { authService } from '../../../services/authService';
import { ClubLogo } from '../../components/ClubLogo';

export function AdminLoginPage() {
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const from = (location.state as any)?.from?.pathname || '/admin/dashboard';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    if (!email.trim() || !password.trim()) {
      setErrorMessage('Veuillez renseigner votre e-mail et votre mot de passe.');
      return;
    }

    setLoading(true);

    try {
      await authService.login({
        email: email.trim(),
        password: password.trim(),
      });
      navigate(from, { replace: true });
    } catch (err: any) {
      console.error('Erreur connexion admin :', err);
      setErrorMessage(
        err.message || 'Identifiants incorrects ou accès refusé.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-neutral-950 flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
      {/* Halo d'ambiance rouge */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-96 h-96 bg-red-600/10 rounded-full blur-3xl pointer-events-none" />

      <div className="sm:mx-auto sm:w-full sm:max-w-md relative z-10 text-center">
        <Link to="/" className="inline-block mb-6">
          <img
      src="/assets/logo_black.jpeg"
      alt="Logo Club Informatique UGB"
      className="h-12 w-auto object-contain"
    />
        </Link>
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-950/80 border border-red-800/80 text-red-300 text-xs font-bold uppercase tracking-wider mb-2">
          <Shield className="w-3.5 h-3.5" />
          Espace Commission & Administration
        </div>
        <h2 className="text-2xl font-black text-white tracking-tight">
          Connexion Sécurisée
        </h2>
        <p className="mt-1 text-xs text-neutral-400">
          Réservé aux membres autorisés du Club Informatique UGB
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md relative z-10">
        <div className="bg-neutral-900 py-8 px-6 sm:px-10 rounded-3xl border border-neutral-800 shadow-2xl space-y-6">
          {errorMessage && (
            <div className="p-3.5 rounded-xl bg-red-950/60 border border-red-800 text-red-200 text-xs flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
              <span>{errorMessage}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-1.5">
              <Label htmlFor="admin-email" className="text-xs font-bold text-neutral-300 uppercase tracking-wider">
                Adresse e-mail
              </Label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-500" />
                <Input
                  id="admin-email"
                  type="email"
                  placeholder="admin@clubinfo-ugb.sn"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="h-11 pl-10 bg-neutral-950 border-neutral-800 text-white placeholder:text-neutral-600 rounded-xl focus:border-red-500"
                  disabled={loading}
                  required
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="admin-password" className="text-xs font-bold text-neutral-300 uppercase tracking-wider">
                Mot de passe
              </Label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-500" />
                <Input
                  id="admin-password"
                  type="password"
                  placeholder="••••••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="h-11 pl-10 bg-neutral-950 border-neutral-800 text-white placeholder:text-neutral-600 rounded-xl focus:border-red-500"
                  disabled={loading}
                  required
                />
              </div>
            </div>

            <Button
              type="submit"
              size="lg"
              disabled={loading}
              className="w-full bg-red-600 hover:bg-red-700 text-white font-bold h-11 text-sm rounded-xl shadow-lg shadow-red-950/50"
            >
              {loading ? (
                <span className="flex items-center gap-2">
                  <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Vérification...
                </span>
              ) : (
                <span className="flex items-center justify-center gap-2">
                  Se connecter au dashboard
                  <ArrowRight className="w-4 h-4" />
                </span>
              )}
            </Button>
          </form>

          <div className="pt-4 border-t border-neutral-800/80 text-center">
            <Link to="/" className="text-xs text-neutral-400 hover:text-white transition-colors">
              ← Retour au site public
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
