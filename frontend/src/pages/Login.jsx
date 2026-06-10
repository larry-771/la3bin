import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { setLogin } from '@/store/slices/authSlice';
import api from '@/lib/api';
import { AlertCircle, LockKeyhole, Mail, Trophy } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const response = await api.post('/login', { email, password });
      dispatch(setLogin(response.data));
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Identifiants incorrects');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto grid min-h-[78vh] w-full max-w-5xl items-center gap-8 lg:grid-cols-[1fr_440px]">
      <section className="hidden lg:block">
        <div className="max-w-xl space-y-5">
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-soft">
            <Trophy className="h-6 w-6" />
          </div>
          <h1 className="text-5xl font-black leading-tight tracking-tight text-foreground">
            Reprenez votre terrain en quelques secondes.
          </h1>
          <p className="text-lg font-medium leading-8 text-muted-foreground">
            Connectez-vous pour consulter vos matchs, gérer vos réservations et retrouver les meilleurs créneaux disponibles.
          </p>
        </div>
      </section>

      <Card className="w-full shadow-soft">
        <CardHeader className="space-y-2">
          <CardTitle className="text-3xl font-black tracking-tight">Bienvenue</CardTitle>
          <CardDescription className="text-base">Connectez-vous pour continuer sur La3bin.</CardDescription>
        </CardHeader>
        
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-5">
          {error && (
            <div className="flex items-center gap-3 rounded-md border border-destructive/20 bg-destructive/10 p-3 text-sm font-semibold text-destructive">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}
          
          <div className="space-y-2">
            <Label htmlFor="email">Adresse email</Label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="email"
              type="email" 
              value={email} 
              onChange={(e) => setEmail(e.target.value)} 
              required 
              placeholder="nom@exemple.com"
                className="pl-10"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="password">Mot de passe</Label>
            <div className="relative">
              <LockKeyhole className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="password"
              type="password" 
              value={password} 
              onChange={(e) => setPassword(e.target.value)} 
              required 
                className="pl-10"
              />
            </div>
          </div>

          <Button
            type="submit" 
            className="h-11 w-full"
            disabled={loading}
          >
            {loading ? 'Connexion...' : 'Se connecter'}
          </Button>

          <div className="pt-2 text-center">
            <p className="text-sm font-medium text-muted-foreground">
              Pas encore de compte ?{' '}
              <Link to="/register" className="font-semibold text-primary underline-offset-4 hover:underline">
                S'inscrire gratuitement
              </Link>
            </p>
          </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default Login;
