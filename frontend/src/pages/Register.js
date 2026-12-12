import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Auth.css';

export default function Register() {
  const [error,setError] = useState('');
  const [busy,setBusy] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();
  async function submit(event) {
    event.preventDefault();
    setError('');
    setBusy(true);
    const result = await register(Object.fromEntries(new FormData(event.currentTarget)));
    setBusy(false);
    if (result.success) navigate('/dashboard');
    else setError(result.message);
  }
  return (
    <div className="auth-container"><div className="auth-card">
      <h2>Registro de pacientes</h2>
      <p className="auth-subtitle">Demostración de San Gabriel. Ingresa solo datos ficticios.</p>
      {error && <div className="alert alert-error" role="alert">{error}</div>}
      <form onSubmit={submit}>
        <div className="form-group"><label htmlFor="register-name">Nombre completo</label>
          <input id="register-name" name="name" required maxLength={100} autoComplete="name" /></div>
        <div className="form-group"><label htmlFor="register-dni">DNI ficticio</label>
          <input id="register-dni" name="dni" required pattern="[0-9]{8}" inputMode="numeric" maxLength={8} /></div>
        <div className="form-group"><label htmlFor="register-email">Correo</label>
          <input id="register-email" name="email" type="email" required maxLength={100} autoComplete="email" /></div>
        <div className="form-group"><label htmlFor="register-password">Contraseña de al menos 12 caracteres</label>
          <input id="register-password" name="password" type="password" required minLength={12} maxLength={72} autoComplete="new-password" /></div>
        <button className="btn btn-primary btn-block" disabled={busy}>{busy ? 'Registrando…' : 'Crear cuenta'}</button>
      </form>
      <p className="auth-footer"><Link to="/login">Iniciar sesión</Link></p>
    </div></div>
  );
}
