import { useState, useEffect, useCallback } from 'react';
import {
  Compass,
  Search,
  KeyRound,
  AlertCircle,
  CheckCircle2,
  Clock,
  Calendar,
  Lock,
  RefreshCw,
  Sparkles,
  User,
  GraduationCap,
} from 'lucide-react';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Countdown } from '../components/Countdown';
import {
  orientationService,
  OrientationConfig,
  OrientationConsultResponse,
} from '../../services/orientationService';

export function OrientationsPage() {
  const [config, setConfig] = useState<OrientationConfig | null>(null);
  const [loadingConfig, setLoadingConfig] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Formulaire de consultation
  const [code, setCode] = useState('');
  const [searching, setSearching] = useState(false);
  const [searchResponse, setSearchResponse] = useState<OrientationConsultResponse | null>(null);
  const [serverError, setServerError] = useState('');

  // Charger la configuration serveur
  const fetchConfig = useCallback(async (manualRefresh = false) => {
    if (manualRefresh) setRefreshing(true);
    try {
      const res = await orientationService.getConfig();
      setConfig(res.config);
      setServerError('');
    } catch (err: any) {
      console.error('Erreur chargement config orientation :', err);
      setServerError('Impossible de joindre le serveur pour vérifier l’état des orientations.');
    } finally {
      setLoadingConfig(false);
      if (manualRefresh) setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchConfig();
    // Le serveur est interrogé périodiquement : si la commission publie les résultats
    // après l'échéance, la page se met à jour sans obliger le visiteur à recharger.
    const refreshInterval = window.setInterval(() => fetchConfig(), 30000);
    return () => window.clearInterval(refreshInterval);
  }, [fetchConfig]);

  const handleConsult = async (e: React.FormEvent) => {
    e.preventDefault();
    setServerError('');
    setSearchResponse(null);

    const cleanCode = code.trim().toUpperCase();
    if (!cleanCode) {
      setServerError('Veuillez entrer votre code de consultation.');
      return;
    }

    setSearching(true);

    try {
      const res = await orientationService.consultByCode(cleanCode);
      setSearchResponse(res);
    } catch (err: any) {
      console.error('Erreur consultation code :', err);
      if (err.status === 404) {
        setSearchResponse({
          success: false,
          status_code: 'NOT_FOUND',
          message: 'Code introuvable. Veuillez vérifier votre saisie.',
        });
      } else if (err.status === 403) {
        setSearchResponse({
          success: false,
          status_code: 'NOT_PUBLISHED',
          message:
            'Les résultats ne sont pas encore ouverts à la consultation. Merci de patienter.',
        });
      } else {
        setServerError(
          err.message || 'Une erreur serveur est survenue lors de la vérification de votre code.'
        );
      }
    } finally {
      setSearching(false);
    }
  };

  const isAccessible = config?.is_accessible ?? false;

  return (
    <div className="min-h-screen bg-neutral-50/70 py-12 sm:py-16">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-3xl">
        {/* En-tête de la page */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-100 text-red-700 text-xs font-bold uppercase tracking-wider mb-3">
            <Compass className="w-4 h-4" />
            Espace Orientations 2026
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-neutral-900 tracking-tight">
            Consultation des Orientations & Parrains
          </h1>
          <p className="text-neutral-600 text-sm sm:text-base mt-2">
            Plateforme officielle de publication pour les bacheliers orientés en MASS et MPI.
          </p>
        </div>

        {loadingConfig ? (
          <div className="bg-white p-12 rounded-3xl border border-neutral-200 text-center shadow-md">
            <div className="w-8 h-8 border-4 border-red-600 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
            <p className="text-sm font-semibold text-neutral-600">
              Synchronisation avec le serveur du Club Informatique...
            </p>
          </div>
        ) : (
          <div className="space-y-8">
            {/* ===================== ÉTAT 1 : AVANT LA PUBLICATION ===================== */}
            {!isAccessible && (
              <div className="space-y-6">
                {/* Compte à rebours dynamique */}
                <Countdown
                  targetDate={config?.orientation_date}
                  targetTime={config?.orientation_heure}
                  timezone={config?.orientation_fuseau || 'Africa/Dakar'}
                  isActive={config?.countdown_actif ?? true}
                  onTargetReached={fetchConfig}
                />

                {/* Bannière explicative d'attente */}
                <div className="p-8 rounded-3xl bg-neutral-900 text-white border border-neutral-800 text-center space-y-4 shadow-xl">
                  <div className="w-14 h-14 rounded-2xl bg-neutral-800 text-red-400 mx-auto flex items-center justify-center">
                    <Lock className="w-7 h-7" />
                  </div>

                  <div>
                    <h3 className="text-xl sm:text-2xl font-bold text-white">
                      Les résultats ne sont pas encore publiés
                    </h3>
                    <p className="text-sm text-neutral-300 max-w-lg mx-auto mt-2 leading-relaxed">
                      La commission d’attribution du Club Informatique UGB finalise actuellement les appariements pédagogiques entre les nouveaux bacheliers et les parrains.
                    </p>
                  </div>

                  <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
                    <button
                      onClick={() => {
                        fetchConfig(true);
                      }}
                      disabled={refreshing}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-xs font-semibold text-neutral-200 transition-colors"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
                      <span>Actualiser l'état</span>
                    </button>
                  </div>

                  <p className="text-xs text-neutral-400">
                    💡 Reviens à la date et heure indiquées avec ton code unique remis lors de ton inscription.
                  </p>
                </div>
              </div>
            )}

            {/* ===================== ÉTAT 2 : APRÈS LA PUBLICATION ===================== */}
            {isAccessible && (
              <div className="bg-white p-6 sm:p-10 rounded-3xl border border-neutral-200/90 shadow-xl shadow-red-950/5 space-y-8">
                <div className="border-b border-neutral-200 pb-6 text-center">
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-green-100 text-green-800 text-xs font-bold uppercase tracking-wider mb-2">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Publication Ouverte
                  </div>
                  <h2 className="text-2xl sm:text-3xl font-bold text-neutral-900">
                    Consulter mon résultat d'orientation
                  </h2>
                  <p className="text-sm text-neutral-600 mt-1">
                    Saisis ton code unique de consultation reçu lors de ton inscription en ligne.
                  </p>
                </div>

                {/* Formulaire de recherche */}
                <form onSubmit={handleConsult} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="search-code" className="text-xs font-bold text-neutral-800 uppercase tracking-wider">
                      Code de consultation
                    </Label>
                    <div className="flex flex-col sm:flex-row gap-3">
                      <div className="relative flex-1">
                        <KeyRound className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
                        <Input
                          id="search-code"
                          type="text"
                          placeholder="Ex: UGB26-MASS-XXXX ou UGB26-MPI-XXXX"
                          value={code}
                          onChange={(e) => setCode(e.target.value.toUpperCase())}
                          className="h-12 pl-10 font-mono text-base tracking-wider uppercase rounded-xl"
                          disabled={searching}
                          required
                        />
                      </div>
                      <Button
                        type="submit"
                        disabled={searching || !code.trim()}
                        className="bg-red-600 hover:bg-red-700 text-white font-bold h-12 px-6 rounded-xl shrink-0"
                      >
                        {searching ? (
                          <span className="flex items-center gap-2">
                            <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                            Recherche...
                          </span>
                        ) : (
                          <span className="flex items-center gap-2">
                            <Search className="w-4 h-4" />
                            Consulter
                          </span>
                        )}
                      </Button>
                    </div>
                  </div>
                </form>

                {/* Erreur serveur */}
                {serverError && (
                  <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-800 text-sm flex items-start gap-3">
                    <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold">Erreur de communication</p>
                      <p className="text-xs text-red-700 mt-0.5">{serverError}</p>
                    </div>
                  </div>
                )}

                {/* ================= ÉTAT A : CODE INTROUVABLE ================= */}
                {searchResponse?.status_code === 'NOT_FOUND' && (
                  <div className="p-6 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 space-y-2">
                    <div className="flex items-center gap-2 font-bold text-base text-amber-900">
                      <AlertCircle className="w-5 h-5 text-amber-600 shrink-0" />
                      Code de consultation introuvable
                    </div>
                    <p className="text-xs sm:text-sm text-amber-800 leading-relaxed">
                      Aucun bachelier n'est enregistré avec le code <strong>{code}</strong>. Veuillez vérifier que vous n'avez pas commis d'erreur de frappe ou contactez l'équipe du Club Informatique.
                    </p>
                  </div>
                )}

                {/* ================= ÉTAT B : RÉSULTAT EN COURS (PENDING) ================= */}
                {searchResponse?.status_code === 'PENDING' && (
                  <div className="p-6 rounded-2xl bg-neutral-100 border border-neutral-300 text-neutral-800 space-y-3">
                    <div className="flex items-center gap-2 font-bold text-base text-neutral-900">
                      <Clock className="w-5 h-5 text-red-600 shrink-0" />
                      Résultat en cours de finalisation
                    </div>
                    <p className="text-xs sm:text-sm text-neutral-700 leading-relaxed">
                      Bonjour <strong>{searchResponse.data?.prenom} {searchResponse.data?.nom}</strong> (Filière {searchResponse.data?.filiere}).
                      Votre inscription est bien validée, mais votre parrain attitré est en cours d'affectation par la commission. Veuillez vous reconnecter d'ici peu.
                    </p>
                  </div>
                )}

                {/* ================= ÉTAT C : RÉSULTAT PUBLIÉ ================= */}
                {searchResponse?.status_code === 'PUBLISHED' && searchResponse.data && (
                  <div className="p-6 sm:p-8 rounded-3xl bg-neutral-900 text-white border border-neutral-800 space-y-6 shadow-xl animate-in fade-in duration-300">
                    <div className="flex items-center justify-between border-b border-neutral-800 pb-4">
                      <div>
                        <span className="text-[10px] uppercase tracking-wider font-bold text-red-400 bg-red-950/80 px-2.5 py-1 rounded">
                          Attribution Officielle 2026
                        </span>
                        <h3 className="text-xl sm:text-2xl font-bold text-white mt-1">
                          {searchResponse.data.prenom} {searchResponse.data.nom}
                        </h3>
                        <p className="text-xs text-neutral-400">
                          Filière : <strong className="text-white font-semibold">{searchResponse.data.filiere}</strong>
                        </p>
                      </div>
                      <div className="w-12 h-12 rounded-2xl bg-red-600/20 text-red-500 flex items-center justify-center shrink-0">
                        <GraduationCap className="w-6 h-6" />
                      </div>
                    </div>

                    <div className="space-y-3">
                      <Label className="text-xs font-bold text-neutral-400 uppercase tracking-wider">
                        Détails de ton parrainage :
                      </Label>
                      <div className="p-4 sm:p-5 rounded-2xl bg-neutral-950 border border-neutral-800 text-neutral-200 text-sm whitespace-pre-wrap leading-relaxed">
                        {searchResponse.data.resultat || 'Ton affectation au sein d’un groupe de parrainage est confirmée.'}
                      </div>
                    </div>

                    {searchResponse.data.parrain && (
                      <div className="rounded-2xl border border-red-500/30 bg-red-950/40 p-4 sm:p-5 space-y-3">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                          <div>
                            <p className="text-[10px] uppercase tracking-widest font-bold text-red-300">Ton groupe de parrainage</p>
                            <p className="text-xl font-black text-white">{searchResponse.data.groupe_code}</p>
                          </div>
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-red-500/15 text-red-200 px-3 py-1.5 text-xs font-bold">
                            <CheckCircle2 className="w-3.5 h-3.5" /> Groupe attribué
                          </span>
                        </div>
                        <div className="rounded-xl bg-neutral-950/70 border border-neutral-800 p-4">
                          <p className="text-[10px] uppercase tracking-wider text-neutral-400 font-bold mb-2">Ton parrain</p>
                          <p className="text-lg font-bold text-white">{searchResponse.data.parrain.prenom} {searchResponse.data.parrain.nom}</p>
                          <p className="text-xs text-neutral-300 mt-1">{searchResponse.data.parrain.formation} · {searchResponse.data.parrain.niveau_etude}</p>
                          <p className="text-xs text-neutral-400 mt-1">{searchResponse.data.parrain.ufr}</p>
                          <div className="mt-3 flex flex-col sm:flex-row gap-2 text-xs">
                            <a className="text-red-300 hover:text-white underline" href={`tel:${searchResponse.data.parrain.telephone}`}>{searchResponse.data.parrain.telephone}</a>
                            <a className="text-red-300 hover:text-white underline" href={`mailto:${searchResponse.data.parrain.email}`}>{searchResponse.data.parrain.email}</a>
                          </div>
                        </div>
                      </div>
                    )}

                    <div className="text-[11px] text-neutral-400 pt-2 border-t border-neutral-800/80 flex flex-col sm:flex-row items-center justify-between gap-2">
                      <span>Code : {searchResponse.data.code_consultation}</span>
                      <span>Club Informatique UGB • UFR SAT</span>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
