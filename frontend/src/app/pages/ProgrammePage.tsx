import { Link } from 'react-router-dom';
import {
  BookOpen,
  Calendar,
  CheckCircle,
  Compass,
  Heart,
  Laptop,
  GraduationCap,
  Sparkles,
  Target,
  Users,
  UserCheck,
  ArrowRight,
} from 'lucide-react';
import { Button } from '../components/ui/button';

export function ProgrammePage() {
  const steps = [
    {
      period: 'Phase 1 • Inscriptions',
      title: 'Mobilisation des Parrains et Filleuls',
      desc: 'Ouverture de la plateforme en ligne. Inscription de tous les nouveaux bacheliers orientés en MASS et MPI, et recrutement des parrains volontaires (L2 à Master2).',
      icon: Users,
    },
    {
      period: 'Phase 2 • Commission d’attribution',
      title: 'Appariement Pédagogique Harmonisé',
      desc: 'La commission du Club Informatique étudie les profils et procède à l’affectation personnalisée selon les filières, spécialités et disponibilités.',
      icon: Compass,
    },
    {
      period: 'Phase 3 • Publication Officielle',
      title: 'Levée du Compte à Rebours & Révélation',
      desc: 'Publication en ligne. Chaque filleul utilise son code unique pour découvrir l’identité de son parrain et entrer immédiatement en contact avec lui.',
      icon: Calendar,
    },
    {
      period: 'Phase 4 • Journée d’Accueil & Ateliers',
      title: 'Séance d’Immersion à Sanar',
      desc: 'Rencontre physique sur le campus, remise des guides de survie universitaire, installation des outils de développement et premiers ateliers d’algorithmique.',
      icon: Laptop,
    },
  ];

  return (
    <div className="min-h-screen bg-white py-12 sm:py-16">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-5xl space-y-16">
        {/* En-tête */}
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-100 text-red-700 text-xs font-bold uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5" />
            Programme Officiel 2026
          </div>
          <h1 className="text-3xl sm:text-5xl font-black text-neutral-900 tracking-tight leading-tight">
            Le Programme de Parrainage du Club Informatique UGB
          </h1>
          <p className="text-neutral-600 text-base sm:text-lg leading-relaxed">
            Une initiative solidaire, fraternelle et bénévole pour garantir la réussite académique et l’épanouissement personnel des nouveaux étudiants orientés à l’UFR SAT.
          </p>
        </div>

        {/* 3 Grands Piliers */}
        <div className="grid md:grid-cols-3 gap-6">
          <div className="p-8 rounded-3xl bg-neutral-50 border border-neutral-200/80 space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-red-600 text-white flex items-center justify-center font-bold">
              01
            </div>
            <h3 className="text-xl font-bold text-neutral-900">Mentor Académique</h3>
            <p className="text-sm text-neutral-600 leading-relaxed">
              Transmission des méthodes de travail universitaire : prise de notes efficace, préparation des TD et examens, gestion du temps et entraide continue.
            </p>
          </div>

          <div className="p-8 rounded-3xl bg-neutral-50 border border-neutral-200/80 space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-neutral-900 text-white flex items-center justify-center font-bold">
              02
            </div>
            <h3 className="text-xl font-bold text-neutral-900">Booster Technique</h3>
            <p className="text-sm text-neutral-600 leading-relaxed">
              Accès prioritaire aux ateliers d’initiation à codeblocks, Git, la programmation C/C++, et aux sessions de soutien algorithmique organisées par le Club Informatique.
            </p>
          </div>

          <div className="p-8 rounded-3xl bg-neutral-50 border border-neutral-200/80 space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-red-600 text-white flex items-center justify-center font-bold">
              03
            </div>
            <h3 className="text-xl font-bold text-neutral-900">Fraternité Sanaroise</h3>
            <p className="text-sm text-neutral-600 leading-relaxed">
              Découvrir la vie au village, les coutumes de Sanar, les bibliothèques, les restaurants universitaires et s'intégrer dans une véritable famille bienveillante.
            </p>
          </div>
        </div>

        {/* Calendrier et Déroulement */}
        <div className="space-y-8">
          <div className="text-center max-w-2xl mx-auto">
            <span className="text-xs font-bold uppercase tracking-wider text-red-600 bg-red-50 px-3 py-1 rounded-full">
              Feuille de Route
            </span>
            <h2 className="text-3xl font-extrabold text-neutral-900 mt-2">
              Les 4 Étapes du Programme 2026
            </h2>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            {steps.map((st, idx) => {
              const Icon = st.icon;
              return (
                <div key={idx} className="p-6 sm:p-8 rounded-3xl bg-white border border-neutral-200 shadow-xs flex items-start gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center shrink-0">
                    <Icon className="w-6 h-6" />
                  </div>
                  <div className="space-y-1.5">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-red-600">
                      {st.period}
                    </span>
                    <h3 className="text-lg font-bold text-neutral-900">{st.title}</h3>
                    <p className="text-xs sm:text-sm text-neutral-600 leading-relaxed">{st.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Charte & Engagements */}
        <div className="p-8 sm:p-12 rounded-3xl bg-neutral-950 text-white space-y-8">
          <div className="max-w-2xl">
            <span className="text-xs font-bold uppercase tracking-wider text-red-400">
              Charte de Confiance
            </span>
            <h2 className="text-2xl sm:text-3xl font-black mt-1">
              Engagements Réciproques Parrain / Filleul
            </h2>
            <p className="text-sm text-neutral-400 mt-2">
              Le parrainage repose sur le respect, la disponibilité bénévole et l’entraide sincère.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8 pt-2">
            <div className="space-y-3">
              <h4 className="text-base font-bold text-red-400 flex items-center gap-2">
                <CheckCircle className="w-5 h-5 text-red-500" />
                Rôle du Parrain
              </h4>
              <ul className="space-y-2 text-xs sm:text-sm text-neutral-300">
                <li>• Être à l'écoute et bienveillant envers son filleul.</li>
                <li>• Partager ses cours, annales d'examens et fiches méthodologiques.</li>
                <li>• Expliquer le fonctionnement des crédits, amphis et TD.</li>
                <li>• Respecter la confidentialité des échanges.</li>
              </ul>
            </div>

            <div className="space-y-3">
              <h4 className="text-base font-bold text-red-400 flex items-center gap-2">
                <CheckCircle className="w-5 h-5 text-red-500" />
                Rôle du Filleul
              </h4>
              <ul className="space-y-2 text-xs sm:text-sm text-neutral-300">
                <li>• Respecter le temps et les impératifs d'étude de son parrain.</li>
                <li>• Poser ses questions sans hésiter et communiquer régulièrement.</li>
                <li>• Participer activement aux séances de travail et ateliers du club.</li>
                <li>• S'engager plus tard à parrainer les promotions suivantes !</li>
              </ul>
            </div>
          </div>

          <div className="pt-4 border-t border-neutral-800 flex flex-col sm:flex-row items-center gap-4">
            <Link to="/devenir-filleul" className="w-full sm:w-auto">
              <Button size="lg" className="w-full bg-red-600 hover:bg-red-700 text-white font-bold text-sm">
                <UserCheck className="w-4 h-4 mr-2" />
                S'inscrire comme Filleul (Bachelier)
              </Button>
            </Link>

            <Link to="/devenir-parrain" className="w-full sm:w-auto">
              <Button
                size="lg"
                variant="outline"
                className="w-full border-neutral-700 bg-neutral-900 text-neutral-200 hover:bg-neutral-800 text-sm"
              >
                <Users className="w-4 h-4 mr-2 text-red-400" />
                S'inscrire comme Parrain (Étudiant)
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
