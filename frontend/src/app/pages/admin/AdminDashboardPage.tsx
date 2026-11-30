import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  UserCheck,
  Calculator,
  Terminal,
  Compass,
  ArrowUpRight,
  Clock,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  PlusCircle,
  BarChart3,
  Calendar,
} from 'lucide-react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  BarChart,
  Bar,
} from 'recharts';
import { AdminLayout } from '../../components/AdminLayout';
import { Button } from '../../components/ui/button';
import { adminService, AdminStatsResponse } from '../../../services/adminService';
import { orientationService } from '../../../services/orientationService';

export function AdminDashboardPage() {
  const [statsData, setStatsData] = useState<AdminStatsResponse['stats'] | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [togglingPublication, setTogglingPublication] = useState(false);

  const fetchStats = async () => {
    try {
      const res = await adminService.getStats();
      setStatsData(res.stats);
    } catch (err) {
      console.error('Erreur chargement stats admin :', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  const handleTogglePublication = async () => {
    if (!statsData) return;
    setTogglingPublication(true);
    const newStatus = !statsData.config.orientations_publiees;
    try {
      await orientationService.togglePublication(newStatus);
      await fetchStats();
    } catch (err) {
      console.error('Erreur toggle publication :', err);
    } finally {
      setTogglingPublication(false);
    }
  };

  if (loading) {
    return (
      <AdminLayout title="Tableau de bord" subtitle="Vue d'ensemble du programme">
        <div className="p-16 text-center bg-white rounded-3xl border border-neutral-200">
          <div className="w-8 h-8 border-4 border-red-600 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          <p className="text-sm font-semibold text-neutral-600">Chargement des données PostgreSQL...</p>
        </div>
      </AdminLayout>
    );
  }

  const s = statsData;

  const filiereChartData = [
    { name: 'MASS', value: s?.totalMass || 0, color: '#DC2626' },
    { name: 'MPI', value: s?.totalMpi || 0, color: '#171717' },
  ];

  return (
    <AdminLayout
      title="Tableau de bord"
      subtitle="Supervision du programme de parrainage Club Informatique UGB 2026"
    >
      {/* Barre d'état rapide & rafraîchissement */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-neutral-200 shadow-xs">
        <div className="flex items-center gap-3">
          <div className={`w-3.5 h-3.5 rounded-full ${s?.config.orientations_publiees ? 'bg-green-500 animate-pulse' : 'bg-neutral-400'}`} />
          <div>
            <p className="text-xs font-bold text-neutral-500 uppercase tracking-wider">État des orientations</p>
            <p className="text-sm font-bold text-neutral-900">
              {s?.config.orientations_publiees
                ? 'Publication activée — accès selon la date prévue'
                : s?.config.orientation_date
                  ? s.config.countdown_actif
                    ? 'En attente de la date de publication'
                    : 'Résultats non publiés'
                  : 'Date de publication non définie'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant="outline"
            onClick={handleTogglePublication}
            disabled={togglingPublication}
            className={`text-xs font-semibold ${
              s?.config.orientations_publiees
                ? 'border-amber-300 bg-amber-50 text-amber-800 hover:bg-amber-100'
                : 'border-green-300 bg-green-50 text-green-800 hover:bg-green-100'
            }`}
          >
            {s?.config.orientations_publiees ? 'Dépublier les résultats' : 'Publier les résultats'}
          </Button>

          <Button
            size="sm"
            variant="outline"
            onClick={() => {
              setRefreshing(true);
              fetchStats();
            }}
            disabled={refreshing}
            className="text-xs border-neutral-300"
          >
            <RefreshCw className={`w-3.5 h-3.5 mr-1.5 ${refreshing ? 'animate-spin' : ''}`} />
            Actualiser
          </Button>
        </div>
      </div>

      {/* Cartes métriques */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        {/* Total Filleuls */}
        <Link to="/admin/filleuls" className="block group">
          <div className="p-6 rounded-2xl bg-white border border-neutral-200/90 shadow-xs hover:border-red-300 hover:shadow-md transition-all">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-neutral-500">
                Total Filleuls
              </span>
              <div className="w-10 h-10 rounded-xl bg-red-50 text-red-600 flex items-center justify-center">
                <UserCheck className="w-5 h-5" />
              </div>
            </div>
            <div className="text-3xl font-black text-neutral-900 mt-2 font-mono">
              {s?.totalFilleuls ?? 0}
            </div>
            <div className="text-xs text-neutral-500 mt-1 flex items-center gap-1 group-hover:text-red-600 transition-colors">
              <span>Voir la liste complète</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </div>
          </div>
        </Link>

        {/* Total Parrains */}
        <Link to="/admin/parrains" className="block group">
          <div className="p-6 rounded-2xl bg-white border border-neutral-200/90 shadow-xs hover:border-neutral-400 hover:shadow-md transition-all">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-neutral-500">
                Total Parrains
              </span>
              <div className="w-10 h-10 rounded-xl bg-neutral-100 text-neutral-900 flex items-center justify-center">
                <Users className="w-5 h-5" />
              </div>
            </div>
            <div className="text-3xl font-black text-neutral-900 mt-2 font-mono">
              {s?.totalParrains ?? 0}
            </div>
            <div className="text-xs text-neutral-500 mt-1 flex items-center gap-1 group-hover:text-neutral-900 transition-colors">
              <span>Voir la liste complète</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </div>
          </div>
        </Link>

        {/* Filleuls MASS */}
        <div className="p-6 rounded-2xl bg-white border border-neutral-200/90 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-neutral-500">
              Filière MASS
            </span>
            <div className="w-10 h-10 rounded-xl bg-red-50 text-red-600 flex items-center justify-center">
              <Calculator className="w-5 h-5" />
            </div>
          </div>
          <div className="text-3xl font-black text-red-600 mt-2 font-mono">
            {s?.totalMass ?? 0}
          </div>
          <div className="text-xs text-neutral-500 mt-1">
            {s?.totalFilleuls
              ? `${Math.round(((s.totalMass || 0) / s.totalFilleuls) * 100)}% des inscrits`
              : '0% des inscrits'}
          </div>
        </div>

        {/* Filleuls MPI */}
        <div className="p-6 rounded-2xl bg-white border border-neutral-200/90 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-neutral-500">
              Filière MPI
            </span>
            <div className="w-10 h-10 rounded-xl bg-neutral-100 text-neutral-800 flex items-center justify-center">
              <Terminal className="w-5 h-5" />
            </div>
          </div>
          <div className="text-3xl font-black text-neutral-900 mt-2 font-mono">
            {s?.totalMpi ?? 0}
          </div>
          <div className="text-xs text-neutral-500 mt-1">
            {s?.totalFilleuls
              ? `${Math.round(((s.totalMpi || 0) / s.totalFilleuls) * 100)}% des inscrits`
              : '0% des inscrits'}
          </div>
        </div>
      </div>

      {/* Graphiques */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Répartition MASS vs MPI */}
        <div className="p-6 bg-white rounded-3xl border border-neutral-200/90 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-bold text-neutral-900">Répartition des Filleuls</h3>
              <p className="text-xs text-neutral-500">Filière MASS vs Filière MPI</p>
            </div>
            <BarChart3 className="w-5 h-5 text-neutral-400" />
          </div>

          <div className="h-64 flex items-center justify-center">
            {s?.totalFilleuls === 0 ? (
              <p className="text-xs text-neutral-400">Aucune inscription pour l'instant</p>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={filiereChartData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={85}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {filiereChartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Parrains par niveau d'étude */}
        <div className="p-6 bg-white rounded-3xl border border-neutral-200/90 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-bold text-neutral-900">Parrains par Niveau</h3>
              <p className="text-xs text-neutral-500">De Licence 2 à Master 2</p>
            </div>
            <Users className="w-5 h-5 text-neutral-400" />
          </div>

          <div className="h-64 flex items-center justify-center">
            {s?.parrainsParNiveau?.length === 0 ? (
              <p className="text-xs text-neutral-400">Aucun parrain pour l'instant</p>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={s?.parrainsParNiveau || []}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="niveau" tick={{ fontSize: 11 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#DC2626" radius={[6, 6, 0, 0]} name="Parrains" />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>

      {/* Raccourcis & Dernières Inscriptions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Derniers filleuls */}
        <div className="p-6 bg-white rounded-3xl border border-neutral-200/90 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-neutral-900">Derniers Filleuls Inscrits</h3>
            <Link to="/admin/filleuls" className="text-xs text-red-600 font-semibold hover:underline">
              Voir tout
            </Link>
          </div>

          <div className="space-y-2.5">
            {s?.recentFilleuls?.length === 0 ? (
              <p className="text-xs text-neutral-400 py-4 text-center">Aucun filleul inscrit pour le moment</p>
            ) : (
              s?.recentFilleuls?.map((f) => (
                <div
                  key={f.id}
                  className="p-3 rounded-xl bg-neutral-50 border border-neutral-200/70 flex items-center justify-between text-xs"
                >
                  <div>
                    <span className="font-bold text-neutral-900">
                      {f.prenom} {f.nom}
                    </span>
                    <span className="text-neutral-500 ml-2 font-mono text-[11px]">{f.code_consultation}</span>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      f.filiere === 'MASS' ? 'bg-red-100 text-red-700' : 'bg-neutral-200 text-neutral-800'
                    }`}
                  >
                    {f.filiere}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Derniers parrains */}
        <div className="p-6 bg-white rounded-3xl border border-neutral-200/90 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-neutral-900">Derniers Parrains Inscrits</h3>
            <Link to="/admin/parrains" className="text-xs text-red-600 font-semibold hover:underline">
              Voir tout
            </Link>
          </div>

          <div className="space-y-2.5">
            {s?.recentParrains?.length === 0 ? (
              <p className="text-xs text-neutral-400 py-4 text-center">Aucun parrain inscrit pour le moment</p>
            ) : (
              s?.recentParrains?.map((p) => (
                <div
                  key={p.id}
                  className="p-3 rounded-xl bg-neutral-50 border border-neutral-200/70 flex items-center justify-between text-xs"
                >
                  <div>
                    <span className="font-bold text-neutral-900">
                      {p.prenom} {p.nom}
                    </span>
                    <span className="text-neutral-500 ml-2 text-[11px]">{p.formation}</span>
                  </div>
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-neutral-200 text-neutral-800">
                    {p.niveau_etude}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
