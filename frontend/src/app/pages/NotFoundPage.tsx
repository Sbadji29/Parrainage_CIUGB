import { Link } from 'react-router-dom';
import { Compass, Home, ArrowLeft } from 'lucide-react';
import { Button } from '../components/ui/button';

export function NotFoundPage() {
  return (
    <div className="min-h-screen bg-neutral-50 flex items-center justify-center p-4">
      <div className="bg-white p-8 sm:p-12 rounded-3xl border border-neutral-200 text-center max-w-lg w-full shadow-xl shadow-red-950/5 space-y-6">
        <div className="w-16 h-16 rounded-2xl bg-red-50 text-red-600 mx-auto flex items-center justify-center font-black text-2xl">
          404
        </div>

        <div>
          <h1 className="text-2xl font-black text-neutral-900 tracking-tight">Page Introuvable</h1>
          <p className="text-sm text-neutral-600 mt-2 leading-relaxed">
            La page que vous recherchez n'existe pas ou a été déplacée sur la plateforme de parrainage du Club Informatique UGB.
          </p>
        </div>

        <div className="pt-2 flex flex-col sm:flex-row gap-3">
          <Link to="/" className="flex-1">
            <Button className="w-full bg-red-600 hover:bg-red-700 text-white font-bold text-xs h-11 rounded-xl">
              <Home className="w-4 h-4 mr-1.5" />
              Retour à l'accueil
            </Button>
          </Link>
          <Link to="/orientations" className="flex-1">
            <Button
              variant="outline"
              className="w-full border-neutral-300 text-neutral-700 text-xs h-11 rounded-xl"
            >
              <Compass className="w-4 h-4 mr-1.5 text-red-600" />
              Orientations
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
