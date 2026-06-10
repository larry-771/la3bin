import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { setPitches, setLoading, setError } from '@/store/slices/pitchSlice';
import api from '@/lib/api';
import { Link } from 'react-router-dom';
import { ArrowRight, MapPin, RotateCcw, Star, Trophy, Zap } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';

const Home = () => {
  const dispatch = useDispatch();
  const pitchState = useSelector((state) => state.pitches) || {};
  const { pitches = [], loading = false, error = null } = pitchState;

  useEffect(() => {
    const fetchPitches = async () => {
      dispatch(setLoading(true));
      try {
        const response = await api.get('/terrains');
        dispatch(setPitches(Array.isArray(response.data) ? response.data : []));
      } catch (err) {
        dispatch(setError(err.message || 'Erreur'));
      } finally {
        dispatch(setLoading(false));
      }
    };
    fetchPitches();
  }, [dispatch]);

  if (loading) return (
    <div className="flex flex-col items-center justify-center min-h-[400px]">
      <div className="relative">
        <Trophy className="mb-4 h-12 w-12 text-primary animate-bounce" />
        <div className="absolute -inset-4 bg-primary/20 blur-xl rounded-full animate-pulse -z-10"></div>
      </div>
      <p className="text-muted-foreground font-semibold animate-pulse mt-4">Chargement des terrains premium...</p>
    </div>
  );

  if (error) return (
    <div className="mx-auto max-w-2xl rounded-2xl glass-dark border border-destructive/20 bg-destructive/10 py-16 text-center shadow-soft">
      <p className="text-destructive font-black text-xl mb-4">Erreur : {error}</p>
      <Button onClick={() => window.location.reload()} variant="destructive" className="rounded-full px-8">
        <RotateCcw className="mr-2 h-4 w-4" />
        Réessayer
      </Button>
    </div>
  );

  return (
    <div className="space-y-16">
      {/* Hero Section */}
      <section className="relative overflow-hidden rounded-[2.5rem] bg-card p-8 shadow-2xl md:p-16 border border-white/40 glass">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-purple-500/5 to-transparent z-0"></div>
        <div className="absolute -top-40 -right-40 w-[500px] h-[500px] bg-primary/20 rounded-full blur-[100px] z-0 pointer-events-none"></div>
        <div className="absolute -bottom-40 -left-40 w-[500px] h-[500px] bg-purple-500/20 rounded-full blur-[100px] z-0 pointer-events-none"></div>

        <div className="relative z-10 max-w-3xl space-y-8 text-center md:text-left">
          <Badge className="bg-primary/10 text-primary hover:bg-primary/20 px-4 py-1.5 rounded-full text-sm font-bold border-none shadow-sm backdrop-blur-md">
            <Zap className="h-4 w-4 mr-1 inline" /> #1 au Maroc
          </Badge>
          <h1 className="text-5xl md:text-7xl font-black leading-tight tracking-tight text-foreground">
            Réservez votre match en <span className="text-gradient">10 secondes.</span>
          </h1>
          <p className="text-xl text-muted-foreground max-w-xl font-medium leading-relaxed">
            Trouvez les meilleurs terrains de foot à proximité, vérifiez la disponibilité en temps réel et réservez instantanément.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 pt-6 justify-center md:justify-start">
            <Button asChild size="lg" className="rounded-full px-8 py-6 text-lg font-black shadow-lg shadow-primary/25 hover:shadow-primary/40 hover:-translate-y-1 transition-all duration-300">
              <Link to="/register">
                Commencer maintenant
                <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
            </Button>
          </div>
        </div>
        <div className="pointer-events-none absolute bottom-12 right-12 hidden h-48 w-48 items-center justify-center rounded-3xl border border-white/20 bg-white/10 backdrop-blur-md text-primary/30 md:flex shadow-2xl rotate-12 transform hover:rotate-0 transition-transform duration-700">
          <Trophy className="h-24 w-24 text-primary" />
        </div>
      </section>

      {/* Pitches List */}
      <div className="space-y-8">
        <div className="flex items-center justify-between px-2">
          <div>
            <h2 className="text-3xl font-black text-foreground tracking-tight">Terrains Populaires</h2>
            <p className="text-base text-muted-foreground font-medium mt-1">Top sélections pour vous</p>
          </div>
          <Badge variant="secondary" className="px-4 py-2 rounded-full font-black text-sm glass">
            {pitches.length} Terrains
          </Badge>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {pitches.map((pitch) => (
            <Card key={pitch.id} className="group overflow-hidden rounded-[2rem] border border-white/40 glass transition-all duration-500 hover:-translate-y-2 hover:shadow-2xl shadow-soft">
              <div className="aspect-video relative overflow-hidden bg-muted">
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent z-10"></div>
                {pitch.image_url ? (
                  <img 
                    src={pitch.image_url} 
                    alt={pitch.nom} 
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" 
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-gray-100 text-muted-foreground">
                    <Trophy className="h-16 w-16 opacity-10" />
                  </div>
                )}
                <Badge className="absolute right-4 top-4 z-20 bg-white/90 text-primary backdrop-blur-md hover:bg-white border-none shadow-lg px-3 py-1 font-black text-sm rounded-full">
                  {pitch.prix_heure} DH/h
                </Badge>
                <div className="absolute bottom-4 left-4 z-20 flex items-center gap-1.5 text-white text-sm font-semibold glass px-3 py-1.5 rounded-full border-none">
                  <MapPin className="h-4 w-4" />
                  {pitch.localisation}
                </div>
              </div>
              
              <CardContent className="p-8 space-y-4 relative bg-card">
                <div className="flex items-center justify-between">
                  <h3 className="text-2xl font-black text-foreground tracking-tight">{pitch.nom}</h3>
                  <div className="flex items-center gap-1 bg-amber-100 text-amber-600 px-2 py-1 rounded-full text-xs font-black">
                    <Star className="h-3.5 w-3.5 fill-current" />
                    4.9
                  </div>
                </div>
                
                <p className="text-muted-foreground text-sm font-medium line-clamp-2 leading-relaxed h-10">
                  {pitch.description || "Aucune description fournie pour ce terrain."}
                </p>
                
                <div className="pt-6">
                  <Button asChild className="w-full rounded-2xl py-6 font-black bg-gray-900 text-white hover:bg-primary transition-colors shadow-lg hover:shadow-primary/25">
                    <Link to={`/pitch/${pitch.id}`}>
                      Voir les créneaux
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
          
          {pitches.length === 0 && (
            <div className="col-span-full rounded-[2rem] border-2 border-dashed py-24 text-center glass">
              <Trophy className="mx-auto mb-4 h-16 w-16 text-muted-foreground/20" />
              <p className="text-muted-foreground font-black uppercase tracking-widest text-sm">Aucun terrain disponible</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Home;
