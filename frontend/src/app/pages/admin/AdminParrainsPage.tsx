import React, { useState, useEffect } from 'react';
import {
  Search,
  Filter,
  Download,
  Trash2,
  Eye,
  Users,
  AlertCircle,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  X,
  FileSpreadsheet,
} from 'lucide-react';
import { AdminLayout } from '../../components/AdminLayout';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { parrainService, ParrainItem } from '../../../services/parrainService';

export function AdminParrainsPage() {
  const [parrains, setParrains] = useState<ParrainItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const limit = 10;

  // Filtres
  const [search, setSearch] = useState('');
  const [niveauFilter, setNiveauFilter] = useState('');

  // Modales
  const [selectedParrain, setSelectedParrain] = useState<ParrainItem | null>(null);
  const [deleteConfirmParrain, setDeleteConfirmParrain] = useState<ParrainItem | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(
    null
  );

  const studyLevels = [
    'Licence 2',
    'Licence 3',
    'Master 1',
    'Master 2'
  ];

  const fetchParrains = async () => {
    setLoading(true);
    try {
      const res = await parrainService.getAdminList({
        page,
        limit,
        search: search.trim() || undefined,
        niveau_etude: niveauFilter || undefined,
      });
      setParrains(res.parrains);
      setTotal(res.pagination.total);
      setTotalPages(res.pagination.totalPages);
    } catch (err: any) {
      console.error('Erreur chargement parrains :', err);
      setFeedback({ type: 'error', message: err.message || 'Impossible de charger les parrains.' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchParrains();
  }, [page, niveauFilter]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    fetchParrains();
  };

  const handleDelete = async () => {
    if (!deleteConfirmParrain) return;
    setDeleting(true);
    try {
      await parrainService.delete(deleteConfirmParrain.id);
      setFeedback({
        type: 'success',
        message: `Le parrain ${deleteConfirmParrain.prenom} ${deleteConfirmParrain.nom} a été supprimé.`,
      });
      setDeleteConfirmParrain(null);
      await fetchParrains();
    } catch (err: any) {
      setFeedback({ type: 'error', message: err.message || 'Échec de la suppression.' });
    } finally {
      setDeleting(false);
    }
  };

  const handleExportCsv = async () => {
    try {
      const res = await parrainService.exportCsv();
      const items = res.data;

      if (!items || items.length === 0) {
        alert('Aucune donnée à exporter.');
        return;
      }

      const headers = [
        'Prénom',
        'Nom',
        'Email',
        'Téléphone',
        'Formation',
        'Niveau Étude',
        'UFR',
        'Date Inscription',
      ];

      const csvRows = [headers.join(',')];

      items.forEach((item: any) => {
        const row = [
          `"${item.prenom || ''}"`,
          `"${item.nom || ''}"`,
          `"${item.email || ''}"`,
          `"${item.telephone || ''}"`,
          `"${(item.formation || '').replace(/"/g, '""')}"`,
          `"${item.niveau_etude || ''}"`,
          `"${(item.ufr || '').replace(/"/g, '""')}"`,
          `"${item.created_at || ''}"`,
        ];
        csvRows.push(row.join(','));
      });

      const blob = new Blob([csvRows.join('\n')], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `parrains_ugb_2026_${new Date().toISOString().slice(0, 10)}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (err: any) {
      alert('Erreur export CSV parrains : ' + err.message);
    }
  };

  return (
    <AdminLayout
      title="Gestion des Parrains"
      subtitle={`${total} parrain(s) mobilisé(s) pour accompagner les bacheliers`}
    >
      {/* Notifications */}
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
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Barre d'action */}
      <div className="bg-white p-5 rounded-3xl border border-neutral-200/90 shadow-xs space-y-4">
        <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4">
          <form onSubmit={handleSearchSubmit} className="flex-1 flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
              <Input
                type="text"
                placeholder="Rechercher par nom, email, téléphone, formation ou UFR..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="h-11 pl-10 rounded-xl"
              />
            </div>
            <Button type="submit" size="sm" className="bg-neutral-900 hover:bg-neutral-800 text-white px-5 rounded-xl">
              Filtrer
            </Button>
          </form>

          <div className="flex items-center gap-3">
            <select
              value={niveauFilter}
              onChange={(e) => {
                setNiveauFilter(e.target.value);
                setPage(1);
              }}
              className="h-11 px-3 rounded-xl border border-neutral-200 bg-white text-xs font-semibold text-neutral-800 focus:ring-2 focus:ring-red-500"
            >
              <option value="">Tous les niveaux</option>
              {studyLevels.map((lvl) => (
                <option key={lvl} value={lvl}>
                  {lvl}
                </option>
              ))}
            </select>

            <Button
              variant="outline"
              size="sm"
              onClick={handleExportCsv}
              className="h-11 border-neutral-300 text-neutral-800 rounded-xl text-xs font-semibold"
            >
              <FileSpreadsheet className="w-4 h-4 mr-1.5 text-green-700" />
              Export CSV
            </Button>
          </div>
        </div>
      </div>

      {/* Tableau des parrains */}
      <div className="bg-white rounded-3xl border border-neutral-200/90 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="bg-neutral-50 border-b border-neutral-200 text-neutral-500 font-bold uppercase text-[10px] tracking-wider">
              <tr>
                <th className="py-4 px-6">Nom & Prénom</th>
                <th className="py-4 px-4">Contact</th>
                <th className="py-4 px-4">Formation</th>
                <th className="py-4 px-4">Niveau</th>
                <th className="py-4 px-4">UFR</th>
                <th className="py-4 px-4">Date</th>
                <th className="py-4 px-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100 text-neutral-800 font-medium">
              {loading ? (
                <tr>
                  <td colSpan={7} className="text-center py-12 text-neutral-500">
                    <div className="w-6 h-6 border-2 border-red-600 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
                    Chargement des données...
                  </td>
                </tr>
              ) : parrains.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-12 text-neutral-500">
                    Aucun parrain trouvé avec ces critères.
                  </td>
                </tr>
              ) : (
                parrains.map((p) => (
                  <tr key={p.id} className="hover:bg-neutral-50/80 transition-colors">
                    <td className="py-4 px-6">
                      <div className="font-bold text-neutral-900">
                        {p.prenom} {p.nom}
                      </div>
                    </td>
                    <td className="py-4 px-4">
                      <div className="text-neutral-900">{p.email}</div>
                      <div className="text-[11px] text-neutral-500">{p.telephone}</div>
                    </td>
                    <td className="py-4 px-4">
                      <div className="font-semibold text-neutral-900">{p.formation}</div>
                    </td>
                    <td className="py-4 px-4">
                      <span className="inline-block px-2.5 py-1 rounded-md text-[11px] font-bold bg-neutral-100 text-neutral-800">
                        {p.niveau_etude}
                      </span>
                    </td>
                    <td className="py-4 px-4 text-xs text-neutral-600 max-w-[180px] truncate" title={p.ufr}>
                      {p.ufr}
                    </td>
                    <td className="py-4 px-4 text-xs text-neutral-500">
                      {p.created_at ? p.created_at.slice(0, 10) : '-'}
                    </td>
                    <td className="py-4 px-6 text-right space-x-2">
                      <button
                        onClick={() => setSelectedParrain(p)}
                        className="p-1.5 text-neutral-600 hover:text-neutral-900 hover:bg-neutral-100 rounded-lg transition-colors"
                        title="Consulter les détails"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => setDeleteConfirmParrain(p)}
                        className="p-1.5 text-red-600 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors"
                        title="Supprimer ce parrain"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="p-4 border-t border-neutral-200 flex items-center justify-between text-xs text-neutral-600">
          <div>
            Page <strong className="text-neutral-900">{page}</strong> sur{' '}
            <strong className="text-neutral-900">{totalPages}</strong> ({total} parrains)
          </div>

          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page <= 1}
              className="h-8 px-2.5 text-xs"
            >
              <ChevronLeft className="w-3.5 h-3.5 mr-1" />
              Précédent
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page >= totalPages}
              className="h-8 px-2.5 text-xs"
            >
              Suivant
              <ChevronRight className="w-3.5 h-3.5 ml-1" />
            </Button>
          </div>
        </div>
      </div>

      {/* Modal Consultation Détails */}
      {selectedParrain && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-neutral-950/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-lg w-full shadow-2xl border border-neutral-200 space-y-6">
            <div className="flex items-center justify-between border-b pb-4">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-500">Fiche Parrain</span>
                <h3 className="text-xl font-bold text-neutral-900">
                  {selectedParrain.prenom} {selectedParrain.nom}
                </h3>
              </div>
              <button
                onClick={() => setSelectedParrain(null)}
                className="text-neutral-400 hover:text-neutral-900 p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs sm:text-sm">
              <div className="flex justify-between py-1.5 border-b border-neutral-100">
                <span className="text-neutral-500">Adresse e-mail :</span>
                <span className="font-semibold text-neutral-900">{selectedParrain.email}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-neutral-100">
                <span className="text-neutral-500">Téléphone / WhatsApp :</span>
                <span className="font-semibold text-neutral-900">{selectedParrain.telephone}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-neutral-100">
                <span className="text-neutral-500">Formation :</span>
                <span className="font-semibold text-neutral-900">{selectedParrain.formation}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-neutral-100">
                <span className="text-neutral-500">Niveau d'étude :</span>
                <span className="font-bold text-neutral-900 bg-neutral-100 px-2 py-0.5 rounded">
                  {selectedParrain.niveau_etude}
                </span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-neutral-100">
                <span className="text-neutral-500">UFR :</span>
                <span className="text-neutral-900 text-right">{selectedParrain.ufr}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-neutral-100">
                <span className="text-neutral-500">Date d'inscription :</span>
                <span className="text-neutral-900">{selectedParrain.created_at}</span>
              </div>
            </div>

            <Button
              className="w-full bg-neutral-900 hover:bg-neutral-800 text-white text-xs font-semibold"
              onClick={() => setSelectedParrain(null)}
            >
              Fermer
            </Button>
          </div>
        </div>
      )}

      {/* Modal Confirmation de Suppression */}
      {deleteConfirmParrain && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-neutral-950/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl border border-neutral-200 text-center space-y-4">
            <div className="w-12 h-12 rounded-full bg-red-100 text-red-600 mx-auto flex items-center justify-center">
              <AlertCircle className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-neutral-900">Confirmer la suppression</h3>
            <p className="text-xs text-neutral-600 leading-relaxed">
              Êtes-vous certain de vouloir supprimer le parrain{' '}
              <strong>
                {deleteConfirmParrain.prenom} {deleteConfirmParrain.nom}
              </strong>{' '}
              ? Cette action est irréversible.
            </p>

            <div className="flex items-center gap-3 pt-2">
              <Button
                variant="outline"
                className="flex-1 text-xs"
                onClick={() => setDeleteConfirmParrain(null)}
                disabled={deleting}
              >
                Annuler
              </Button>
              <Button
                className="flex-1 bg-red-600 hover:bg-red-700 text-white text-xs font-bold"
                onClick={handleDelete}
                disabled={deleting}
              >
                {deleting ? 'Suppression...' : 'Supprimer'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
