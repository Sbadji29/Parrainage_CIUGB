import React, { useState, useEffect } from 'react';
import {
  Compass,
  Search,
  CheckCircle2,
  Clock,
  Edit,
  Save,
  X,
  Eye,
  AlertCircle,
  ToggleLeft,
  ToggleRight,
  Send,
  HelpCircle,
  Shuffle,
  UsersRound,
  Trophy,
  WandSparkles,
} from 'lucide-react';
import { AdminLayout } from '../../components/AdminLayout';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import {
  orientationService,
  AdminOrientationItem,
  OrientationConfig,
} from '../../../services/orientationService';
import { AssignmentGroup } from '../../../services/orientationService';

export function AdminOrientationsPage() {
  const [orientations, setOrientations] = useState<AdminOrientationItem[]>([]);
  const [assignmentGroups, setAssignmentGroups] = useState<AssignmentGroup[]>([]);
  const [capacityInput, setCapacityInput] = useState('');
  const [savingCapacity, setSavingCapacity] = useState(false);
  const [generatingAssignments, setGeneratingAssignments] = useState(false);
  const [revealedGroups, setRevealedGroups] = useState(0);
  const [assignmentStats, setAssignmentStats] = useState({
    total_filleuls: 0, total_parrains: 0, total_affectes: 0, non_affectes: 0, capacite_totale: 0,
  });
  const [config, setConfig] = useState<OrientationConfig | null>(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filiereFilter, setFiliereFilter] = useState('');
  const [statutFilter, setStatutFilter] = useState('');

  // Édition
  const [editingItem, setEditingItem] = useState<AdminOrientationItem | null>(null);
  const [resultText, setResultText] = useState('');
  const [resultStatus, setResultStatus] = useState('publie');
  const [saving, setSaving] = useState(false);

  // Prévisualisation
  const [previewItem, setPreviewItem] = useState<AdminOrientationItem | null>(null);

  // Toggle publication globale
  const [toggling, setToggling] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(
    null
  );

  const loadData = async () => {
    setLoading(true);
    try {
      const [listRes, configRes, assignmentRes] = await Promise.all([
        orientationService.getAdminList({
          search: search.trim() || undefined,
          filiere: filiereFilter || undefined,
          statut: statutFilter || undefined,
        }),
        orientationService.getConfig(),
        orientationService.getAssignmentOverview(),
      ]);

      setOrientations(listRes.orientations);
      setConfig(configRes.config);
      setAssignmentGroups(assignmentRes.groupes);
      setRevealedGroups(assignmentRes.groupes.length);
      setAssignmentStats(assignmentRes.stats);
      setCapacityInput(assignmentRes.config.filleuls_par_parrain?.toString() || '');
    } catch (err: any) {
      console.error('Erreur chargement orientations admin :', err);
      setFeedback({ type: 'error', message: err.message || 'Erreur lors du chargement.' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [filiereFilter, statutFilter]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    loadData();
  };

  const handleOpenEdit = (item: AdminOrientationItem) => {
    setEditingItem(item);
    setResultText(
      item.resultat ||
        `Félicitations pour ton intégration en ${item.filiere} !\n\nTon parrain attitré pour l'année 2026 est :\n• Nom : [Nom du Parrain]\n• Niveau : [Licence / Master]\n• Téléphone / WhatsApp : [Numéro]\n• Email : [Email]\n\nContacte-le sans tarder pour faire connaissance !`
    );
    setResultStatus(item.statut || 'publie');
  };

  const handleSaveResult = async () => {
    if (!editingItem) return;
    if (!resultText.trim()) {
      alert('Veuillez renseigner le libellé du résultat.');
      return;
    }

    setSaving(true);
    try {
      await orientationService.saveResult({
        filleul_id: editingItem.filleul_id,
        resultat: resultText.trim(),
        statut: resultStatus,
      });

      setFeedback({
        type: 'success',
        message: `Le résultat d'orientation pour ${editingItem.prenom} ${editingItem.nom} a été enregistré dans PostgreSQL.`,
      });
      setEditingItem(null);
      await loadData();
    } catch (err: any) {
      alert('Erreur lors de l’enregistrement : ' + err.message);
    } finally {
      setSaving(false);
    }
  };


  const handleSaveCapacity = async () => {
    const capacity = Number(capacityInput);
    if (!Number.isInteger(capacity) || capacity < 1 || capacity > 100) {
      setFeedback({ type: 'error', message: 'Indiquez un nombre entier entre 1 et 100.' });
      return;
    }
    setSavingCapacity(true);
    try {
      await orientationService.updateAssignmentCapacity(capacity);
      setFeedback({ type: 'success', message: `Capacité enregistrée : ${capacity} filleul(s) maximum par parrain.` });
      await loadData();
    } catch (err: any) {
      setFeedback({ type: 'error', message: err.message || 'Impossible d’enregistrer la capacité.' });
    } finally {
      setSavingCapacity(false);
    }
  };

  const runRandomDraw = async (replace = false) => {
    setGeneratingAssignments(true);
    setRevealedGroups(0);
    try {
      // Laisse le temps à l'animation de tirage de démarrer avant le retour API.
      const [result] = await Promise.all([
        orientationService.generateAssignments(replace),
        new Promise((resolve) => window.setTimeout(resolve, 1200)),
      ]);
      setAssignmentGroups(result.groupes);
      setRevealedGroups(result.groupes.length ? 1 : 0);
      setAssignmentStats((previous) => ({
        ...previous,
        total_affectes: result.stats.total_filleuls,
        non_affectes: 0,
      }));
      setFeedback({ type: 'success', message: result.message });
      let shown = result.groupes.length ? 1 : 0;
      const revealTimer = window.setInterval(() => {
        shown += 1;
        setRevealedGroups(shown);
        if (shown >= result.groupes.length) {
          window.clearInterval(revealTimer);
          void loadData();
        }
      }, 420);
    } catch (err: any) {
      const errorData = err.data as { code?: string } | undefined;
      if (errorData?.code === 'ASSIGNMENTS_EXIST' && !replace) {
        const accepted = window.confirm('Un tirage existe déjà. Voulez-vous remplacer toutes les affectations actuelles par un nouveau tirage aléatoire ?');
        if (accepted) {
          await runRandomDraw(true);
          return;
        }
      }
      setFeedback({ type: 'error', message: err.message || 'Le tirage au sort a échoué.' });
    } finally {
      setGeneratingAssignments(false);
    }
  };

  const handleTogglePublication = async () => {
    if (!config) return;
    setToggling(true);
    const newStatus = !config.orientations_publiees;
    try {
      await orientationService.togglePublication(newStatus);
      setFeedback({
        type: 'success',
        message: `Publication globale des orientations ${newStatus ? 'ACTIVÉE' : 'DÉSACTIVÉE'}.`,
      });
      await loadData();
    } catch (err: any) {
      setFeedback({ type: 'error', message: err.message || 'Échec du changement de statut.' });
    } finally {
      setToggling(false);
    }
  };

  return (
    <AdminLayout
      title="Gestion des Orientations & Résultats"
      subtitle="Saisir, associer et publier les résultats individuels des filleuls"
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
            <X className="w-4 h-4" />
          </button>
        </div>
      )}


      {/* Tirage au sort et constitution des groupes */}
      <section className="bg-white rounded-3xl border border-neutral-200 shadow-sm overflow-hidden">
        <div className="p-6 sm:p-7 bg-gradient-to-br from-neutral-950 via-neutral-900 to-red-950 text-white">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-2 text-red-300 text-xs font-bold uppercase tracking-widest">
                <Shuffle className="w-4 h-4" /> Répartition automatique
              </div>
              <h2 className="text-xl sm:text-2xl font-black mt-2">Tirage au sort des groupes</h2>
              <p className="text-sm text-neutral-300 mt-1 max-w-2xl">
                Définissez la capacité de chaque parrain puis lancez une répartition aléatoire des filleuls.
                Chaque parrain constitue un groupe.
              </p>
            </div>
            <div className="grid grid-cols-3 gap-2 min-w-0 lg:min-w-[330px]">
              {[
                ['Filleuls', assignmentStats.total_filleuls],
                ['Parrains', assignmentStats.total_parrains],
                ['Affectés', assignmentStats.total_affectes],
              ].map(([label, value]) => (
                <div key={label} className="rounded-2xl bg-white/10 border border-white/10 p-3 text-center">
                  <div className="text-xl sm:text-2xl font-black tabular-nums">{value}</div>
                  <div className="text-[10px] text-neutral-300 uppercase tracking-wide">{label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="p-5 sm:p-6 space-y-5">
          <div className="flex flex-col md:flex-row md:items-end gap-3">
            <div className="flex-1 space-y-2">
              <Label htmlFor="capacity-per-sponsor" className="text-xs font-bold uppercase tracking-wide text-neutral-700">
                Nombre maximal de filleuls par parrain
              </Label>
              <Input
                id="capacity-per-sponsor"
                type="number"
                min="1"
                max="100"
                value={capacityInput}
                onChange={(event) => setCapacityInput(event.target.value)}
                placeholder="Ex. 5"
                className="h-11 rounded-xl max-w-xs"
                disabled={generatingAssignments}
              />
              <p className="text-xs text-neutral-500">
                Capacité totale actuelle : {assignmentStats.capacite_totale || '—'} place(s).
                {assignmentStats.non_affectes > 0 ? ` ${assignmentStats.non_affectes} filleul(s) restent à affecter.` : ''}
              </p>
            </div>
            <Button
              onClick={handleSaveCapacity}
              disabled={savingCapacity || generatingAssignments || !capacityInput}
              variant="outline"
              className="h-11 rounded-xl"
            >
              {savingCapacity ? 'Enregistrement...' : 'Enregistrer la capacité'}
            </Button>
            <Button
              onClick={() => runRandomDraw(false)}
              disabled={generatingAssignments || !capacityInput || assignmentStats.total_filleuls === 0 || assignmentStats.total_parrains === 0}
              className="h-11 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold"
            >
              {generatingAssignments ? (
                <><span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" /> Tirage en cours...</>
              ) : (
                <><Shuffle className="w-4 h-4 mr-2" /> Lancer le tirage au sort</>
              )}
            </Button>
          </div>

          {generatingAssignments && (
            <div className="rounded-2xl border border-red-100 bg-red-50 p-5 text-center space-y-3">
              <div className="relative mx-auto w-14 h-14">
                <div className="absolute inset-0 rounded-full border-4 border-red-200" />
                <div className="absolute inset-0 rounded-full border-4 border-red-600 border-t-transparent animate-spin" />
                <WandSparkles className="absolute inset-0 m-auto w-5 h-5 text-red-600" />
              </div>
              <div className="font-black text-neutral-900">Mélange des inscriptions…</div>
              <p className="text-xs text-neutral-600">Le système répartit les filleuls au hasard entre les parrains.</p>
              <div className="h-2 rounded-full bg-red-100 overflow-hidden">
                <div className="h-full w-2/3 rounded-full bg-red-600 animate-pulse" />
              </div>
            </div>
          )}

          {assignmentGroups.length > 0 && !generatingAssignments && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h3 className="font-black text-neutral-900 flex items-center gap-2">
                    <Trophy className="w-5 h-5 text-red-600" /> Classement des groupes
                  </h3>
                  <p className="text-xs text-neutral-500">Les groupes sont révélés progressivement après le tirage.</p>
                </div>
                <span className="text-xs font-bold text-red-700 bg-red-50 rounded-full px-3 py-1">
                  {assignmentGroups.length} groupe(s)
                </span>
              </div>
              <div className="space-y-3">
                {assignmentGroups.slice(0, revealedGroups).map((group, index) => (
                  <article
                    key={`${group.parrain_id}-${group.groupe_code}`}
                    className="rounded-2xl border border-neutral-200 overflow-hidden animate-in slide-in-from-top-4 fade-in duration-500"
                    style={{ animationDelay: `${index * 70}ms` }}
                  >
                    <div className="p-4 bg-neutral-50 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-red-600 text-white flex items-center justify-center font-black">
                          {String(index + 1).padStart(2, '0')}
                        </div>
                        <div>
                          <div className="font-bold text-neutral-900">{group.parrain_prenom} {group.parrain_nom}</div>
                          <div className="text-xs text-neutral-500">{group.formation} · {group.niveau_etude} · {group.ufr}</div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold bg-white border rounded-lg px-2.5 py-1.5">{group.groupe_code}</span>
                        <span className="text-xs font-bold text-red-700 bg-red-100 rounded-full px-3 py-1">
                          {group.total_filleuls} filleul(s)
                        </span>
                      </div>
                    </div>
                    <div className="p-4 grid sm:grid-cols-2 gap-2">
                      {group.filleuls.map((member) => (
                        <div key={member.id} className="flex items-center justify-between gap-2 rounded-xl bg-white border border-neutral-100 px-3 py-2">
                          <div className="min-w-0">
                            <div className="text-sm font-semibold text-neutral-800 truncate">{member.prenom} {member.nom}</div>
                            <div className="text-[11px] text-neutral-500">{member.filiere}</div>
                          </div>
                          <span className="font-mono text-[10px] text-neutral-500 shrink-0">{member.code_consultation}</span>
                        </div>
                      ))}
                    </div>
                  </article>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Bannière de contrôle de publication globale */}
      <div className="bg-white p-6 rounded-3xl border border-neutral-200/90 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span
              className={`w-3 h-3 rounded-full ${
                config?.orientations_publiees ? 'bg-green-500 animate-pulse' : 'bg-neutral-400'
              }`}
            />
            <h3 className="text-base font-bold text-neutral-900">
              Statut de la Publication Globale :{' '}
              <span className={config?.orientations_publiees ? 'text-green-600' : 'text-neutral-500'}>
                {config?.orientations_publiees ? 'PUBLIÉE (Accessible par code)' : 'NON PUBLIÉE (Verrouillée)'}
              </span>
            </h3>
          </div>
          <p className="text-xs text-neutral-500 max-w-xl">
            La publication officielle est indépendante du compte à rebours : elle permet d'ouvrir l'accès à la consultation dès que vous jugez les résultats prêts.
          </p>
        </div>

        <Button
          onClick={handleTogglePublication}
          disabled={toggling}
          className={`font-bold text-xs h-11 px-6 rounded-xl shadow-xs transition-all ${
            config?.orientations_publiees
              ? 'bg-amber-600 hover:bg-amber-700 text-white'
              : 'bg-green-600 hover:bg-green-700 text-white'
          }`}
        >
          {config?.orientations_publiees ? 'Désactiver la publication' : 'Activer la publication maintenant'}
        </Button>
      </div>

      {/* Barre de recherche et filtres */}
      <div className="bg-white p-5 rounded-3xl border border-neutral-200/90 shadow-xs flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4">
        <form onSubmit={handleSearch} className="flex-1 flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
            <Input
              type="text"
              placeholder="Rechercher par nom, prénom, code ou email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="h-11 pl-10 rounded-xl"
            />
          </div>
          <Button type="submit" size="sm" className="bg-red-600 hover:bg-red-700 text-white px-5 rounded-xl">
            Rechercher
          </Button>
        </form>

        <div className="flex items-center gap-3">
          <select
            value={filiereFilter}
            onChange={(e) => setFiliereFilter(e.target.value)}
            className="h-11 px-3 rounded-xl border border-neutral-200 bg-white text-xs font-semibold text-neutral-800"
          >
            <option value="">Toutes les filières</option>
            <option value="MASS">Filière MASS</option>
            <option value="MPI">Filière MPI</option>
          </select>

          <select
            value={statutFilter}
            onChange={(e) => setStatutFilter(e.target.value)}
            className="h-11 px-3 rounded-xl border border-neutral-200 bg-white text-xs font-semibold text-neutral-800"
          >
            <option value="">Tous les statuts</option>
            <option value="publie">Résultat saisi</option>
            <option value="sans_resultat">En attente de résultat</option>
          </select>
        </div>
      </div>

      {/* Liste des filleuls et orientations */}
      <div className="bg-white rounded-3xl border border-neutral-200/90 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="bg-neutral-50 border-b border-neutral-200 text-neutral-500 font-bold uppercase text-[10px] tracking-wider">
              <tr>
                <th className="py-4 px-6">Filleul</th>
                <th className="py-4 px-4">Filière</th>
                <th className="py-4 px-4">Code Unique</th>
                <th className="py-4 px-4">Statut Résultat</th>
                <th className="py-4 px-4">Aperçu du Résultat</th>
                <th className="py-4 px-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100 text-neutral-800 font-medium">
              {loading ? (
                <tr>
                  <td colSpan={6} className="text-center py-12 text-neutral-500">
                    <div className="w-6 h-6 border-2 border-red-600 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
                    Chargement des orientations...
                  </td>
                </tr>
              ) : orientations.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-12 text-neutral-500">
                    Aucun filleul trouvé.
                  </td>
                </tr>
              ) : (
                orientations.map((item) => (
                  <tr key={item.filleul_id} className="hover:bg-neutral-50/80 transition-colors">
                    <td className="py-4 px-6">
                      <div className="font-bold text-neutral-900">
                        {item.prenom} {item.nom}
                      </div>
                      <div className="text-[11px] text-neutral-400">{item.email}</div>
                    </td>
                    <td className="py-4 px-4">
                      <span
                        className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold ${
                          item.filiere === 'MASS' ? 'bg-red-100 text-red-700' : 'bg-neutral-200 text-neutral-800'
                        }`}
                      >
                        {item.filiere}
                      </span>
                    </td>
                    <td className="py-4 px-4">
                      <span className="font-mono text-xs font-bold bg-neutral-100 px-2 py-1 rounded text-neutral-900">
                        {item.code_consultation}
                      </span>
                    </td>
                    <td className="py-4 px-4">
                      {item.groupe_code ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-red-100 text-red-800">
                          <UsersRound className="w-3 h-3" />
                          Groupe attribué
                        </span>
                      ) : item.resultat ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-green-100 text-green-800">
                          <CheckCircle2 className="w-3 h-3" />
                          Prêt à consulter
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-neutral-100 text-neutral-600">
                          <Clock className="w-3 h-3" />
                          En attente
                        </span>
                      )}
                    </td>
                    <td className="py-4 px-4 text-xs text-neutral-600 max-w-xs truncate">
                      {item.groupe_code ? (
                        <span className="font-semibold text-red-700">{item.groupe_code}{item.parrain_prenom ? ` · ${item.parrain_prenom} ${item.parrain_nom}` : ''}</span>
                      ) : item.resultat || <span className="text-neutral-400 italic">Non renseigné</span>}
                    </td>
                    <td className="py-4 px-6 text-right space-x-2">
                      {item.resultat && (
                        <button
                          onClick={() => setPreviewItem(item)}
                          className="p-1.5 text-neutral-600 hover:text-neutral-900 hover:bg-neutral-100 rounded-lg transition-colors"
                          title="Prévisualiser ce que verra le filleul"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                      )}
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleOpenEdit(item)}
                        className="text-xs h-8 border-neutral-300"
                      >
                        <Edit className="w-3.5 h-3.5 mr-1" />
                        {item.resultat ? 'Modifier' : 'Attribuer'}
                      </Button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Saisie / Modification du Résultat */}
      {editingItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-neutral-950/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-xl w-full shadow-2xl border border-neutral-200 space-y-6">
            <div className="flex items-center justify-between border-b pb-4">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-red-600">
                  Commission Parrainage
                </span>
                <h3 className="text-xl font-bold text-neutral-900">
                  Résultat pour {editingItem.prenom} {editingItem.nom}
                </h3>
                <p className="text-xs text-neutral-500">
                  Filière : {editingItem.filiere} • Code : {editingItem.code_consultation}
                </p>
              </div>
              <button
                onClick={() => setEditingItem(null)}
                className="text-neutral-400 hover:text-neutral-900 p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="res-text" className="text-xs font-bold text-neutral-800 uppercase tracking-wider">
                  Texte du résultat affiché au filleul
                </Label>
                <textarea
                  id="res-text"
                  rows={8}
                  value={resultText}
                  onChange={(e) => setResultText(e.target.value)}
                  className="w-full p-3.5 rounded-xl border border-neutral-200 text-xs sm:text-sm font-sans text-neutral-800 focus:outline-none focus:ring-2 focus:ring-red-500 leading-relaxed"
                  placeholder="Saisissez les coordonnées du parrain attribué..."
                />
                <p className="text-[11px] text-neutral-500">
                  Ce texte sera affiché uniquement lorsque le filleul saisira son code <strong>{editingItem.code_consultation}</strong>.
                </p>
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-bold text-neutral-800 uppercase tracking-wider">Statut</Label>
                <select
                  value={resultStatus}
                  onChange={(e) => setResultStatus(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl border border-neutral-200 text-xs font-semibold"
                >
                  <option value="publie">Prêt / Publié</option>
                  <option value="en_attente">En attente de validation</option>
                </select>
              </div>
            </div>

            <div className="flex items-center gap-3 pt-2">
              <Button
                variant="outline"
                className="flex-1 text-xs"
                onClick={() => setEditingItem(null)}
                disabled={saving}
              >
                Annuler
              </Button>
              <Button
                className="flex-1 bg-red-600 hover:bg-red-700 text-white text-xs font-bold"
                onClick={handleSaveResult}
                disabled={saving}
              >
                {saving ? 'Enregistrement...' : 'Enregistrer dans PostgreSQL'}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Prévisualisation */}
      {previewItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-neutral-950/60 backdrop-blur-xs">
          <div className="bg-neutral-900 text-white rounded-3xl p-6 sm:p-8 max-w-lg w-full shadow-2xl border border-neutral-800 space-y-6">
            <div className="flex items-center justify-between border-b border-neutral-800 pb-4">
              <div>
                <span className="text-[10px] uppercase font-bold text-red-400">Prévisualisation Filleul</span>
                <h3 className="text-lg font-bold text-white">
                  {previewItem.prenom} {previewItem.nom}
                </h3>
              </div>
              <button
                onClick={() => setPreviewItem(null)}
                className="text-neutral-400 hover:text-white p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3">
              <span className="text-xs text-neutral-400 font-bold uppercase tracking-wider">
                Contenu visible avec le code {previewItem.code_consultation} :
              </span>
              <div className="p-4 rounded-2xl bg-neutral-950 border border-neutral-800 text-xs sm:text-sm text-neutral-200 whitespace-pre-wrap leading-relaxed">
                {previewItem.resultat}
              </div>
            </div>

            <Button
              className="w-full bg-neutral-800 hover:bg-neutral-700 text-white text-xs"
              onClick={() => setPreviewItem(null)}
            >
              Fermer la prévisualisation
            </Button>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
