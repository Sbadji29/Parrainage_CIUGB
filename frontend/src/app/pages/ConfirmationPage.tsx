import React, { useState } from 'react';
import { useLocation, Link, Navigate } from 'react-router-dom';
import { CheckCircle2, Copy, Check, ArrowRight, ShieldCheck, Home, KeyRound } from 'lucide-react';
import { Button } from '../components/ui/button';

export function ConfirmationPage() {
  const location = useLocation();
  const state = location.state as {
    type?: 'filleul' | 'parrain';
    prenom?: string;
    nom?: string;
    filiere?: string;
    formation?: string;
    code_consultation?: string;
    email?: string;
  } | null;

  const [copied, setCopied] = useState(false);

  // Si l'utilisateur accède directement sans état
  if (!state || !state.prenom) {
    return (
      <div className="min-h-screen bg-neutral-50/70 flex items-center justify-center p-4">
        <div className="bg-white p-8 rounded-3xl border border-neutral-200 text-center max-w-md w-full shadow-lg">
          <CheckCircle2 className="w-12 h-12 text-red-600 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-neutral-900 mb-2">Confirmation d'inscription</h2>
          <p className="text-sm text-neutral-600 mb-6">
            Votre inscription a bien été prise en compte par le Club Informatique UGB.
          </p>
          <Link to="/">
            <Button className="w-full bg-red-600 hover:bg-red-700 text-white font-semibold">
              Retour à l'accueil
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  const isFilleul = state.type === 'filleul';

  const copyCode = () => {
    if (state.code_consultation) {
      navigator.clipboard.writeText(state.code_consultation);
      setCopied(true);
      setTimeout(() => setCopied(false), 3000);
    }
  };

  return (
    <div className="min-h-screen bg-neutral-50/70 py-16 flex items-center justify-center">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-xl">
        <div className="bg-white p-8 sm:p-12 rounded-3xl border border-neutral-200/90 shadow-xl shadow-red-950/5 text-center">
          {/* Icône de succès */}
          <div className="w-20 h-20 rounded-full bg-red-50 text-red-600 mx-auto flex items-center justify-center mb-6 shadow-inner ring-8 ring-red-50/50">
            <CheckCircle2 className="w-10 h-10" />
          </div>

          <div className="inline-block px-3 py-1 rounded-full bg-neutral-100 text-neutral-700 text-xs font-bold uppercase tracking-wider mb-2">
            {isFilleul ? 'Inscription Filleul Enregistrée' : 'Inscription Parrain Validée'}
          </div>

          <h1 className="text-2xl sm:text-3xl font-black text-neutral-900 tracking-tight mb-2">
            Félicitations, {state.prenom} !
          </h1>

          <p className="text-sm text-neutral-600 leading-relaxed mb-8">
            {isFilleul
              ? `Ton inscription au programme de parrainage 2026 pour la filière ${state.filiere || 'UFR SAT'} a été enregistrée avec succès dans notre base de données.`
              : `Merci pour ton engagement bénévole au sein du Club Informatique. Ton profil de parrain (${state.formation || 'UFR SAT'}) a été enregistré avec succès.`}
          </p>

          {/* Affichage du code pour les filleuls */}
          {isFilleul && state.code_consultation && (
            <div className="mb-8 p-6 rounded-2xl bg-neutral-950 text-white text-left relative overflow-hidden shadow-lg border border-neutral-800">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-red-400 uppercase tracking-wider flex items-center gap-1.5">
                  <KeyRound className="w-3.5 h-3.5" />
                  Ton Code Unique de Consultation
                </span>
                <span className="text-[10px] bg-red-900/60 text-red-300 px-2 py-0.5 rounded font-mono">
                  Personnel & Confidentiel
                </span>
              </div>

              <div className="flex items-center justify-between gap-3 bg-neutral-900/90 p-3.5 rounded-xl border border-neutral-800">
                <span className="text-lg sm:text-xl font-black font-mono tracking-widest text-white selection:bg-red-600">
                  {state.code_consultation}
                </span>

                <Button
                  size="sm"
                  variant="outline"
                  onClick={copyCode}
                  className="shrink-0 border-neutral-700 bg-neutral-800 text-neutral-200 hover:bg-red-600 hover:text-white hover:border-red-600 transition-all text-xs h-9"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5 mr-1.5 text-green-400" />
                      Copié !
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5 mr-1.5" />
                      Copier
                    </>
                  )}
                </Button>
              </div>

              <p className="text-[11px] text-neutral-400 mt-3 leading-relaxed">
                ⚠️ <strong>Note bien ce code ou fais une capture d'écran.</strong> Il te sera demandé le jour de la publication pour consulter le nom et le contact de ton parrain.
              </p>
            </div>
          )}

          {/* Actions */}
          <div className="space-y-3">
            {isFilleul && (
              <Link to="/orientations" className="block w-full">
                <Button className="w-full bg-red-600 hover:bg-red-700 text-white font-bold h-11 text-sm rounded-xl shadow-md">
                  Suivre la date des orientations
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
            )}

            <Link to="/" className="block w-full">
              <Button
                variant="outline"
                className="w-full border-neutral-300 text-neutral-700 hover:bg-neutral-100 font-semibold h-11 text-sm rounded-xl"
              >
                <Home className="w-4 h-4 mr-2" />
                Retour à l'accueil
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
