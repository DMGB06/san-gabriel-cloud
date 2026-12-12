import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LogOut, Activity } from 'lucide-react';
import './Navbar.css';

const Navbar = () => {
  const { user, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <div className="container navbar-content">
        <Link to="/" className="navbar-brand">
          <Activity size={24} />
          <span>San Gabriel</span>
        </Link>

        <div className={`navbar-menu ${!isAuthenticated ? 'navbar-menu-guest' : ''}`}>
          {isAuthenticated ? (
            <>
              <Link to="/dashboard" className="nav-link">Panel</Link>
              
              {user?.role === 'patient' && (
                <>
                  <Link to="/appointments" className="nav-link">Mis citas</Link>
                  <Link to="/doctors" className="nav-link">Buscar médicos</Link>
                  <Link to="/medical-records" className="nav-link">Historial de atenciones</Link>
                </>
              )}

              {user?.role === 'doctor' && (
                <>
                  <Link to="/appointments" className="nav-link">Citas</Link>
                  <Link to="/medical-records" className="nav-link">Historial de atenciones</Link>
                </>
              )}

              {user?.role === 'admin' && (
                <>
                  <Link to="/doctors" className="nav-link">Médicos</Link>
                  <Link to="/appointments" className="nav-link">Citas</Link>
                  <Link to="/patients" className="nav-link">Gestión</Link>
                </>
              )}

              <div className="navbar-user">
                <span className="user-name">{user?.name}</span>
                <span className="user-role">{{ admin:'Administración', doctor:'Médico', patient:'Paciente' }[user?.role]}</span>
                <button onClick={handleLogout} className="btn-logout" aria-label="Cerrar sesión">
                  <LogOut size={18} />
                </button>
              </div>
            </>
          ) : (
            <>
              <Link to="/login" className="nav-link">Iniciar sesión</Link>
              <Link to="/register" className="btn btn-primary">Registrarse</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
