import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { medicalRecordAPI } from '../services/api';
import { appointmentAPI } from '../services/api';
import { FileText, User, Calendar, Plus } from 'lucide-react';
import './MedicalRecords.css';

const MedicalRecords = () => {
  const { user } = useAuth();
  const [records, setRecords] = useState([]);
  const [patientFilter, setPatientFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [appointments, setAppointments] = useState([]);
  const [formData, setFormData] = useState({
    patient_id: '',
    appointment_id: '',
    diagnosis: '',
    prescription: '',
    treatment: '',
    notes: ''
  });

  useEffect(() => {
    fetchRecords();
    if (user?.role === 'doctor') {
      fetchAppointments();
    }
  }, [user?.role]);

  const fetchRecords = async () => {
    try {
      setLoading(true);
      const response = await medicalRecordAPI.getAll();
      setRecords(response.data.data);
    } catch (err) {
      setError(err.response?.data?.message || 'No se pudo cargar el historial');
    } finally {
      setLoading(false);
    }
  };

  const fetchAppointments = async () => {
    try {
      const response = await appointmentAPI.getAll();
      // Show all appointments (not just completed) so doctors can create records
      setAppointments(response.data.data.filter(apt => ['pending','confirmed'].includes(apt.status)));
    } catch (err) {
      setError('No se pudieron cargar las citas disponibles');
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    
    // Auto-fill patient_id when appointment is selected
    if (name === 'appointment_id' && value) {
      const selectedApt = appointments.find(apt => apt.id === parseInt(value));
      if (selectedApt) {
        setFormData(prev => ({ ...prev, patient_id: selectedApt.patient_id }));
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    
    try {
      await medicalRecordAPI.create(formData);
      setSuccess('Atención registrada');
      setShowCreateForm(false);
      setFormData({
        patient_id: '',
        appointment_id: '',
        diagnosis: '',
        prescription: '',
        treatment: '',
        notes: ''
      });
      fetchRecords();
      fetchAppointments();
    } catch (err) {
      setError(err.response?.data?.message || 'No se pudo registrar la atención');
    }
  };

  async function documentAction(recordId, save) {
    setError('');
    setSuccess('');
    try {
      if (save) {
        await medicalRecordAPI.saveDocument(recordId);
        setSuccess('Copia guardada en el almacenamiento privado');
        return;
      }
      const response = await medicalRecordAPI.getDocument(recordId);
      const url = URL.createObjectURL(response.data);
      const link = document.createElement('a');
      link.href = url;
      link.download = `atencion-${recordId}.json`;
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch {
      setError('No se pudo acceder a la copia de la atención');
    }
  }

  if (loading) {
    return (
      <div className="container" style={{ padding: '40px 20px' }}>
        <div className="spinner"></div>
      </div>
    );
  }

  const patients = new Map(records.map(record => [record.patient_id, record.patient_name]));
  const visibleRecords = patientFilter ? records.filter(record => String(record.patient_id) === patientFilter) : records;

  return (
    <div className="container" style={{ padding: '40px 20px' }}>
      <div className="page-header animate-fadeInUp">
        <h1>Historial de atenciones</h1>
        <p style={{ fontSize: '1rem', color: '#1e293b', marginBottom: '40px' }}>
          Consulta el historial de atenciones ficticias
        </p>
        {user.role === 'doctor' && (
          <button 
            className="btn"
            onClick={() => setShowCreateForm(!showCreateForm)}
            style={{ 
              marginTop: '20px',
              padding: '14px 28px',
              background: 'rgba(255, 255, 255, 0.2)',
              border: '2px solid rgba(255, 255, 255, 0.3)',
              borderRadius: '16px',
              color: 'white',
              fontWeight: '600',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '10px',
              transition: 'all 0.3s ease',
              backdropFilter: 'blur(10px)',
              fontSize: '15px'
            }}
            onMouseEnter={(e) => {
              e.target.style.background = 'rgba(255, 255, 255, 0.3)';
              e.target.style.transform = 'translateY(-2px)';
            }}
            onMouseLeave={(e) => {
              e.target.style.background = 'rgba(255, 255, 255, 0.2)';
              e.target.style.transform = 'translateY(0)';
            }}
          >
            <Plus size={20} />
            {showCreateForm ? 'Cancelar' : 'Registrar atención'}
          </button>
        )}
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}
      {user.role === 'doctor' && patients.size > 0 && (
        <div className="form-group">
          <label htmlFor="filter-history">Paciente</label>
          <select id="filter-history" value={patientFilter} onChange={event => setPatientFilter(event.target.value)}>
            <option value="">Todos mis pacientes</option>
            {[...patients].map(([patientId,name]) => <option key={patientId} value={patientId}>{name}</option>)}
          </select>
        </div>
      )}

      {showCreateForm && user.role === 'doctor' && (
        <div className="card" style={{ marginBottom: '24px' }}>
          <h3>Registrar atención</h3>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Selecciona una cita</label>
              <select
                name="appointment_id"
                value={formData.appointment_id}
                onChange={handleInputChange}
                required
              >
                <option value="">Elige una cita…</option>
                {appointments.map(apt => (
                  <option key={apt.id} value={apt.id}>
                    {apt.patient_name} - {new Date(apt.appointment_date).toLocaleDateString('es-PE', { timeZone: 'UTC' })} at {apt.appointment_time} ({apt.status})
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>Diagnóstico ficticio</label>
              <textarea
                name="diagnosis"
                value={formData.diagnosis}
                onChange={handleInputChange}
                placeholder="Ingresa un diagnóstico ficticio…"
                rows="3"
                required
              />
            </div>

            <div className="form-group">
              <label>Indicaciones</label>
              <textarea
                name="prescription"
                value={formData.prescription}
                onChange={handleInputChange}
                placeholder="Indicaciones ficticias…"
                rows="3"
              />
            </div>

            <div className="form-group">
              <label>Tratamiento</label>
              <textarea
                name="treatment"
                value={formData.treatment}
                onChange={handleInputChange}
                placeholder="Tratamiento ficticio…"
                rows="3"
              />
            </div>

            <div className="form-group">
              <label>Observaciones</label>
              <textarea
                name="notes"
                value={formData.notes}
                onChange={handleInputChange}
                placeholder="Observaciones ficticias…"
                rows="2"
              />
            </div>

            <div style={{ display: 'flex', gap: '10px' }}>
              <button type="submit" className="btn btn-primary">
                Guardar atención
              </button>
              <button 
                type="button" 
                className="btn btn-secondary"
                onClick={() => setShowCreateForm(false)}
              >
                Cancelar
              </button>
            </div>
          </form>
        </div>
      )}

      {visibleRecords.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '40px' }}>
          <FileText size={48} color="#9ca3af" style={{ margin: '0 auto 16px' }} />
          <p style={{ color: '#6b7280' }}>Sin atenciones registradas</p>
        </div>
      ) : (
        <div className="records-grid">
          {visibleRecords.map((record) => (
            <div key={record.id} className="record-card">
              <div className="record-header">
                <div className="record-date">
                  <Calendar size={18} />
                  <span>{new Date(record.record_date).toLocaleDateString('es-PE', { timeZone: 'UTC' })}</span>
                </div>
              </div>

              <div className="record-body">
                <div className="record-info">
                  <User size={18} />
                  <div>
                    <span className="info-label">
                      {user.role === 'patient' ? 'Médico' : 'Paciente'}:
                    </span>
                    <span className="info-value">
                      {user.role === 'patient' ? record.doctor_name : record.patient_name}
                    </span>
                  </div>
                </div>

                <div className="record-info">
                  <span className="info-label">Área:</span>
                  <span className="info-value">{record.department}</span>
                </div>

                <div className="record-section">
                  <h4>Diagnóstico</h4>
                  <p>{record.diagnosis}</p>
                </div>

                {record.prescription && (
                  <div className="record-section">
                    <h4>Indicaciones</h4>
                    <p>{record.prescription}</p>
                  </div>
                )}

                {record.treatment && (
                  <div className="record-section">
                    <h4>Tratamiento</h4>
                    <p>{record.treatment}</p>
                  </div>
                )}

                {record.notes && (
                  <div className="record-section">
                    <h4>Observaciones</h4>
                    <p>{record.notes}</p>
                  </div>
                )}
              </div>

              <button
                className="btn btn-secondary btn-sm"
                onClick={() => setSelectedRecord(selectedRecord === record.id ? null : record.id)}
              >
                {selectedRecord === record.id ? 'Ver menos' : 'Ver detalles'}
              </button>
              {user.role === 'doctor' && (
                <button className="btn btn-secondary btn-sm" onClick={() => documentAction(record.id, true)}>Guardar copia</button>
              )}
              <button className="btn btn-secondary btn-sm" onClick={() => documentAction(record.id, false)}>Descargar copia</button>

              {selectedRecord === record.id && (
                <div className="record-details">
                  <div className="detail-row">
                    <span className="detail-label">Identificador de atención:</span>
                    <span>{record.id}</span>
                  </div>
                  <div className="detail-row">
                    <span className="detail-label">Registrado:</span>
                    <span>{new Date(record.created_at).toLocaleString()}</span>
                  </div>
                  {record.appointment_id && (
                    <div className="detail-row">
                      <span className="detail-label">Identificador de cita:</span>
                      <span>{record.appointment_id}</span>
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MedicalRecords;
