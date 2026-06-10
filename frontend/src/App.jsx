import { lazy, Suspense } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { useSelector } from 'react-redux'
import Layout from './components/Layout'
import Home from './pages/Home'
import Login from './pages/Login'
import Register from './pages/Register'
import PitchDetails from './pages/PitchDetails'
import MyReservations from './pages/MyReservations'

const AdminDashboard = lazy(() => import('./pages/AdminDashboard'))

function App() {
  console.log('App component rendering');
  const { isAuthenticated, user } = useSelector((state) => state.auth) || {};
  console.log('Auth state:', { isAuthenticated, userRole: user?.role });

  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={!isAuthenticated ? <Login /> : <Navigate to="/" />} />
        <Route path="/register" element={!isAuthenticated ? <Register /> : <Navigate to="/" />} />
        <Route path="/pitch/:id" element={<PitchDetails />} />
        
        {/* Protected Routes */}
        <Route path="/my-reservations" element={isAuthenticated ? <MyReservations /> : <Navigate to="/login" />} />
        
        {/* Admin Routes */}
        <Route
          path="/admin"
          element={
            user?.role === 'admin' ? (
              <Suspense fallback={<div className="py-16 text-center font-bold text-gray-500">Chargement...</div>}>
                <AdminDashboard />
              </Suspense>
            ) : (
              <Navigate to="/" />
            )
          }
        />
      </Routes>
    </Layout>
  )
}

export default App
