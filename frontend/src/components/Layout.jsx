import { Link, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { setLogout } from '@/store/slices/authSlice';
import { CalendarDays, LogOut, Shield, Trophy } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

const Layout = ({ children }) => {
  const auth = useSelector((state) => state.auth) || {};
  const { isAuthenticated, user } = auth;
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleLogout = () => {
    dispatch(setLogout());
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-background flex flex-col font-sans selection:bg-primary/30">
      <header className="sticky top-4 z-50 mx-4 md:mx-auto md:max-w-6xl mt-4 rounded-full border border-white/20 glass shadow-soft transition-all duration-300">
        <div className="container h-16 flex items-center justify-between px-6">
          <Link to="/" className="flex items-center gap-3 no-underline group">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-tr from-primary to-purple-600 text-primary-foreground shadow-lg group-hover:shadow-primary/50 group-hover:-translate-y-0.5 transition-all duration-300">
              <Trophy className="h-5 w-5" />
            </span>
            <span className="font-black text-2xl text-foreground tracking-tight group-hover:text-primary transition-colors">La3bin</span>
          </Link>

          <nav className="flex items-center gap-2 sm:gap-4">
            {isAuthenticated ? (
              <>
                <Button asChild variant="ghost" className="hidden md:inline-flex rounded-full font-bold hover:bg-primary/10 hover:text-primary transition-colors">
                  <Link to="/my-reservations">
                    <CalendarDays className="h-4 w-4 mr-2" />
                    Mes Matchs
                  </Link>
                </Button>
                {user?.role === 'admin' && (
                  <Button asChild variant="outline" size="sm" className="hidden md:inline-flex rounded-full font-bold border-primary/20 hover:bg-primary hover:text-white transition-colors">
                    <Link to="/admin">
                      <Shield className="h-4 w-4 mr-2" />
                      Admin
                    </Link>
                  </Button>
                )}
                <div className="flex items-center gap-4 border-l border-border/50 pl-4 sm:pl-6">
                  <div className="hidden sm:flex flex-col items-end gap-1 leading-none">
                    <span className="text-sm font-black text-foreground">{user?.name}</span>
                    <Badge variant="secondary" className="h-5 px-2.5 rounded-full text-[10px] uppercase font-bold bg-primary/10 text-primary border-none">{user?.role}</Badge>
                  </div>
                  <Button
                    onClick={handleLogout} 
                    variant="ghost"
                    size="icon"
                    className="rounded-full hover:bg-destructive/10 hover:text-destructive transition-colors"
                    title="Déconnexion"
                  >
                    <LogOut className="h-5 w-5" />
                  </Button>
                </div>
              </>
            ) : (
              <>
                <Button asChild variant="ghost" className="rounded-full font-bold hover:bg-primary/10 hover:text-primary">
                  <Link to="/login">Connexion</Link>
                </Button>
                <Button asChild className="rounded-full font-black shadow-lg shadow-primary/25 hover:shadow-primary/40 hover:-translate-y-0.5 transition-all">
                  <Link to="/register">S'inscrire</Link>
                </Button>
              </>
            )}
          </nav>
        </div>
      </header>

      <main className="flex-grow container py-12 px-4 md:px-8 max-w-7xl mx-auto">
        {children}
      </main>

      <footer className="border-t border-border/50 bg-card/50 backdrop-blur-sm py-12 mt-auto">
        <div className="container text-center max-w-4xl mx-auto">
          <div className="flex items-center justify-center gap-2 mb-6">
            <Trophy className="h-6 w-6 text-primary/50" />
            <span className="font-black text-xl text-foreground/50 tracking-tight">La3bin</span>
          </div>
          <p className="text-sm text-muted-foreground font-semibold">
            © {new Date().getFullYear()} La3bin - Premium Pitch Booking in Morocco.
            <br className="md:hidden" /> Tous droits réservés.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default Layout;
