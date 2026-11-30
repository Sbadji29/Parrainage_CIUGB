import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  ChevronLeft,
  ChevronRight,
  UserCheck,
  Users,
  Compass,
  ArrowRight,
  BookOpen,
  CheckCircle,
  HelpCircle,
  ShieldCheck,
  Sparkles,
  Terminal,
  Calculator,
  Laptop,
  GraduationCap,
} from 'lucide-react';
import { Button } from '../components/ui/button';
import { Card, CardContent } from '../components/ui/card';
import { configService, PublicConfigResponse } from '../../services/configService';

export function LandingPage() {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [publicData, setPublicData] = useState<PublicConfigResponse | null>(null);
  const [loadingStats, setLoadingStats] = useState(true);

  // Les 3 slides obligatoires du HERO CAROUSEL
  const slides = [
    {
      id: 1,
      title: "Bienvenue à l'UGB",
      subtitle: 'Programme de Parrainage 2026',
      message: 'Ton aventure universitaire commence ici.',
      description:
        'Félicitations pour ton admission à l’Université Gaston Berger ! Le Club Informatique t’accompagne dès tes premiers pas pour réussir pleinement ta transition.',
      ctaText: 'Devenir filleul',
      ctaLink: '/devenir-filleul',
      secondaryText: 'Découvrir le programme',
      secondaryLink: '/programme',
      badge: 'Nouveaux Bacheliers 2026',
      image:
        '/assets/club3.jpeg',
    },
    {
      id: 2,
      title: 'Rejoins la communauté du Club Informatique',
      subtitle: 'Excellence & Partage',
      message: 'Apprends, partage et évolue avec une communauté passionnée.',
      description:
        'Ateliers d’algorithmique, sessions de mentorat, projets open-source et entraide permanente entre étudiants de Sanar.',
      ctaText: 'Découvrir le club',
      ctaLink: '/programme',
      secondaryText: 'Devenir parrain',
      secondaryLink: '/devenir-parrain',
      badge: 'Club Informatique UGB',
      image:
        '/assets/club2.jpeg',
    },
    {
      id: 3,
      title: 'Le parrainage, une famille au-delà des cours',
      subtitle: 'Accompagnement Fraternel',
      message: 'Trouve ton accompagnement pour réussir ton intégration universitaire.',
      description:
        'Bénéficie des conseils d’un aîné bienveillant en Licence 2, Licence 3 ou Master pour naviguer sereinement entre amphis, TD et vie au campus.',
      ctaText: 'Participer au parrainage',
      ctaLink: '/devenir-filleul',
      secondaryText: 'Consulter les orientations',
      secondaryLink: '/orientations',
      badge: 'MASS & MPI',
      image:
        '/assets/club1.jpeg',
    },
  ];

  // Gestion du défilement automatique avec pause sur interaction
  useEffect(() => {
    if (isPaused) return;
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 6000);
    return () => clearInterval(interval);
  }, [isPaused, slides.length]);

  // Récupération des statistiques réelles depuis l'API
  useEffect(() => {
    async function loadStats() {
      try {
        const res = await configService.getPublicConfig();
        setPublicData(res);
      } catch (err) {
        console.warn('Erreur chargement stats publiques :', err);
      } finally {
        setLoadingStats(false);
      }
    }
    loadStats();
  }, []);

  const nextSlide = () => {
    setIsPaused(true);
    setCurrentSlide((prev) => (prev + 1) % slides.length);
  };

  const prevSlide = () => {
    setIsPaused(true);
    setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);
  };

  const faqs = [
    {
      q: 'Qui peut s’inscrire comme filleul ?',
      a: 'Tous les nouveaux bacheliers orientés à l’UFR SAT de l’UGB dans les filières MASS (Mathématiques Appliquées et Sciences Sociales) et MPI (Mathématiques, Physique et Informatique) pour l’année universitaire 2026.',
    },
    {
      q: 'Qui peut devenir parrain ?',
      a: 'Les étudiants inscrits en Licence 2, Licence 3, ou Master à l’UGB souhaitant partager leur expérience académique et méthodologique avec les nouveaux arrivants.',
    },
    {
      q: 'Comment sont attribués les parrains ?',
      a: 'La commission du Club Informatique procède à une répartition harmonieuse selon les filières (MASS et MPI) et les affinités pédagogiques.',
    },
    {
      q: 'Le programme de parrainage est-il payant ?',
      a: 'Non, le programme est 100% gratuit, bénévole et organisé par le Club Informatique pour la communauté estudiantine de l’UGB.',
    },
    {
      q: 'À quoi sert le code unique remis lors de l’inscription ?',
      a: 'Ce code personnel permet de consulter votre résultat d’orientation et les coordonnées de votre parrain dès l’officialisation des résultats sur la plateforme.',
    },
  ];

  return (
    <div className="min-h-screen bg-white">
      {/* ===================== HERO CAROUSEL INTERACTIF ===================== */}
      <section
        className="relative overflow-hidden bg-neutral-950 text-white min-h-[580px] sm:min-h-[640px] flex items-center"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
      >
        {slides.map((slide, index) => {
          const isActive = index === currentSlide;
          return (
            <div
              key={slide.id}
              className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
                isActive ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'
              }`}
            >
              {/* Image d'arrière-plan avec overlay dégradé sombre/rouge */}
              <div
                className="absolute inset-0 bg-cover bg-center transition-transform duration-7000 ease-out transform scale-105"
                style={{ backgroundImage: `url(${slide.image})` }}
              >
                <div className="absolute inset-0 bg-gradient-to-r from-neutral-950 via-neutral-950/85 to-neutral-900/60" />
                <div className="absolute inset-0 bg-radial-at-t from-red-950/30 via-transparent to-transparent" />
              </div>

              {/* Contenu de la slide */}
              <div className="container mx-auto px-4 sm:px-6 lg:px-8 h-full flex items-center relative z-20 py-16">
                <div className="max-w-2xl space-y-6">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-600/20 border border-red-500/40 text-red-300 text-xs font-semibold tracking-wide uppercase">
                    <Sparkles className="w-3.5 h-3.5 text-red-400" />
                    <span>{slide.badge}</span>
                  </div>

                  <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black text-white tracking-tight leading-tight">
                    {slide.title}
                  </h1>

                  <p className="text-xl sm:text-2xl font-bold text-red-400 leading-snug">
                    {slide.message}
                  </p>

                  <p className="text-sm sm:text-base text-neutral-300 leading-relaxed max-w-xl">
                    {slide.description}
                  </p>

                  <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 pt-2">
                    <Link to={slide.ctaLink}>
                      <Button
                        size="lg"
                        className="w-full sm:w-auto bg-red-600 hover:bg-red-700 text-white font-bold px-8 shadow-lg shadow-red-950/50 hover:shadow-red-600/30 transition-all text-base"
                      >
                        {slide.ctaText}
                        <ArrowRight className="w-5 h-5 ml-2" />
                      </Button>
                    </Link>

                    <Link to={slide.secondaryLink}>
                      <Button
                        size="lg"
                        variant="outline"
                        className="w-full sm:w-auto border-neutral-700 bg-neutral-900/60 hover:bg-neutral-800 text-neutral-200 text-base"
                      >
                        {slide.secondaryText}
                      </Button>
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          );
        })}

        {/* Boutons Précédent / Suivant */}
        <button
          onClick={prevSlide}
          className="absolute left-3 sm:left-6 top-1/2 -translate-y-1/2 z-30 p-2.5 sm:p-3 rounded-full bg-neutral-900/70 hover:bg-red-600 text-white border border-neutral-700/80 hover:border-red-500 transition-all backdrop-blur-xs"
          aria-label="Slide précédente"
        >
          <ChevronLeft className="w-5 h-5 sm:w-6 sm:h-6" />
        </button>

        <button
          onClick={nextSlide}
          className="absolute right-3 sm:right-6 top-1/2 -translate-y-1/2 z-30 p-2.5 sm:p-3 rounded-full bg-neutral-900/70 hover:bg-red-600 text-white border border-neutral-700/80 hover:border-red-500 transition-all backdrop-blur-xs"
          aria-label="Slide suivante"
        >
          <ChevronRight className="w-5 h-5 sm:w-6 sm:h-6" />
        </button>

        {/* Indicateurs de position (Dots) */}
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-30 flex items-center gap-2.5">
          {slides.map((_, idx) => (
            <button
              key={idx}
              onClick={() => {
                setIsPaused(true);
                setCurrentSlide(idx);
              }}
              className={`h-2.5 rounded-full transition-all ${
                idx === currentSlide ? 'w-8 bg-red-600' : 'w-2.5 bg-neutral-600 hover:bg-neutral-400'
              }`}
              aria-label={`Aller au slide ${idx + 1}`}
            />
          ))}
        </div>
      </section>

      {/* ===================== BANNIÈRE D'APPEL DIRECT ===================== */}
      <section className="bg-neutral-900 text-white py-6 border-b border-neutral-800">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3 text-center md:text-left">
              <div className="w-10 h-10 rounded-full bg-red-600/20 text-red-500 flex items-center justify-center shrink-0">
                <Compass className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm font-semibold text-white">
                  Les orientations officielles 2026 sont en préparation
                </p>
                <p className="text-xs text-neutral-400">
                  Consulte le compte à rebours et prépare ton code unique d'accès.
                </p>
              </div>
            </div>

            <Link to="/orientations">
              <Button
                variant="outline"
                size="sm"
                className="border-red-500 text-red-400 hover:bg-red-600 hover:text-white transition-all text-xs font-semibold px-4"
              >
                Accéder au suivi des orientations
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* ===================== PRÉSENTATION DU PROGRAMME ===================== */}
      <section className="py-20 bg-neutral-50/60">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <span className="inline-block text-xs font-bold uppercase tracking-wider text-red-600 bg-red-100/70 px-3 py-1 rounded-full mb-3">
              Notre Mission
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-neutral-900 tracking-tight">
              Un tremplin pour réussir à l’Université Gaston Berger
            </h2>
            <p className="text-neutral-600 text-base sm:text-lg mt-4 leading-relaxed">
              Le programme de parrainage du Club Informatique UGB est conçu pour abolir l’isolement, transmettre les méthodologies de travail indispensables et créer des liens durables entre promotions.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-white p-8 rounded-3xl border border-neutral-200/80 shadow-xs hover:shadow-md transition-shadow">
              <div className="w-14 h-14 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center mb-6">
                <GraduationCap className="w-7 h-7" />
              </div>
              <h3 className="text-xl font-bold text-neutral-900 mb-3">Intégration Académique</h3>
              <p className="text-neutral-600 text-sm leading-relaxed">
                Comprendre les maquettes LMD, anticiper les premiers devoirs, s’organiser dans les révisions et maîtriser les exigences des enseignants de Sanar.
              </p>
            </div>

            <div className="bg-white p-8 rounded-3xl border border-neutral-200/80 shadow-xs hover:shadow-md transition-shadow">
              <div className="w-14 h-14 rounded-2xl bg-neutral-100 text-neutral-900 flex items-center justify-center mb-6">
                <Laptop className="w-7 h-7" />
              </div>
              <h3 className="text-xl font-bold text-neutral-900 mb-3">Ateliers Informatiques</h3>
              <p className="text-neutral-600 text-sm leading-relaxed">
                Initiation aux environnements Linux, aux bases de l’algorithmique, aux commandes fondamentales et aux outils de programmation dès les premières semaines.
              </p>
            </div>

            <div className="bg-white p-8 rounded-3xl border border-neutral-200/80 shadow-xs hover:shadow-md transition-shadow">
              <div className="w-14 h-14 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center mb-6">
                <Users className="w-7 h-7" />
              </div>
              <h3 className="text-xl font-bold text-neutral-900 mb-3">Accompagnement Humain</h3>
              <p className="text-neutral-600 text-sm leading-relaxed">
                Un aîné disponible pour répondre à tes questions sur la vie au village universitaire, la restauration, les bourses et les démarches administratives.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ===================== PRÉSENTATION DES FILIÈRES MASS & MPI ===================== */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <span className="inline-block text-xs font-bold uppercase tracking-wider text-red-600 bg-red-100/70 px-3 py-1 rounded-full mb-3">
              Filières de l’UFR SAT
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-neutral-900 tracking-tight">
              MASS & MPI : Deux voies d’excellence
            </h2>
            <p className="text-neutral-600 text-base mt-3">
              Le programme est spécialement taillé pour répondre aux défis techniques et conceptuels des filières d’informatique et de mathématiques.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8 max-w-5xl mx-auto">
            {/* Carte MASS */}
            <div className="p-8 rounded-3xl bg-neutral-900 text-white relative overflow-hidden flex flex-col justify-between">
              <div className="absolute top-0 right-0 w-36 h-36 bg-red-600/10 rounded-full blur-2xl" />
              <div>
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-red-600 text-white text-xs font-bold tracking-wide uppercase mb-4">
                  <Calculator className="w-3.5 h-3.5" />
                  Filière MASS
                </div>
                <h3 className="text-2xl font-bold text-white mb-3">
                  Mathématiques Appliquées & Sciences Sociales
                </h3>
                <p className="text-neutral-300 text-sm leading-relaxed mb-6">
                  Une formation hybride de haut niveau alliant modélisation mathématique, statistiques avancées, informatique appliquée et analyse économique et sociale.
                </p>

                <div className="space-y-2.5 text-xs text-neutral-300">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-red-400 shrink-0" />
                    <span>Algèbre linéaire, analyse et probabilités</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-red-400 shrink-0" />
                    <span>Algorithmique, bases de données et programmation Python/R</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-red-400 shrink-0" />
                    <span>Économétrie, modélisation des données et actuariat</span>
                  </div>
                </div>
              </div>

              <div className="pt-8">
                <Link to="/devenir-filleul">
                  <Button className="w-full bg-red-600 hover:bg-red-700 text-white font-bold text-sm">
                    S'inscrire en tant que Filleul MASS
                  </Button>
                </Link>
              </div>
            </div>

            {/* Carte MPI */}
            <div className="p-8 rounded-3xl bg-neutral-900 text-white relative overflow-hidden flex flex-col justify-between">
              <div className="absolute top-0 right-0 w-36 h-36 bg-red-600/10 rounded-full blur-2xl" />
              <div>
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-neutral-800 text-red-400 border border-neutral-700 text-xs font-bold tracking-wide uppercase mb-4">
                  <Terminal className="w-3.5 h-3.5" />
                  Filière MPI
                </div>
                <h3 className="text-2xl font-bold text-white mb-3">
                  Mathématiques, Physique & Informatique
                </h3>
                <p className="text-neutral-300 text-sm leading-relaxed mb-6">
                  La formation de référence pour les futurs ingénieurs logiciels, architectes systèmes, chercheurs et spécialistes des sciences computationnelles.
                </p>

                <div className="space-y-2.5 text-xs text-neutral-300">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-red-400 shrink-0" />
                    <span>Algorithmique avancée, structures de données et C/C++</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-red-400 shrink-0" />
                    <span>Mathématiques fondamentales et physique appliquée</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-red-400 shrink-0" />
                    <span>Systèmes d'exploitation, architecture des ordinateurs & réseaux</span>
                  </div>
                </div>
              </div>

              <div className="pt-8">
                <Link to="/devenir-filleul">
                  <Button className="w-full bg-red-600 hover:bg-red-700 text-white font-bold text-sm">
                    S'inscrire en tant que Filleul MPI
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===================== STATISTIQUES PUBLIQUES RÉELLES ===================== */}
      <section className="py-16 bg-neutral-950 text-white border-y border-neutral-800">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-bold uppercase tracking-wider text-red-400">
              Chiffres Clés du Programme
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white mt-1">
              Statistiques officielles en temps réel
            </h2>
            <p className="text-xs text-neutral-400 mt-1">
              Données directes et vérifiées de la base de données PostgreSQL du Club Informatique
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
            <div className="p-6 rounded-2xl bg-neutral-900 border border-neutral-800 text-center">
              <UserCheck className="w-8 h-8 text-red-500 mx-auto mb-3" />
              <div className="text-3xl sm:text-4xl font-black text-white font-mono">
                {loadingStats ? '...' : publicData?.stats.totalFilleuls ?? 0}
              </div>
              <div className="text-xs text-neutral-400 font-medium mt-1">Filleuls Inscrits</div>
            </div>

            <div className="p-6 rounded-2xl bg-neutral-900 border border-neutral-800 text-center">
              <Users className="w-8 h-8 text-neutral-300 mx-auto mb-3" />
              <div className="text-3xl sm:text-4xl font-black text-white font-mono">
                {loadingStats ? '...' : publicData?.stats.totalParrains ?? 0}
              </div>
              <div className="text-xs text-neutral-400 font-medium mt-1">Parrains Mobilisés</div>
            </div>

            <div className="p-6 rounded-2xl bg-neutral-900 border border-neutral-800 text-center">
              <Calculator className="w-8 h-8 text-red-500 mx-auto mb-3" />
              <div className="text-3xl sm:text-4xl font-black text-white font-mono">
                {loadingStats ? '...' : publicData?.stats.totalMass ?? 0}
              </div>
              <div className="text-xs text-neutral-400 font-medium mt-1">Inscrits Filière MASS</div>
            </div>

            <div className="p-6 rounded-2xl bg-neutral-900 border border-neutral-800 text-center">
              <Terminal className="w-8 h-8 text-neutral-300 mx-auto mb-3" />
              <div className="text-3xl sm:text-4xl font-black text-white font-mono">
                {loadingStats ? '...' : publicData?.stats.totalMpi ?? 0}
              </div>
              <div className="text-xs text-neutral-400 font-medium mt-1">Inscrits Filière MPI</div>
            </div>
          </div>
        </div>
      </section>

      {/* ===================== COMMENT FONCTIONNE LE PARRAINAGE ? ===================== */}
      <section className="py-20 bg-neutral-50/70">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <span className="inline-block text-xs font-bold uppercase tracking-wider text-red-600 bg-red-100/70 px-3 py-1 rounded-full mb-3">
              Processus
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-neutral-900 tracking-tight">
              Comment fonctionne le parrainage ?
            </h2>
            <p className="text-neutral-600 text-base mt-2">
              Un parcours transparent en 4 étapes simples.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                step: '01',
                title: 'Inscription en ligne',
                desc: 'Remplis le formulaire en indiquant ta filière (MASS ou MPI). Tu reçois un code unique de consultation.',
              },
              {
                step: '02',
                title: 'Affectation pédagogique',
                desc: 'La commission du Club Informatique apparie chaque bachelier avec un aîné expérimenté de son cursus.',
              },
              {
                step: '03',
                title: 'Publication & Consultation',
                desc: 'À la date officielle, saisis ton code unique sur la plateforme pour découvrir l’identité de ton parrain.',
              },
              {
                step: '04',
                title: 'Accompagnement continu',
                desc: 'Prise de contact, échange de conseils, partage des supports de cours et intégration dans la vie du campus.',
              },
            ].map((item) => (
              <div key={item.step} className="bg-white p-6 rounded-3xl border border-neutral-200/90 shadow-xs relative">
                <span className="text-4xl font-black text-red-600/20 font-mono absolute top-4 right-5">
                  {item.step}
                </span>
                <h3 className="text-lg font-bold text-neutral-900 mb-2 mt-4">{item.title}</h3>
                <p className="text-xs text-neutral-600 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===================== APPEL À INSCRIPTION (DUAL CTA) ===================== */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-2 gap-8">
            {/* Box Filleuls */}
            <div className="p-8 sm:p-10 rounded-3xl bg-gradient-to-br from-red-600 to-red-700 text-white shadow-xl shadow-red-950/10 flex flex-col justify-between">
              <div>
                <div className="w-12 h-12 rounded-xl bg-white/10 text-white flex items-center justify-center mb-6">
                  <UserCheck className="w-6 h-6" />
                </div>
                <h3 className="text-2xl sm:text-3xl font-extrabold mb-3">Tu es nouveau bachelier ?</h3>
                <p className="text-red-100 text-sm sm:text-base leading-relaxed mb-6">
                  Ne reste pas seul face à l’inconnu. Trouve un parrain bienveillant pour t'épauler dans tes cours et ta vie universitaire dès aujourd'hui.
                </p>
              </div>
              <Link to="/devenir-filleul">
                <Button size="lg" className="w-full bg-white hover:bg-neutral-100 text-red-700 font-bold text-base shadow-md">
                  Remplir le formulaire Filleul
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
            </div>

            {/* Box Parrains */}
            <div className="p-8 sm:p-10 rounded-3xl bg-neutral-900 text-white shadow-xl shadow-neutral-950/20 flex flex-col justify-between border border-neutral-800">
              <div>
                <div className="w-12 h-12 rounded-xl bg-neutral-800 text-white flex items-center justify-center mb-6">
                  <Users className="w-6 h-6" />
                </div>
                <h3 className="text-2xl sm:text-3xl font-extrabold mb-3">Tu es déjà étudiant à l'UGB ?</h3>
                <p className="text-neutral-300 text-sm sm:text-base leading-relaxed mb-6">
                  Transmets tes connaissances, soutiens un nouvel arrivant et fais grandir l’esprit d’entraide qui fait la fierté des étudiants de Sanar.
                </p>
              </div>
              <Link to="/devenir-parrain">
                <Button size="lg" className="w-full bg-red-600 hover:bg-red-700 text-white font-bold text-base shadow-md">
                  Rejoindre en tant que Parrain
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ===================== FAQ ===================== */}
      <section className="py-20 bg-neutral-50/70">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-4xl">
          <div className="text-center mb-14">
            <span className="inline-block text-xs font-bold uppercase tracking-wider text-red-600 bg-red-100/70 px-3 py-1 rounded-full mb-3">
              Foire Aux Questions
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-neutral-900 tracking-tight">
              Questions Fréquentes
            </h2>
            <p className="text-neutral-600 text-sm sm:text-base mt-2">
              Tout ce que tu dois savoir sur le programme de parrainage 2026.
            </p>
          </div>

          <div className="space-y-4">
            {faqs.map((faq, i) => (
              <div key={i} className="p-6 bg-white rounded-2xl border border-neutral-200/90 shadow-xs">
                <h4 className="text-base font-bold text-neutral-900 flex items-start gap-2.5">
                  <HelpCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
                  <span>{faq.q}</span>
                </h4>
                <p className="text-sm text-neutral-600 mt-2 pl-7.5 leading-relaxed">{faq.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
