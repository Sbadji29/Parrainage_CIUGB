import React, { useState, useEffect } from 'react';
import {
  Settings,
  Calendar,
  Clock,
  Mail,
  Phone,
  Save,
  CheckCircle2,
  AlertCircle,
  Shield,
  LogOut,
  RefreshCw,
  Globe,
} from 'lucide-react';
import { AdminLayout } from '../../components/AdminLayout';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { configService, PublicConfigResponse } from '../../../services/configService';
import { authService } from '../../../services/authService';

export function AdminParametresPage() {
  const [loading, setLoading] = useState(true);
  const [savingOrientation, setSavingOrientation] = useState(false);
  const [savingProgramme, setSavingProgramme] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(
    null
  );

  // Formulaire Orientation
  const [orientationForm, setOrientationForm] = useState({
    date: '',
    heure: '10:00',
    fuseau: 'Africa/Dakar',
    countdown_actif: false,
    orientations_publiees: false,
  });

  // Formulaire Programme
  const [programmeForm, setProgrammeForm] = useState({
    nom: 'Programme de Parrainage Club Informatique UGB',
    annee: '2026',
    description: '',
    contact_email: '',
    contact_telephone: '',
  });

  const loadConfigs = async () => {
    setLoading(true);
    try {
      const res = await configService.getPublicConfig();
      setOrientationForm({
        date: res.orientation.date || '',
        heure: res.orientation.heure || '10:00',
        fuseau: res.orientation.fuseau || 'Africa/Dakar',
        countdown_actif: res.orientation.countdown_actif,
        orientations_publiees: res.orientation.orientations_publiees,
      });

      setProgrammeForm({
        nom: res.programme.nom,
        annee: res.programme.annee,
        description: res.programme.description,
        contact_email: res.programme.contact_email,
        contact_telephone: res.programme.contact_telephone,
      });
    } catch (err: any) {
      console.error('Erreur chargement paramètres :', err);
      setFeedback({ type: 'error', message: 'Erreur lors du chargement des configurations.' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadConfigs();
  }, []);

  const handleSaveOrientation = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingOrientation(true);
    setFeedback(null);
    try {
      await configService.updateOrientationConfig({
        orientation_date: orientationForm.date,
        orientation_heure: orientationForm.heure,
        orientation_fuseau: orientationForm.fuseau,
        countdown_actif: orientationForm.countdown_actif,
        orientations_publiees: orientationForm.orientations_publiees,
      });
      setFeedback({
        type: 'success',
        message: 'Paramètres du compte à rebours et des orientations enregistrés dans PostgreSQL.',
      });
    } catch (err: any) {
      setFeedback({ type: 'error', message: err.message || 'Erreur lors de l’enregistrement.' });
    } finally {
      setSavingOrientation(false);
    }
  };

  const handleSaveProgramme = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProgramme(true);
    setFeedback(null);
    try {
      await configService.updateProgrammeConfig({
        programme_nom: programmeForm.nom,
        programme_annee: programmeForm.annee,
        programme_description: programmeForm.description,
        contact_email: programmeForm.contact_email,
        contact_telephone: programmeForm.contact_telephone,
      });
      setFeedback({
        type: 'success',
        message: 'Informations du programme et contacts enregistrés dans PostgreSQL.',
      });
    } catch (err: any) {
      setFeedback({ type: 'error', message: err.message || 'Erreur lors de l’enregistrement.' });
    } finally {
      setSavingProgramme(false);
    }
  };

  return (
    <AdminLayout
      title="Paramètres de la Plateforme"
      subtitle="Configuration générale, compte à rebours et contacts officiels"
    >
      {/* Feedback */}
      {feedback && (
        <div
          className={`p-4 rounded-2xl text-xs sm:text-sm flex items-center justify-between gap-3 ${
            feedback.type === 'success'
              ? 'bg-green-50 text-green-800 border border-green-200'
              : 'bg-red-50 text-red-800 border border-red-200'
          }`}
        >
          <span>{feedback.message}</span>
          <button onClick={() => setFeedback(null)} className="p-1 hover:opacity-75">
            ✕
          </button>
        </div>
      )}

      {loading ? (
        <div className="p-16 text-center bg-white rounded-3xl border border-neutral-200">
          <div className="w-8 h-8 border-4 border-red-600 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          <p className="text-sm font-semibold text-neutral-600">Chargement des paramètres...</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Bloc 1 : Paramètres des Orientations & Compte à Rebours */}
          <div className="bg-white p-6 sm:p-8 rounded-3xl border border-neutral-200/90 shadow-xs space-y-6">
            <div className="flex items-center gap-3 border-b pb-4">
              <div className="w-10 h-10 rounded-xl bg-red-50 text-red-600 flex items-center justify-center">
                <Clock className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-neutral-900">Paramètres des Orientations</h3>
                <p className="text-xs text-neutral-500">
                  Gérer la date cible, le fuseau horaire et les états de publication
                </p>
              </div>
            </div>

            <form onSubmit={handleSaveOrientation} className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="param-date" className="text-xs font-bold text-neutral-800 uppercase tracking-wider">
                    Date prévue
                  </Label>
                  <Input
                    id="param-date"
                    type="date"
                    value={orientationForm.date}
                    onChange={(e) => setOrientationForm({ ...orientationForm, date: e.target.value })}
                    className="h-11 rounded-xl"
                    required={orientationForm.countdown_actif}
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="param-time" className="text-xs font-bold text-neutral-800 uppercase tracking-wider">
                    Heure prévue
                  </Label>
                  <Input
                    id="param-time"
                    type="time"
                    value={orientationForm.heure}
                    onChange={(e) => setOrientationForm({ ...orientationForm, heure: e.target.value })}
                    className="h-11 rounded-xl"
                    required={orientationForm.countdown_actif}
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="param-tz" className="text-xs font-bold text-neutral-800 uppercase tracking-wider">
                  Fuseau horaire officiel
                </Label>
                <Input
                  id="param-tz"
                  type="text"
                  value={orientationForm.fuseau}
                  readOnly
                  className="h-11 rounded-xl bg-neutral-50"
                  required
                />
                <p className="text-[11px] text-neutral-500">
                  Par défaut <strong>Africa/Dakar</strong> (UTC+0).
                </p>
              </div>

              <div className="pt-2 space-y-3">
                <label className="flex items-center gap-3 p-3.5 rounded-xl border border-neutral-200 cursor-pointer hover:bg-neutral-50 transition-colors">
                  <input
                    type="checkbox"
                    checked={orientationForm.countdown_actif}
                    onChange={(e) =>
                      setOrientationForm({ ...orientationForm, countdown_actif: e.target.checked })
                    }
                    className="w-4 h-4 accent-red-600 rounded"
                  />
                  <div>
                    <span className="text-xs font-bold text-neutral-900 block">
                      Activer le compte à rebours dynamique
                    </span>
                    <span className="text-[11px] text-neutral-500">
                      Affiche le compte à rebours sur la page /orientations
                    </span>
                  </div>
                </label>

                <label className="flex items-center gap-3 p-3.5 rounded-xl border border-neutral-200 cursor-pointer hover:bg-neutral-50 transition-colors">
                  <input
                    type="checkbox"
                    checked={orientationForm.orientations_publiees}
                    onChange={(e) =>
                      setOrientationForm({
                        ...orientationForm,
                        orientations_publiees: e.target.checked,
                      })
                    }
                    className="w-4 h-4 accent-red-600 rounded"
                  />
                  <div>
                    <span className="text-xs font-bold text-neutral-900 block">
                      Ouvrir la publication des résultats
                    </span>
                    <span className="text-[11px] text-neutral-500">
                      Permet aux filleuls de saisir leur code et voir leur résultat
                    </span>
                  </div>
                </label>
              </div>

              <Button
                type="submit"
                disabled={savingOrientation}
                className="w-full bg-red-600 hover:bg-red-700 text-white font-bold h-11 text-xs rounded-xl"
              >
                {savingOrientation ? 'Enregistrement...' : 'Enregistrer les paramètres du compte à rebours'}
              </Button>
            </form>
          </div>

          {/* Bloc 2 : Paramètres Généraux du Programme */}
          <div className="bg-white p-6 sm:p-8 rounded-3xl border border-neutral-200/90 shadow-xs space-y-6">
            <div className="flex items-center gap-3 border-b pb-4">
              <div className="w-10 h-10 rounded-xl bg-neutral-100 text-neutral-900 flex items-center justify-center">
                <Globe className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-neutral-900">Informations du Programme</h3>
                <p className="text-xs text-neutral-500">
                  Libellés, contacts et descriptifs affichés sur le site
                </p>
              </div>
            </div>

            <form onSubmit={handleSaveProgramme} className="space-y-4">
              <div className="grid grid-cols-3 gap-3">
                <div className="col-span-2 space-y-1.5">
                  <Label htmlFor="prog-nom" className="text-xs font-bold text-neutral-800 uppercase tracking-wider">
                    Nom du programme
                  </Label>
                  <Input
                    id="prog-nom"
                    type="text"
                    value={programmeForm.nom}
                    onChange={(e) => setProgrammeForm({ ...programmeForm, nom: e.target.value })}
                    className="h-11 rounded-xl"
                    required
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="prog-annee" className="text-xs font-bold text-neutral-800 uppercase tracking-wider">
                    Année
                  </Label>
                  <Input
                    id="prog-annee"
                    type="text"
                    value={programmeForm.annee}
                    onChange={(e) => setProgrammeForm({ ...programmeForm, annee: e.target.value })}
                    className="h-11 rounded-xl font-mono text-center font-bold"
                    required
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="prog-desc" className="text-xs font-bold text-neutral-800 uppercase tracking-wider">
                  Description générale
                </Label>
                <textarea
                  id="prog-desc"
                  rows={3}
                  value={programmeForm.description}
                  onChange={(e) => setProgrammeForm({ ...programmeForm, description: e.target.value })}
                  className="w-full p-3 rounded-xl border border-neutral-200 text-xs sm:text-sm text-neutral-800"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="prog-email" className="text-xs font-bold text-neutral-800 uppercase tracking-wider">
                    Email de contact
                  </Label>
                  <Input
                    id="prog-email"
                    type="email"
                    value={programmeForm.contact_email}
                    onChange={(e) => setProgrammeForm({ ...programmeForm, contact_email: e.target.value })}
                    className="h-11 rounded-xl"
                    required
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="prog-tel" className="text-xs font-bold text-neutral-800 uppercase tracking-wider">
                    Téléphone / WhatsApp
                  </Label>
                  <Input
                    id="prog-tel"
                    type="text"
                    value={programmeForm.contact_telephone}
                    onChange={(e) => setProgrammeForm({ ...programmeForm, contact_telephone: e.target.value })}
                    className="h-11 rounded-xl"
                    required
                  />
                </div>
              </div>

              <Button
                type="submit"
                disabled={savingProgramme}
                className="w-full bg-neutral-900 hover:bg-neutral-800 text-white font-bold h-11 text-xs rounded-xl"
              >
                {savingProgramme ? 'Enregistrement...' : 'Enregistrer les informations du programme'}
              </Button>
            </form>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
