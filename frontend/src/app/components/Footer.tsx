import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { configService } from '../../services/configService';
import { Mail, Phone, MapPin, Globe, Shield, Heart } from 'lucide-react';
import { ClubLogo } from './ClubLogo';

export function Footer() {
  const location = useLocation();
  const [contacts, setContacts] = useState({ email: '', telephone: '' });

  useEffect(() => {
    configService.getPublicConfig()
      .then((response) => setContacts({
        email: response.programme.contact_email || '',
        telephone: response.programme.contact_telephone || '',
      }))
      .catch(() => setContacts({ email: '', telephone: '' }));
  }, []);

  if (location.pathname.startsWith('/admin') && location.pathname !== '/admin/login') {
    return null;
  }

  return (
    <footer className="bg-neutral-950 text-neutral-300 border-t border-neutral-800">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Colonne 1 : Présentation Club */}
          <div className="space-y-4">
            <img
      src="/assets/logo_black.jpeg"
      alt="Logo Club Informatique UGB"
      className="h-12 w-auto object-contain"
    />
            <p className="text-sm text-neutral-400 leading-relaxed">
              Club des étudiants passionnés d'informatique et de technologies à l'Université Gaston Berger de Saint-Louis, Sénégal.
            </p>
            <div className="pt-2 text-xs text-neutral-500">
              UFR des Sciences Appliquées et de Technologie (UFR SAT) • UGB
            </div>
          </div>

          {/* Colonne 2 : Liens Rapides */}
          <div className="space-y-3">
            <h4 className="text-white font-semibold text-sm uppercase tracking-wider">Programme 2026</h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/" className="hover:text-red-400 transition-colors">
                  Accueil
                </Link>
              </li>
              <li>
                <Link to="/programme" className="hover:text-red-400 transition-colors">
                  Le Programme de Parrainage
                </Link>
              </li>
              <li>
                <Link to="/devenir-filleul" className="hover:text-red-400 transition-colors">
                  Inscription Filleul (MASS & MPI)
                </Link>
              </li>
              <li>
                <Link to="/devenir-parrain" className="hover:text-red-400 transition-colors">
                  Inscription Parrain (L2 à M2)
                </Link>
              </li>
              <li>
                <Link to="/orientations" className="hover:text-red-400 transition-colors">
                  Consultation des Orientations
                </Link>
              </li>
            </ul>
          </div>

          {/* Colonne 3 : Filières UFR SAT */}
          <div className="space-y-3">
            <h4 className="text-white font-semibold text-sm uppercase tracking-wider">Filières ciblées</h4>
            <div className="space-y-2.5 text-sm text-neutral-400">
              <div>
                <span className="font-semibold text-neutral-200">MASS :</span> Mathématiques Appliquées et Sciences Sociales
                <p className="text-xs text-neutral-500">Statistiques, informatique de gestion, modélisation.</p>
              </div>
              <div>
                <span className="font-semibold text-neutral-200">MPI :</span> Mathématiques, Physique et Informatique
                <p className="text-xs text-neutral-500">Algorithmique, génie logiciel, réseaux & systèmes.</p>
              </div>
            </div>
          </div>

          {/* Colonne 4 : Contacts & Assistance */}
          <div className="space-y-3">
            <h4 className="text-white font-semibold text-sm uppercase tracking-wider">Contact & Permanence</h4>
            <ul className="space-y-2.5 text-sm text-neutral-400">
              {contacts.email && (
                <li className="flex items-center gap-2.5">
                  <Mail className="w-4 h-4 text-red-500 shrink-0" />
                  <a href={`mailto:${contacts.email}`} className="hover:text-white transition-colors">
                    {contacts.email}
                  </a>
                </li>
              )}
              {contacts.telephone && (
                <li className="flex items-center gap-2.5">
                  <Phone className="w-4 h-4 text-red-500 shrink-0" />
                  <a href={`tel:${contacts.telephone}`} className="hover:text-white transition-colors">
                    {contacts.telephone} / WhatsApp
                  </a>
                </li>
              )}
              {!contacts.email && !contacts.telephone && (
                <li className="text-xs text-neutral-500">Les coordonnées seront communiquées par le Club Informatique.</li>
              )}
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
                <span>Campus Sanar, BP 234, Saint-Louis, Sénégal</span>
              </li>
            </ul>

            <div className="pt-2">
              <Link
                to="/admin/login"
                className="inline-flex items-center gap-1.5 text-xs text-neutral-500 hover:text-neutral-300 transition-colors"
              >
                <Shield className="w-3.5 h-3.5" />
                <span>Accès Commission & Administration</span>
              </Link>
            </div>
          </div>
        </div>

        {/* Barre inférieure */}
        <div className="mt-12 pt-8 border-t border-neutral-800/80 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-neutral-500">
          <p>© 2026 Club Informatique UGB — Université Gaston Berger. Tous droits réservés.</p>
          <p className="flex items-center gap-1">
            Conçu avec <Heart className="w-3.5 h-3.5 text-red-600 fill-red-600" /> pour les étudiants de Sanar
          </p>
        </div>
      </div>
    </footer>
  );
}
