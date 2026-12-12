import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Calendar, Users, FileText, Activity } from 'lucide-react';
import './Home.css';

const Home = () => {
  const { isAuthenticated } = useAuth();

  return (
    <div className="home-container">
      <section className="hero-section">
        <div className="container">
          <div className="hero-content">
            <h1>Centro de Salud San Gabriel</h1>
            <p className="hero-subtitle">
              Gestiona citas y consulta atenciones ficticias en un solo lugar.
            </p>
            <div className="hero-actions">
              {!isAuthenticated ? (
                <>
                  <Link to="/register" className="btn btn-primary btn-lg">
                    Registrarse
                  </Link>
                  <Link to="/login" className="btn btn-secondary btn-lg">
                    Iniciar sesión
                  </Link>
                </>
              ) : (
                <Link to="/dashboard" className="btn btn-primary btn-lg">
                  Ir al panel
                </Link>
              )}
            </div>
          </div>
        </div>
      </section>

      <section className="features-section">
        <div className="container">
          <h2>Servicios del prototipo</h2>
          <div className="features-grid">
            <div className="feature-card">
              <div className="feature-icon">
                <Calendar size={32} />
              </div>
              <h3>Reserva de citas</h3>
              <p>Solicita citas con el médico de tu preferencia.</p>
            </div>

            <div className="feature-card">
              <div className="feature-icon">
                <Users size={32} />
              </div>
              <h3>Catálogo de médicos</h3>
              <p>Consulta médicos por área y especialidad.</p>
            </div>

            <div className="feature-card">
              <div className="feature-icon">
                <FileText size={32} />
              </div>
              <h3>Historial digital</h3>
              <p>Consulta las atenciones registradas.</p>
            </div>

            <div className="feature-card">
              <div className="feature-icon">
                <Activity size={32} />
              </div>
              <h3>Seguimiento de citas</h3>
              <p>Revisa el estado de tus citas en el portal.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="cta-section">
        <div className="container">
          <h2>Accede al sistema</h2>
          <p>Prototipo académico con datos exclusivamente ficticios.</p>
          {!isAuthenticated && (
            <Link to="/register" className="btn btn-primary btn-lg">
              Crear cuenta
            </Link>
          )}
        </div>
      </section>
    </div>
  );
};

export default Home;
