import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { setLogin } from '@/store/slices/authSlice';
import api from '@/lib/api';
import { AlertCircle, LockKeyhole, Mail, Phone, UserRound, UserPlus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

const Register = () => {
  const [formData, setFormData] = useState({ name: '', email: '', telephone: '', password: '', password_confirmation: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formData.password !== formData.password_confirmation) {
      setError('Les mots de passe ne correspondent pas');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const response = await api.post('/register', formData);
      dispatch(setLogin(response.data));
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Échec de l\'inscription');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[82vh] w-full max-w-2xl items-center py-8">
      <Card className="w-full shadow-soft">
        <CardHeader className="space-y-2">
          <div className="mb-2 flex h-11 w-11 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <UserPlus className="h-5 w-5" />
          </div>
          <CardTitle className="text-3xl font-black tracking-tight">Créer un compte</CardTitle>
          <CardDescription className="text-base">Rejoignez La3bin et réservez votre prochain match.</CardDescription>
        </CardHeader>
        
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-5">
          {error && (
            <div className="flex items-center gap-3 rounded-md border border-destructive/20 bg-destructive/10 p-3 text-sm font-semibold text-destructive">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="name">Nom complet</Label>
              <div className="relative">
                <UserRound className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input id="name" name="name" value={formData.name} onChange={handleChange} required placeholder="Ahmed Amine" className="pl-10" />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="telephone">Téléphone</Label>
              <div className="relative">
                <Phone className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input id="telephone" name="telephone" value={formData.telephone} onChange={handleChange} placeholder="06XXXXXXXX" className="pl-10" />
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="register-email">Adresse email</Label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input id="register-email" name="email" type="email" value={formData.email} onChange={handleChange} required placeholder="exemple@gmail.com" className="pl-10" />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="register-password">Mot de passe</Label>
              <div className="relative">
                <LockKeyhole className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input id="register-password" name="password" type="password" value={formData.password} onChange={handleChange} required className="pl-10" />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="password-confirmation">Confirmation</Label>
              <div className="relative">
                <LockKeyhole className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input id="password-confirmation" name="password_confirmation" type="password" value={formData.password_confirmation} onChange={handleChange} required className="pl-10" />
              </div>
            </div>
          </div>

          <Button
            type="submit" 
            className="h-11 w-full"
            disabled={loading}
          >
            {loading ? 'Création...' : 'Créer mon compte'}
          </Button>

          <div className="pt-2 text-center">
            <p className="text-sm font-medium text-muted-foreground">
              Déjà inscrit ?{' '}
              <Link to="/login" className="font-semibold text-primary underline-offset-4 hover:underline">
                Connectez-vous ici
              </Link>
            </p>
          </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default Register;
