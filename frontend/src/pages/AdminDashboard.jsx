import { useEffect, useState, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { setReservations, setLoading as setResLoading, updateReservationStatus } from '@/store/slices/reservationSlice';
import { setPitches, setLoading as setPitchLoading, addPitch, updatePitch } from '@/store/slices/pitchSlice';
import api from '@/lib/api';

const AdminDashboard = () => {
  const dispatch = useDispatch();
  const resState = useSelector((state) => state.reservations) || {};
  const pitchState = useSelector((state) => state.pitches) || {};
  
  const reservations = Array.isArray(resState.reservations) ? resState.reservations : [];
  const pitches = Array.isArray(pitchState.pitches) ? pitchState.pitches : [];
  const loading = resState.loading || pitchState.loading;

  const [tabValue, setTabValue] = useState(0); // 0 for reservations, 1 for pitches
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [currentPitch, setCurrentPitch] = useState(null);
  const [newPitch, setNewPitch] = useState({ nom: '', localisation: '', description: '', prix_heure: '', image_url: '' });

  const fetchData = async () => {
    dispatch(setResLoading(true));
    dispatch(setPitchLoading(true));
    try {
      const [resRes, pitchRes] = await Promise.all([api.get('/reservations'), api.get('/terrains')]);
      dispatch(setReservations(resRes.data || []));
      dispatch(setPitches(pitchRes.data || []));
    } catch (err) {
      console.error(err);
    } finally {
      dispatch(setResLoading(false));
      dispatch(setPitchLoading(false));
    }
  };

  useEffect(() => { fetchData(); }, [dispatch]);

  const stats = useMemo(() => {
    if (!Array.isArray(pitches) || !Array.isArray(reservations)) return [];
    return pitches.map(pitch => {
      const count = reservations.filter(r => r?.terrain_id === pitch.id && r?.statut !== 'canceled').length;
      return { name: pitch.nom || '?', count: count };
    }).sort((a, b) => b.count - a.count).slice(0, 5);
  }, [reservations, pitches]);

  const maxStatCount = useMemo(() => Math.max(...stats.map((item) => item.count), 1), [stats]);

  const handleUpdateStatus = async (id, statut) => {
    try {
      await api.put(`/reservations/${id}`, { statut });
      dispatch(updateReservationStatus({ id, statut }));
    } catch (err) { console.error(err); }
  };

  const handleAddPitch = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/terrains', newPitch);
      dispatch(addPitch(res.data));
      setIsAddDialogOpen(false);
      setNewPitch({ nom: '', localisation: '', description: '', prix_heure: '', image_url: '' });
    } catch (err) { console.error(err); }
  };

  const handleUpdatePitch = async (e) => {
    e.preventDefault();
    try {
      await api.put(`/terrains/${currentPitch.id}`, currentPitch);
      dispatch(updatePitch(currentPitch));
      setIsEditDialogOpen(false);
    } catch (err) { console.error(err); }
  };

  const COLORS = ['#2563eb', '#059669', '#d97706', '#dc2626', '#7c3aed'];

  return (
    <div className="space-y-8 pb-12">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-black text-gray-900 tracking-tight">Tableau de Bord Admin</h1>
          <p className="text-gray-500 font-bold">Gérez vos réservations et vos terrains en toute simplicité.</p>
        </div>
        <button 
          onClick={fetchData} 
          disabled={loading}
          className="flex items-center gap-2 bg-white border border-gray-200 px-4 py-2 rounded-xl font-bold text-sm text-gray-600 hover:bg-gray-50 transition-all shadow-sm"
        >
          <span className={loading ? 'animate-spin' : ''}>🔄</span> Actualiser
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-lg">
          <div className="text-xs font-black uppercase tracking-widest text-gray-400 mb-1">Total Demandes</div>
          <div className="text-4xl font-black text-blue-600 tracking-tighter">{reservations.length}</div>
        </div>
        <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-lg">
          <div className="text-xs font-black uppercase tracking-widest text-gray-400 mb-1">Matchs Confirmés</div>
          <div className="text-4xl font-black text-green-600 tracking-tighter">{reservations.filter(r => r.statut === 'confirmed').length}</div>
        </div>
        <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-lg">
          <div className="text-xs font-black uppercase tracking-widest text-gray-400 mb-1">Terrains Actifs</div>
          <div className="text-4xl font-black text-gray-900 tracking-tighter">{pitches.length}</div>
        </div>
      </div>

      {/* Analytics Graph */}
      <div className="bg-white p-8 rounded-[2rem] border border-gray-100 shadow-xl glass">
        <h2 className="text-xl font-black text-gray-900 mb-6 flex items-center gap-2">
          <span className="text-blue-600">📊</span> Performance par Terrain
        </h2>
        <div className="h-[300px] w-full">
          {stats.length > 0 ? (
            <div className="h-full grid grid-cols-1 sm:grid-cols-5 gap-4 items-end">
              {stats.map((entry, index) => (
                <div key={entry.name} className="h-full min-h-0 flex flex-col justify-end gap-3">
                  <div className="flex-1 flex items-end justify-center rounded-3xl bg-gray-50 border border-gray-100 px-3 pt-4">
                    <div
                      className="w-full max-w-16 rounded-t-2xl transition-all shadow-lg"
                      style={{
                        height: `${Math.max((entry.count / maxStatCount) * 100, 8)}%`,
                        backgroundColor: COLORS[index % COLORS.length],
                      }}
                      title={`${entry.name}: ${entry.count} reservations`}
                    />
                  </div>
                  <div className="text-center min-h-[52px]">
                    <div className="text-2xl font-black text-gray-900 leading-none">{entry.count}</div>
                    <div className="text-[11px] font-black text-gray-500 truncate mt-2" title={entry.name}>{entry.name}</div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex items-center justify-center h-full bg-gray-50 rounded-3xl border-2 border-dashed border-gray-100">
              <p className="text-gray-400 font-bold italic tracking-tight uppercase text-xs">Données insuffisantes pour le graphique</p>
            </div>
          )}
        </div>
      </div>

      {/* Main Tabs */}
      <div className="bg-white rounded-[2rem] border border-gray-100 shadow-xl overflow-hidden">
        <div className="flex bg-gray-50/50 border-b p-2 gap-2">
          <button 
            onClick={() => setTabValue(0)}
            className={`flex-1 py-3 rounded-2xl font-black text-sm transition-all ${tabValue === 0 ? 'bg-white text-blue-600 shadow-md ring-1 ring-gray-100' : 'text-gray-500 hover:bg-gray-100'}`}
          >
            📋 Réservations
          </button>
          <button 
            onClick={() => setTabValue(1)}
            className={`flex-1 py-3 rounded-2xl font-black text-sm transition-all ${tabValue === 1 ? 'bg-white text-blue-600 shadow-md ring-1 ring-gray-100' : 'text-gray-500 hover:bg-gray-100'}`}
          >
            🏟️ Gestion Terrains
          </button>
        </div>

        <div className="p-4 overflow-x-auto">
          {tabValue === 0 ? (
            <table className="w-full text-left">
              <thead>
                <tr className="text-[10px] font-black uppercase tracking-widest text-gray-400 border-b">
                  <th className="py-4 px-4">Utilisateur</th>
                  <th className="py-4 px-4">Terrain</th>
                  <th className="py-4 px-4">Statut</th>
                  <th className="py-4 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {reservations.filter(r => r.statut === 'pending').map((res) => (
                  <tr key={res.id} className="hover:bg-gray-50/50 transition-colors group">
                    <td className="py-4 px-4">
                      <div className="font-bold text-gray-900">{res.user?.name}</div>
                      <div className="text-xs text-gray-400 font-medium">{res.user?.email}</div>
                    </td>
                    <td className="py-4 px-4 font-bold text-gray-700">{res.terrain?.nom}</td>
                    <td className="py-4 px-4">
                      <span className={`text-[10px] font-black uppercase px-3 py-1 rounded-full border ${
                        res.statut === 'confirmed' ? 'bg-green-50 text-green-600 border-green-100' :
                        res.statut === 'canceled' ? 'bg-red-50 text-red-600 border-red-100' :
                        'bg-yellow-50 text-yellow-600 border-yellow-100'
                      }`}>
                        {res.statut === 'confirmed' ? 'Confirmé' : res.statut === 'canceled' ? 'Annulé' : 'En attente'}
                      </span>
                    </td>
                    <td className="py-4 px-4 text-right">
                      {res.statut === 'pending' && (
                        <div className="flex justify-end gap-2">
                          <button onClick={() => handleUpdateStatus(res.id, 'confirmed')} className="w-8 h-8 flex items-center justify-center bg-green-50 text-green-600 rounded-full hover:bg-green-100 transition-all">✅</button>
                          <button onClick={() => handleUpdateStatus(res.id, 'canceled')} className="w-8 h-8 flex items-center justify-center bg-red-50 text-red-600 rounded-full hover:bg-red-100 transition-all">❌</button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
                {reservations.filter(r => r.statut === 'pending').length === 0 && (
                  <tr><td colSpan="4" className="py-12 text-center text-gray-400 font-bold italic">Aucune demande en attente</td></tr>
                )}
              </tbody>
            </table>
          ) : (
            <div className="space-y-6">
              <div className="flex justify-end pt-2 px-2">
                <button 
                  onClick={() => setIsAddDialogOpen(true)}
                  className="bg-gray-900 text-white px-6 py-2 rounded-2xl font-black text-sm shadow-lg hover:bg-blue-600 transition-all"
                >
                  + Ajouter un Terrain
                </button>
              </div>
              <table className="w-full text-left">
                <thead>
                  <tr className="text-[10px] font-black uppercase tracking-widest text-gray-400 border-b">
                    <th className="py-4 px-4">Nom du Terrain</th>
                    <th className="py-4 px-4">Prix / Heure</th>
                    <th className="py-4 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {pitches.map((pitch) => (
                    <tr key={pitch.id} className="hover:bg-gray-50/50 transition-colors">
                      <td className="py-4 px-4">
                        <div className="font-bold text-gray-900">{pitch.nom}</div>
                        <div className="text-xs text-gray-400 font-medium">📍 {pitch.localisation}</div>
                      </td>
                      <td className="py-4 px-4 font-black text-blue-600">{pitch.prix_heure} DH/h</td>
                      <td className="py-4 px-4 text-right">
                        <div className="flex justify-end gap-2">
                          <button onClick={() => { setCurrentPitch(pitch); setIsEditDialogOpen(true); }} className="w-8 h-8 flex items-center justify-center bg-blue-50 text-blue-600 rounded-full hover:bg-blue-100 transition-all">✏️</button>
                          <button 
                            onClick={() => { if(confirm('Supprimer ce terrain ?')) api.delete(`/terrains/${pitch.id}`).then(()=>fetchData()); }} 
                            className="w-8 h-8 flex items-center justify-center bg-red-50 text-red-600 rounded-full hover:bg-red-100 transition-all"
                          >
                            🗑️
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Simplified Dialogs using fixed positioning */}
      {isAddDialogOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-gray-900/60 backdrop-blur-sm">
          <div className="bg-white rounded-[2.5rem] w-full max-w-lg shadow-2xl p-8 space-y-6">
            <h3 className="text-2xl font-black text-gray-900 tracking-tight">Nouveau Terrain</h3>
            <form onSubmit={handleAddPitch} className="space-y-4">
              <input placeholder="Nom du terrain" className="w-full bg-gray-50 border-none rounded-2xl px-6 py-3 font-bold focus:ring-2 focus:ring-blue-600 outline-none" required value={newPitch.nom} onChange={(e) => setNewPitch({...newPitch, nom: e.target.value})} />
              <input placeholder="Localisation" className="w-full bg-gray-50 border-none rounded-2xl px-6 py-3 font-bold focus:ring-2 focus:ring-blue-600 outline-none" required value={newPitch.localisation} onChange={(e) => setNewPitch({...newPitch, localisation: e.target.value})} />
              <input type="number" placeholder="Tarif (DH/h)" className="w-full bg-gray-50 border-none rounded-2xl px-6 py-3 font-bold focus:ring-2 focus:ring-blue-600 outline-none" required value={newPitch.prix_heure} onChange={(e) => setNewPitch({...newPitch, prix_heure: e.target.value})} />
              <textarea placeholder="Description" className="w-full bg-gray-50 border-none rounded-2xl px-6 py-3 font-bold focus:ring-2 focus:ring-blue-600 outline-none min-h-[120px]" value={newPitch.description} onChange={(e) => setNewPitch({...newPitch, description: e.target.value})} />
              <div className="flex gap-4 pt-4">
                <button type="button" onClick={() => setIsAddDialogOpen(false)} className="flex-1 py-3 rounded-2xl font-black text-gray-500 hover:bg-gray-100 transition-all">Annuler</button>
                <button type="submit" className="flex-[2] py-3 bg-blue-600 text-white rounded-2xl font-black shadow-lg hover:bg-blue-700 active:scale-95 transition-all">Enregistrer</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {isEditDialogOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-gray-900/60 backdrop-blur-sm">
          <div className="bg-white rounded-[2.5rem] w-full max-w-lg shadow-2xl p-8 space-y-6">
            <h3 className="text-2xl font-black text-gray-900 tracking-tight">Modifier le Terrain</h3>
            {currentPitch && (
              <form onSubmit={handleUpdatePitch} className="space-y-4">
                <input placeholder="Nom" className="w-full bg-gray-50 border-none rounded-2xl px-6 py-3 font-bold focus:ring-2 focus:ring-blue-600 outline-none" required value={currentPitch.nom} onChange={(e) => setCurrentPitch({...currentPitch, nom: e.target.value})} />
                <input placeholder="Localisation" className="w-full bg-gray-50 border-none rounded-2xl px-6 py-3 font-bold focus:ring-2 focus:ring-blue-600 outline-none" required value={currentPitch.localisation} onChange={(e) => setCurrentPitch({...currentPitch, localisation: e.target.value})} />
                <input type="number" placeholder="Prix" className="w-full bg-gray-50 border-none rounded-2xl px-6 py-3 font-bold focus:ring-2 focus:ring-blue-600 outline-none" required value={currentPitch.prix_heure} onChange={(e) => setCurrentPitch({...currentPitch, prix_heure: e.target.value})} />
                <textarea placeholder="Description" className="w-full bg-gray-50 border-none rounded-2xl px-6 py-3 font-bold focus:ring-2 focus:ring-blue-600 outline-none min-h-[120px]" value={currentPitch.description} onChange={(e) => setCurrentPitch({...currentPitch, description: e.target.value})} />
                <div className="flex gap-4 pt-4">
                  <button type="button" onClick={() => setIsEditDialogOpen(false)} className="flex-1 py-3 rounded-2xl font-black text-gray-500 hover:bg-gray-100 transition-all">Annuler</button>
                  <button type="submit" className="flex-[2] py-3 bg-blue-600 text-white rounded-2xl font-black shadow-lg hover:bg-blue-700 active:scale-95 transition-all">Mettre à jour</button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
