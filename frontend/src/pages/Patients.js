import React, { useCallback, useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { appointmentAPI, doctorAPI, patientAPI } from '../services/api';

const fields = {
  patient: [['name','Nombre'],['email','Correo','email'],['dni','DNI ficticio'],['contact','Teléfono','tel',true],['password','Contraseña temporal','password']],
  specialty: [['name','Especialidad'],['department','Área']],
  doctor: [['name','Nombre'],['email','Correo','email'],['password','Contraseña temporal','password']],
  appointment: [['appointment_date','Fecha de Lima','date'],['appointment_time','Hora de Lima','time'],['reason','Motivo ficticio']]
};
const titles = { patient:'Registrar paciente', specialty:'Registrar especialidad', doctor:'Registrar médico', appointment:'Registrar cita' };

export default function Patients() {
  const { user } = useAuth();
  const [view,setView] = useState('patient');
  const [patients,setPatients] = useState([]);
  const [specialties,setSpecialties] = useState([]);
  const [doctors,setDoctors] = useState([]);
  const [error,setError] = useState('');
  const [message,setMessage] = useState('');
  const [busy,setBusy] = useState(false);

  const refresh = useCallback(async (query) => {
    const [p,s,d] = await Promise.all([patientAPI.list(query),doctorAPI.specialties(),doctorAPI.getAll()]);
    setPatients(p.data.data);
    setSpecialties(s.data.data);
    setDoctors(d.data.data);
  }, []);

  useEffect(() => {
    if (user?.role === 'admin') refresh().catch(() => setError('No se pudo cargar el registro'));
  }, [user,refresh]);

  if (user?.role !== 'admin') return <Navigate to="/dashboard" replace />;

  async function submit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const inputs = Object.fromEntries(new FormData(form));
    setError('');
    setMessage('');
    setBusy(true);
    try {
      await { patient: patientAPI.create, specialty:doctorAPI.createSpecialty,
        doctor:doctorAPI.create, appointment:appointmentAPI.create }[view](inputs);
      form.reset();
      setMessage('Registro guardado');
      await refresh();
    } catch (err) {
      setError(err.response?.data?.message || 'No se pudo completar la operación');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="container" style={{padding:'32px 20px'}}>
      <div className="page-header"><h1>Gestión del centro</h1><p>Usa solo datos ficticios.</p></div>
      <div className="card">
        <div className="form-group"><label htmlFor="management-action">Operación</label>
          <select id="management-action" value={view} onChange={event => setView(event.target.value)}>
            {Object.entries(titles).map(([key,title]) => <option key={key} value={key}>{title}</option>)}
          </select></div>
        <form key={view} onSubmit={submit}>
          {fields[view].map(([key,label,type,optional]) => <div className="form-group" key={key}>
            <label htmlFor={`manage-${key}`}>{label}</label>
            <input name={key} id={`manage-${key}`} type={type || 'text'} required={!optional}
              minLength={key === 'password' ? 12 : undefined}
              maxLength={key === 'dni' ? 8 : key === 'password' ? 72 : 100}
              pattern={key === 'dni' ? '[0-9]{8}' : undefined} />
          </div>)}
          {view === 'doctor' && <div className="form-group"><label htmlFor="manage-specialty">Especialidad</label>
            <select id="manage-specialty" name="specialization" required>
              <option value="">Selecciona una especialidad</option>
              {specialties.map(s => <option key={s.name}>{s.name}</option>)}
            </select></div>}
          {view === 'appointment' && <>
            <div className="form-group"><label htmlFor="manage-patient">Paciente</label>
              <select id="manage-patient" name="patient_id" required><option value="">Selecciona un paciente</option>
                {patients.map(p => <option key={p.id} value={p.id}>{p.name} · {p.dni}</option>)}
              </select></div>
            <div className="form-group"><label htmlFor="manage-doctor">Médico</label>
              <select id="manage-doctor" name="doctor_id" required><option value="">Selecciona un médico</option>
                {doctors.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
              </select></div>
          </>}
          {error && <p className="alert alert-error" role="alert">{error}</p>}
          {message && <p className="alert alert-success" role="status">{message}</p>}
          <button className="btn btn-primary" disabled={busy}>Guardar</button>
        </form>
      </div>
      <div className="card" style={{marginTop:20}}>
        <h2>Consulta de pacientes</h2>
        <form onSubmit={event => {
          event.preventDefault();
          refresh(new FormData(event.currentTarget).get('q')).catch(() => setError('No se pudo buscar'));
        }}>
          <div className="form-group"><label htmlFor="patient-search">Nombre o DNI</label>
            <input id="patient-search" name="q" maxLength={100} /></div>
          <button className="btn btn-secondary">Buscar</button>
        </form>
        <ul>{patients.map(p => <li key={p.id}>{p.name} · {p.dni}</li>)}</ul>
      </div>
      <div className="card" style={{marginTop:20}}><h2>Especialidades</h2>
        <ul>{specialties.map(s => <li key={s.name}>{s.name} · {s.department}</li>)}</ul>
      </div>
    </div>
  );
}
