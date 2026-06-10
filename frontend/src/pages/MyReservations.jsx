import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { setReservations, setLoading, setError, updateReservationStatus } from '@/store/slices/reservationSlice';
import api from '@/lib/api';
import { Link, useNavigate } from 'react-router-dom';
import { setLogout } from '@/store/slices/authSlice';
import { Button } from '@/components/ui/button';

const MyReservations = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { reservations = [], loading = false, error = null } = useSelector((state) => state.reservations) || {};
  
  const [dateFilter, setDateFilter] = useState('');

  const filteredReservations = reservations.filter(res => {
    if (!dateFilter) return true;
    return res.date_match === dateFilter;
  });

  const fetchReservations = async () => {
    dispatch(setLoading(true));
    try {
      const response = await api.get('/reservations');
      dispatch(setReservations(Array.isArray(response.data) ? response.data : []));
    } catch (err) {
      if (err.response?.status === 401) {
        dispatch(setLogout());
        dispatch(setError('Votre session a expiré. Connectez-vous pour voir vos réservations.'));
      } else {
        dispatch(setError(err.response?.data?.message || err.message));
      }
    } finally {
      dispatch(setLoading(false));
    }
  };

  const handleCancel = async (id) => {
    if (!window.confirm('Voulez-vous vraiment annuler cette réservation ?')) return;
    try {
      await api.put(`/reservations/${id}`, { statut: 'canceled' });
      dispatch(updateReservationStatus({ id, statut: 'canceled' }));
    } catch (err) {
      alert('Erreur lors de l\'annulation : ' + (err.response?.data?.message || err.message));
    }
  };

  useEffect(() => {
    fetchReservations();
  }, [dispatch]);

  if (loading) return (
    <div className="flex flex-col items-center justify-center min-h-[400px]">
      <div className="animate-spin text-4xl mb-4">⚽</div>
      <p className="text-gray-500 font-bold animate-pulse">Récupération de vos matchs...</p>
    </div>
  );

  if (error) return (
    <div className="mx-auto max-w-xl rounded-lg border bg-card p-8 text-center shadow-soft">
      <p className="mb-5 font-bold text-destructive">Erreur: {error}</p>
      <Button onClick={() => navigate('/login')}>Se connecter</Button>
    </div>
  );

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      <div>
        <h1 className="text-4xl font-black text-gray-900 tracking-tighter">Mes Réservations</h1>
        <p className="text-gray-500 font-bold mt-1 italic">Consultez l'historique de vos matchs</p>
      </div>

      <div className="bg-white rounded-[2.5rem] border border-gray-100 shadow-2xl overflow-hidden ring-1 ring-gray-100">
        <div className="bg-gray-50 p-6 border-b border-gray-100 flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
          <h2 className="text-lg font-black text-gray-900 flex items-center gap-2">
            <span>🏟️</span> Historique des réservations
          </h2>
          <div className="flex items-center gap-3">
            <label className="text-sm font-bold text-gray-500">Filtrer par date:</label>
            <input 
              type="date" 
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="bg-white border border-gray-200 rounded-xl px-4 py-2 text-sm font-bold text-gray-700 outline-none focus:ring-2 focus:ring-blue-600 transition-all"
            />
            {dateFilter && (
              <button 
                onClick={() => setDateFilter('')}
                className="text-xs font-black text-gray-400 hover:text-red-500 transition-colors"
              >
                Effacer
              </button>
            )}
          </div>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="text-[10px] font-black uppercase tracking-widest text-gray-400 bg-gray-50/50">
                <th className="py-5 px-8">Terrain</th>
                <th className="py-5 px-8">Date & Heure</th>
                <th className="py-5 px-8 text-right">Statut</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filteredReservations.map((res) => (
                <tr key={res.id} className="hover:bg-gray-50/50 transition-all group">
                  <td className="py-6 px-8">
                    <div className="font-black text-gray-900 text-lg tracking-tight group-hover:text-blue-600 transition-colors">{res.terrain?.nom}</div>
                    <div className="text-xs text-gray-400 font-bold flex items-center gap-1 mt-0.5">
                      📍 {res.terrain?.localisation}
                    </div>
                  </td>
                  <td className="py-6 px-8">
                    <div className="flex flex-col gap-1">
                      <div className="text-sm font-black text-gray-700 flex items-center gap-2">
                        <span className="opacity-50">📅</span> {res.date_match}
                      </div>
                      <div className="text-xs font-bold text-gray-400 flex items-center gap-2 italic">
                        <span className="opacity-50">🕒</span> {res.heure_debut} - {res.heure_fin}
                      </div>
                    </div>
                  </td>
                  <td className="py-6 px-8 text-right">
                    <div className="flex flex-col items-end gap-2">
                      <span className={`inline-block text-[10px] font-black uppercase px-4 py-1.5 rounded-full border tracking-widest ${
                        res.statut === 'confirmed' ? 'bg-green-50 text-green-700 border-green-100 shadow-sm shadow-green-600/5' :
                        res.statut === 'canceled' ? 'bg-red-50 text-red-700 border-red-100' :
                        'bg-yellow-50 text-yellow-700 border-yellow-100 animate-pulse'
                      }`}>
                        {res.statut === 'confirmed' ? 'Confirmé' : res.statut === 'canceled' ? 'Annulé' : 'En attente'}
                      </span>
                      {res.statut === 'pending' && (
                        <button 
                          onClick={() => handleCancel(res.id)}
                          className="text-[10px] font-black text-red-500 hover:text-red-700 uppercase tracking-tighter underline underline-offset-4"
                        >
                          Annuler
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              
              {filteredReservations.length === 0 && (
                <tr>
                  <td colSpan="3" className="py-24 text-center">
                    <div className="text-5xl opacity-10 mb-4">👟</div>
                    <p className="text-gray-400 font-black italic tracking-tight uppercase text-sm">Aucune réservation trouvée</p>
                    <Link to="/">
                      <button className="mt-6 text-blue-600 font-black hover:underline underline-offset-4 decoration-2">Découvrir les terrains disponible ➔</button>
                    </Link>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default MyReservations;
