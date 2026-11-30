import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Users, ArrowRight, AlertCircle, CheckCircle2, Shield, Info, Heart } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { parrainService } from '../../services/parrainService';

export function DevenirParrainPage() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    prenom: '',
    nom: '',
    email: '',
    telephone: '',
    formation: '',
    niveau_etude: 'Licence 2',
    ufr: 'UFR SAT (Sciences Appliquées et de Technologie)',
  });

  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});

  const studyLevels = [
    'Licence 2',
    'Licence 3',
    'Master 1',
    'Master 2'
  ];

  const ufrList = [
    'Département d Informatique',
    'Département de Mathématiques',
    'Département de Physique'

  ];

  const validate = () => {
    const errors: Record<string, string> = {};

    if (!formData.prenom.trim()) {
      errors.prenom = 'Le prénom est obligatoire.';
    }
    if (!formData.nom.trim()) {
      errors.nom = 'Le nom de famille est obligatoire.';
    }
    if (!formData.email.trim()) {
      errors.email = 'L’adresse e-mail est obligatoire.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      errors.email = 'Veuillez saisir une adresse e-mail valide.';
    }
    if (!formData.telephone.trim()) {
      errors.telephone = 'Le numéro de téléphone / WhatsApp est obligatoire.';
    } else if (formData.telephone.replace(/\D/g, '').length < 8) {
      errors.telephone = 'Numéro de téléphone incomplet (min 8 chiffres).';
    }
    if (!formData.formation.trim()) {
      errors.formation = 'La filière ou formation suivie est obligatoire.';
    }
    if (!formData.niveau_etude) {
      errors.niveau_etude = 'Le niveau d’étude est obligatoire.';
    }
    if (!formData.ufr) {
      errors.ufr = 'Le département ou UFR est obligatoire.';
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    if (!validate()) {
      return;
    }

    setLoading(true);

    try {
      const response = await parrainService.register({
        prenom: formData.prenom.trim(),
        nom: formData.nom.trim(),
        email: formData.email.trim(),
        telephone: formData.telephone.trim(),
        formation: formData.formation.trim(),
        niveau_etude: formData.niveau_etude,
        ufr: formData.ufr,
      });

      // Redirection vers confirmation
      navigate('/confirmation', {
        state: {
          type: 'parrain',
          prenom: response.parrain.prenom,
          nom: response.parrain.nom,
          formation: response.parrain.formation,
          niveau_etude: response.parrain.niveau_etude,
          email: response.parrain.email,
        },
      });
    } catch (err: any) {
      console.error('Erreur inscription parrain :', err);
      setErrorMessage(
        err.message || 'Une erreur est survenue lors de l’inscription. Veuillez vérifier vos données.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-neutral-50/70 py-12 sm:py-16">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-2xl">
        {/* En-tête */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-neutral-900 text-white text-xs font-bold uppercase tracking-wider mb-3">
            <Users className="w-4 h-4 text-red-500" />
            Étudiants de l'UGB
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-neutral-900 tracking-tight">
            Devenir Parrain 2026
          </h1>
          <p className="text-neutral-600 text-sm sm:text-base mt-2">
            Partage ton vécu académique et aide un nouveau bachelier à réussir son intégration à Sanar.
          </p>
        </div>

        {/* Formulaire */}
        <div className="bg-white p-6 sm:p-10 rounded-3xl border border-neutral-200/90 shadow-xl shadow-neutral-950/5">
          {errorMessage && (
            <div className="mb-6 p-4 rounded-2xl bg-red-50 border border-red-200 text-red-800 text-sm flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold">Erreur d'inscription</p>
                <p className="text-xs text-red-700 mt-0.5">{errorMessage}</p>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Prénom & Nom */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="parrain-prenom" className="text-xs font-bold text-neutral-800 uppercase tracking-wider">
                  Prénom <span className="text-red-600">*</span>
                </Label>
                <Input
                  id="parrain-prenom"
                  type="text"
                  placeholder="Ex: Fatou"
                  value={formData.prenom}
                  onChange={(e) => setFormData({ ...formData, prenom: e.target.value })}
                  className={`h-11 rounded-xl ${validationErrors.prenom ? 'border-red-500 ring-1 ring-red-500' : ''}`}
                  disabled={loading}
                  required
                />
                {validationErrors.prenom && (
                  <p className="text-[11px] text-red-600 font-medium">{validationErrors.prenom}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="parrain-nom" className="text-xs font-bold text-neutral-800 uppercase tracking-wider">
                  Nom <span className="text-red-600">*</span>
                </Label>
                <Input
                  id="parrain-nom"
                  type="text"
                  placeholder="Ex: Ndiaye"
                  value={formData.nom}
                  onChange={(e) => setFormData({ ...formData, nom: e.target.value })}
                  className={`h-11 rounded-xl ${validationErrors.nom ? 'border-red-500 ring-1 ring-red-500' : ''}`}
                  disabled={loading}
                  required
                />
                {validationErrors.nom && (
                  <p className="text-[11px] text-red-600 font-medium">{validationErrors.nom}</p>
                )}
              </div>
            </div>

            {/* Email */}
            <div className="space-y-1.5">
              <Label htmlFor="parrain-email" className="text-xs font-bold text-neutral-800 uppercase tracking-wider">
                Adresse e-mail institutionnelle ou personnelle <span className="text-red-600">*</span>
              </Label>
              <Input
                id="parrain-email"
                type="email"
                placeholder="Ex: fatou.ndiaye@ugb.edu.sn"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className={`h-11 rounded-xl ${validationErrors.email ? 'border-red-500 ring-1 ring-red-500' : ''}`}
                disabled={loading}
                required
              />
              {validationErrors.email && (
                <p className="text-[11px] text-red-600 font-medium">{validationErrors.email}</p>
              )}
            </div>

            {/* Téléphone / WhatsApp */}
            <div className="space-y-1.5">
              <Label htmlFor="parrain-telephone" className="text-xs font-bold text-neutral-800 uppercase tracking-wider">
                Numéro Téléphone / WhatsApp <span className="text-red-600">*</span>
              </Label>
              <Input
                id="parrain-telephone"
                type="tel"
                placeholder="Ex: +221 78 987 65 43"
                value={formData.telephone}
                onChange={(e) => setFormData({ ...formData, telephone: e.target.value })}
                className={`h-11 rounded-xl ${validationErrors.telephone ? 'border-red-500 ring-1 ring-red-500' : ''}`}
                disabled={loading}
                required
              />
              {validationErrors.telephone && (
                <p className="text-[11px] text-red-600 font-medium">{validationErrors.telephone}</p>
              )}
            </div>

            {/* Formation / Filière */}
            <div className="space-y-1.5">
              <Label htmlFor="parrain-formation" className="text-xs font-bold text-neutral-800 uppercase tracking-wider">
                Filière ou formation suivie <span className="text-red-600">*</span>
              </Label>
              <Input
                id="parrain-formation"
                type="text"
                placeholder="Ex: Licence Informatique, MASS L3, Mathématiques, Génie Logiciel..."
                value={formData.formation}
                onChange={(e) => setFormData({ ...formData, formation: e.target.value })}
                className={`h-11 rounded-xl ${validationErrors.formation ? 'border-red-500 ring-1 ring-red-500' : ''}`}
                disabled={loading}
                required
              />
              {validationErrors.formation && (
                <p className="text-[11px] text-red-600 font-medium">{validationErrors.formation}</p>
              )}
            </div>

            {/* Niveau d'étude */}
            <div className="space-y-1.5">
              <Label htmlFor="parrain-niveau" className="text-xs font-bold text-neutral-800 uppercase tracking-wider">
                Niveau d'étude actuel <span className="text-red-600">*</span>
              </Label>
              <select
                id="parrain-niveau"
                value={formData.niveau_etude}
                onChange={(e) => setFormData({ ...formData, niveau_etude: e.target.value })}
                className="w-full h-11 px-3.5 rounded-xl border border-neutral-200 bg-white text-sm font-medium text-neutral-800 focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500"
                disabled={loading}
              >
                {studyLevels.map((lvl) => (
                  <option key={lvl} value={lvl}>
                    {lvl}
                  </option>
                ))}
              </select>
            </div>

            {/* Département / UFR */}
            <div className="space-y-1.5">
              <Label htmlFor="parrain-ufr" className="text-xs font-bold text-neutral-800 uppercase tracking-wider">
                Département / UFR <span className="text-red-600">*</span>
              </Label>
              <select
                id="parrain-ufr"
                value={formData.ufr}
                onChange={(e) => setFormData({ ...formData, ufr: e.target.value })}
                className="w-full h-11 px-3.5 rounded-xl border border-neutral-200 bg-white text-sm font-medium text-neutral-800 focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500"
                disabled={loading}
              >
                {ufrList.map((ufr) => (
                  <option key={ufr} value={ufr}>
                    {ufr}
                  </option>
                ))}
              </select>
            </div>

            {/* Engagement */}
            <div className="p-3.5 rounded-xl bg-neutral-100 border border-neutral-200/80 text-xs text-neutral-600 flex items-start gap-2.5">
              <Heart className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
              <span>
                En t'inscrivant, tu t'engages bénévolement à consacrer un peu de ton temps pour accueillir, conseiller et guider un ou plusieurs nouveaux arrivants dans leur cursus.
              </span>
            </div>

            {/* Bouton de soumission */}
            <Button
              type="submit"
              size="lg"
              disabled={loading}
              className="w-full bg-neutral-900 hover:bg-neutral-800 text-white font-bold h-12 text-base rounded-xl shadow-md transition-all"
            >
              {loading ? (
                <span className="flex items-center gap-2">
                  <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Validation en cours...
                </span>
              ) : (
                <span className="flex items-center justify-center gap-2">
                  Confirmer mon engagement de Parrain
                  <ArrowRight className="w-4 h-4" />
                </span>
              )}
            </Button>
          </form>
        </div>

        <div className="text-center mt-6 text-xs text-neutral-500">
          Tu es un nouveau bachelier ?{' '}
          <Link to="/devenir-filleul" className="text-red-600 font-bold hover:underline">
            Inscris-toi comme filleul
          </Link>
        </div>
      </div>
    </div>
  );
}
