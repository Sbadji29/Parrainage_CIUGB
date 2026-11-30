import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { UserCheck, ArrowRight, AlertCircle, CheckCircle2, Shield, Info, Sparkles } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { filleulService } from '../../services/filleulService';

export function DevenirFilleulPage() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    prenom: '',
    nom: '',
    email: '',
    telephone: '',
    sexe: '',
    filiere: 'MASS' as 'MASS' | 'MPI',
  });

  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});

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
    if (!formData.filiere || !['MASS', 'MPI'].includes(formData.filiere)) {
      errors.filiere = 'Veuillez sélectionner votre filière (MASS ou MPI).';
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
      const response = await filleulService.register({
        prenom: formData.prenom.trim(),
        nom: formData.nom.trim(),
        email: formData.email.trim(),
        telephone: formData.telephone.trim(),
        sexe: formData.sexe || undefined,
        filiere: formData.filiere,
      });

      // Redirection vers la page de confirmation avec les détails
      navigate('/confirmation', {
        state: {
          type: 'filleul',
          prenom: response.filleul.prenom,
          nom: response.filleul.nom,
          filiere: response.filleul.filiere,
          code_consultation: response.filleul.code_consultation,
          email: response.filleul.email,
        },
      });
    } catch (err: any) {
      console.error('Erreur inscription filleul :', err);
      setErrorMessage(
        err.message || 'Une erreur est survenue lors de l’inscription. Veuillez réessayer.'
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
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-100 text-red-700 text-xs font-bold uppercase tracking-wider mb-3">
            <UserCheck className="w-4 h-4" />
            Nouveaux Bacheliers 2026
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-neutral-900 tracking-tight">
            Inscription au Parrainage
          </h1>
          <p className="text-neutral-600 text-sm sm:text-base mt-2">
            Remplis ce formulaire pour être mis en relation avec un parrain de ta filière à l'UGB.
          </p>
        </div>

        {/* Formulaire */}
        <div className="bg-white p-6 sm:p-10 rounded-3xl border border-neutral-200/90 shadow-xl shadow-red-950/5">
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
                <Label htmlFor="prenom" className="text-xs font-bold text-neutral-800 uppercase tracking-wider">
                  Prénom <span className="text-red-600">*</span>
                </Label>
                <Input
                  id="prenom"
                  type="text"
                  placeholder="Ex: Cheikh Tidiane"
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
                <Label htmlFor="nom" className="text-xs font-bold text-neutral-800 uppercase tracking-wider">
                  Nom <span className="text-red-600">*</span>
                </Label>
                <Input
                  id="nom"
                  type="text"
                  placeholder="Ex: Diop"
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
              <Label htmlFor="email" className="text-xs font-bold text-neutral-800 uppercase tracking-wider">
                Adresse e-mail <span className="text-red-600">*</span>
              </Label>
              <Input
                id="email"
                type="email"
                placeholder="Ex: cheikh.diop@ugb.edu.sn ou email personnel"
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
              <Label htmlFor="telephone" className="text-xs font-bold text-neutral-800 uppercase tracking-wider">
                Téléphone / WhatsApp <span className="text-red-600">*</span>
              </Label>
              <Input
                id="telephone"
                type="tel"
                placeholder="Ex: +221 77 123 45 67 ou 771234567"
                value={formData.telephone}
                onChange={(e) => setFormData({ ...formData, telephone: e.target.value })}
                className={`h-11 rounded-xl ${validationErrors.telephone ? 'border-red-500 ring-1 ring-red-500' : ''}`}
                disabled={loading}
                required
              />
              {validationErrors.telephone && (
                <p className="text-[11px] text-red-600 font-medium">{validationErrors.telephone}</p>
              )}
              <p className="text-[11px] text-neutral-500">
                Utilisé pour la mise en contact directe avec ton parrain.
              </p>
            </div>

            {/* Sexe (facultatif) */}
            <div className="space-y-1.5">
              <Label className="text-xs font-bold text-neutral-800 uppercase tracking-wider">
                Sexe <span className="text-neutral-400 font-normal">(Facultatif)</span>
              </Label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, sexe: 'M' })}
                  className={`h-11 rounded-xl text-sm font-semibold border transition-all ${
                    formData.sexe === 'M'
                      ? 'border-red-600 bg-red-50 text-red-700'
                      : 'border-neutral-200 hover:border-neutral-300 text-neutral-700'
                  }`}
                >
                  Masculin
                </button>
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, sexe: 'F' })}
                  className={`h-11 rounded-xl text-sm font-semibold border transition-all ${
                    formData.sexe === 'F'
                      ? 'border-red-600 bg-red-50 text-red-700'
                      : 'border-neutral-200 hover:border-neutral-300 text-neutral-700'
                  }`}
                >
                  Féminin
                </button>
              </div>
            </div>

            {/* Filière (MASS ou MPI uniquement) */}
            <div className="space-y-2 pt-1">
              <Label className="text-xs font-bold text-neutral-800 uppercase tracking-wider">
                Filière d'orientation à l'UFR SAT <span className="text-red-600">*</span>
              </Label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div
                  onClick={() => setFormData({ ...formData, filiere: 'MASS' })}
                  className={`cursor-pointer p-4 rounded-2xl border-2 transition-all ${
                    formData.filiere === 'MASS'
                      ? 'border-red-600 bg-red-50/50 shadow-xs'
                      : 'border-neutral-200 hover:border-neutral-300'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-bold text-base text-neutral-900">MASS</span>
                    <input
                      type="radio"
                      name="filiere"
                      value="MASS"
                      checked={formData.filiere === 'MASS'}
                      onChange={() => setFormData({ ...formData, filiere: 'MASS' })}
                      className="accent-red-600"
                    />
                  </div>
                  <p className="text-xs text-neutral-600 leading-snug">
                    Mathématiques Appliquées & Sciences Sociales
                  </p>
                </div>

                <div
                  onClick={() => setFormData({ ...formData, filiere: 'MPI' })}
                  className={`cursor-pointer p-4 rounded-2xl border-2 transition-all ${
                    formData.filiere === 'MPI'
                      ? 'border-red-600 bg-red-50/50 shadow-xs'
                      : 'border-neutral-200 hover:border-neutral-300'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-bold text-base text-neutral-900">MPI</span>
                    <input
                      type="radio"
                      name="filiere"
                      value="MPI"
                      checked={formData.filiere === 'MPI'}
                      onChange={() => setFormData({ ...formData, filiere: 'MPI' })}
                      className="accent-red-600"
                    />
                  </div>
                  <p className="text-xs text-neutral-600 leading-snug">
                    Mathématiques, Physique & Informatique
                  </p>
                </div>
              </div>
              {validationErrors.filiere && (
                <p className="text-[11px] text-red-600 font-medium">{validationErrors.filiere}</p>
              )}
            </div>

            {/* Note informative code consultation */}
            <div className="p-3.5 rounded-xl bg-neutral-100 border border-neutral-200/80 text-xs text-neutral-600 flex items-start gap-2.5">
              <Info className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
              <span>
                Dès la validation, un <strong>code unique de consultation</strong> te sera attribué. Conserve-le précieusement pour découvrir ton résultat lors de la publication officielle.
              </span>
            </div>

            {/* Bouton de soumission */}
            <Button
              type="submit"
              size="lg"
              disabled={loading}
              className="w-full bg-red-600 hover:bg-red-700 text-white font-bold h-12 text-base rounded-xl shadow-md shadow-red-950/10"
            >
              {loading ? (
                <span className="flex items-center gap-2">
                  <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Enregistrement en cours...
                </span>
              ) : (
                <span className="flex items-center justify-center gap-2">
                  Valider mon inscription
                  <ArrowRight className="w-4 h-4" />
                </span>
              )}
            </Button>
          </form>
        </div>

        <div className="text-center mt-6 text-xs text-neutral-500">
          Tu es déjà étudiant à l'UGB et tu souhaites parrainer ?{' '}
          <Link to="/devenir-parrain" className="text-red-600 font-bold hover:underline">
            Inscris-toi comme parrain
          </Link>
        </div>
      </div>
    </div>
  );
}
