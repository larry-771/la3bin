import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { setSelectedPitch, setLoading, setError } from '@/store/slices/pitchSlice';
import { setLogout } from '@/store/slices/authSlice';
import api from '@/lib/api';

const PitchDetails = () => {
  const { id } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { selectedPitch, loading, error } = useSelector((state) => state.pitches) || {};
  const { isAuthenticated, user } = useSelector((state) => state.auth) || {};

  const [date, setDate] = useState('');
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [bookingLoading, setBookingLoading] = useState(false);
  const [bookingMessage, setBookingMessage] = useState({ type: '', text: '' });

  const getDayName = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    const days = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'];
    return days[date.getDay()];
  };

  const currentDayAvailability = selectedPitch?.availabilities?.find(
    (a) => a.jour_semaine === getDayName(date)
  );

  const availableHours = React.useMemo(() => {
    if (!currentDayAvailability) return [];
    const start = parseInt(currentDayAvailability.heure_ouverture.split(':')[0]);
    const end = parseInt(currentDayAvailability.heure_fermeture.split(':')[0]);
    const hours = [];
    for (let i = start; i <= end; i++) {
      hours.push(i.toString().padStart(2, '0') + ':00');
    }
    return hours;
  }, [currentDayAvailability]);

  useEffect(() => {
    const fetchPitch = async () => {
      dispatch(setLoading(true));
      try {
        const response = await api.get(`/terrains/${id}`, { skipAuth: true });
        dispatch(setSelectedPitch(response.data));
      } catch (err) {
        dispatch(setError(err.message || 'Erreur'));
      } finally {
        dispatch(setLoading(false));
      }
    };
    if (id) fetchPitch();
  }, [id, dispatch]);

  const handleBooking = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) { navigate('/login'); return; }
    setBookingLoading(true);
    setBookingMessage({ type: '', text: '' });
    try {
      await api.post('/reservations', { terrain_id: id, date_match: date, heure_debut: startTime, heure_fin: endTime });
      setBookingMessage({ type: 'success', text: 'Réservation envoyée ! En attente de validation.' });
    } catch (err) {
      if (err.response?.status === 401) {
        dispatch(setLogout());
        setBookingMessage({ type: 'error', text: 'Votre session a expiré. Connectez-vous pour réserver.' });
        navigate('/login');
      } else {
        setBookingMessage({ type: 'error', text: err.response?.data?.message || 'Erreur' });
      }
    } finally { setBookingLoading(false); }
  };

  if (loading) return <div className="text-center py-20 font-bold text-gray-400 animate-pulse">Chargement du terrain...</div>;
  if (error) return <div className="text-center py-20 text-red-600 font-black">Erreur: {error}</div>;
  if (!selectedPitch) return <div className="text-center py-20 text-gray-400">Terrain introuvable</div>;

  const isAdmin = user?.role === 'admin';

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <Link to="/" className="inline-flex items-center text-sm font-black text-gray-400 hover:text-blue-600 transition-colors">
        ← Retour aux terrains
      </Link>

      <div className={isAdmin ? "space-y-8" : "grid grid-cols-1 lg:grid-cols-3 gap-8"}>
        <div className={isAdmin ? "w-full space-y-8" : "lg:col-span-2 space-y-8"}>
          <div className="aspect-video relative rounded-[2.5rem] overflow-hidden bg-gray-200 shadow-2xl">
            {selectedPitch.image_url ? (
              <img src={selectedPitch.image_url} alt={selectedPitch.nom} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-gray-400 text-6xl">🥅</div>
            )}
          </div>
          
          <div className="space-y-6 px-2">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <h1 className="text-4xl md:text-5xl font-black text-gray-900 tracking-tighter">{selectedPitch.nom}</h1>
              <div className="bg-blue-600 text-white px-6 py-2 rounded-full font-black text-xl shadow-lg shadow-blue-600/20">
                {selectedPitch.prix_heure} DH/h
              </div>
            </div>
            
            <div className="flex items-center gap-2 text-gray-500 font-bold text-lg">
              📍 {selectedPitch.localisation}
            </div>

            <div className="bg-white p-8 rounded-[2rem] border border-gray-100 shadow-xl space-y-4">
              <h3 className="text-xl font-black text-gray-900 flex items-center gap-2">ℹ️ Description</h3>
              <p className="text-gray-600 leading-relaxed font-medium italic">"{selectedPitch.description || 'Pas de description.'}"</p>
            </div>

            <div className="bg-white p-8 rounded-[2rem] border border-gray-100 shadow-xl space-y-6">
              <h3 className="text-xl font-black text-gray-900 flex items-center gap-2">⏰ Horaires d'ouverture</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {selectedPitch.availabilities?.length > 0 ? (
                  selectedPitch.availabilities.map((avail) => (
                    <div key={avail.id} className="flex justify-between items-center p-4 bg-gray-50 rounded-2xl border border-gray-100 transition-all hover:bg-white hover:shadow-md group">
                      <span className="font-black text-gray-900">{avail.jour_semaine}</span>
                      <span className="text-sm font-black text-blue-600 bg-blue-50 px-3 py-1 rounded-full group-hover:bg-blue-600 group-hover:text-white transition-all">
                        {avail.heure_ouverture} - {avail.heure_fermeture}
                      </span>
                    </div>
                  ))
                ) : (
                  <p className="col-span-full text-gray-400 font-bold italic text-center py-4">Horaires non communiqués.</p>
                )}
              </div>
            </div>

            {isAdmin && (
              <div className="bg-blue-50 p-8 rounded-[2.5rem] border border-blue-100 flex flex-col md:flex-row items-center gap-6 shadow-lg shadow-blue-600/5">
                <div className="text-4xl">🛡️</div>
                <div className="flex-1 text-center md:text-left">
                  <h4 className="text-xl font-black text-blue-900">Mode Administrateur</h4>
                  <p className="text-blue-700 font-bold">Vous visualisez ce terrain en tant que gestionnaire. Les réservations sont désactivées pour votre compte.</p>
                </div>
                <Link to="/admin">
                  <button className="bg-blue-600 text-white px-8 py-3 rounded-2xl font-black shadow-lg hover:bg-blue-700 transition-all whitespace-nowrap">Tableau de bord</button>
                </Link>
              </div>
            )}
          </div>
        </div>

        {!isAdmin && (
          <div className="lg:col-span-1">
            <div className="sticky top-24 bg-white rounded-[2.5rem] border border-gray-100 shadow-2xl overflow-hidden ring-1 ring-gray-100">
              <div className="bg-gray-900 p-8 text-white text-center">
                <h2 className="text-2xl font-black tracking-tight">Réserver</h2>
                <p className="text-gray-400 text-sm font-bold uppercase tracking-widest mt-1">Place limitée</p>
              </div>
              <form onSubmit={handleBooking} className="p-8 space-y-6">
                <div className="space-y-2">
                  <label className="text-xs font-black uppercase tracking-widest text-gray-400 ml-1">📅 Date du match</label>
                  <input 
                    type="date" 
                    value={date} 
                    onChange={(e) => setDate(e.target.value)} 
                    required 
                    min={new Date().toISOString().split('T')[0]} 
                    className="w-full bg-gray-50 border-none rounded-2xl px-6 py-4 font-bold focus:ring-2 focus:ring-blue-600 outline-none transition-all"
                  />
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-xs font-black uppercase tracking-widest text-gray-400 ml-1">🕒 Début</label>
                    <select 
                      value={startTime} 
                      onChange={(e) => setStartTime(e.target.value)} 
                      required 
                      disabled={!date || availableHours.length === 0}
                      className="w-full bg-gray-50 border-none rounded-2xl px-4 py-4 font-bold focus:ring-2 focus:ring-blue-600 outline-none transition-all disabled:opacity-50"
                    >
                      <option value="">--:--</option>
                      {availableHours.slice(0, -1).map((h) => (
                        <option key={h} value={h}>{h}</option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-black uppercase tracking-widest text-gray-400 ml-1">🕒 Fin</label>
                    <select 
                      value={endTime} 
                      onChange={(e) => setEndTime(e.target.value)} 
                      required 
                      disabled={!startTime}
                      className="w-full bg-gray-50 border-none rounded-2xl px-4 py-4 font-bold focus:ring-2 focus:ring-blue-600 outline-none transition-all disabled:opacity-50"
                    >
                      <option value="">--:--</option>
                      {availableHours.filter(h => h > startTime).map((h) => (
                        <option key={h} value={h}>{h}</option>
                      ))}
                    </select>
                  </div>
                </div>

                {date && availableHours.length === 0 && (
                  <p className="text-red-500 text-xs font-bold text-center">Le terrain est fermé ce jour-là.</p>
                )}

                {bookingMessage.text && (
                  <div className={`p-4 rounded-2xl text-sm font-black text-center ${bookingMessage.type === 'success' ? "bg-green-50 text-green-700 border border-green-100" : "bg-red-50 text-red-700 border border-red-100"}`}>
                    {bookingMessage.text}
                  </div>
                )}

                <button 
                  type="submit" 
                  disabled={bookingLoading}
                  className="w-full bg-blue-600 text-white py-4 rounded-2xl font-black text-lg shadow-xl shadow-blue-600/20 hover:bg-blue-700 active:scale-95 transition-all flex items-center justify-center gap-2"
                >
                  {bookingLoading ? '...' : 'Confirmer ✅'}
                </button>
                
                <p className="text-[10px] text-center text-gray-400 font-black uppercase tracking-tighter">Paiement sécurisé sur place</p>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default PitchDetails;
