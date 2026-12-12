import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, FileText, Clock } from 'lucide-react';
import './Dashboard.css';

const PatientDashboard = ({ data }) => {
  const navigate = useNavigate();
  const { stats, upcomingAppointments, recentRecords } = data;

  return (
    <div className="container" style={{ padding: '40px 20px' }}>
      <h1>Panel del paciente</h1>
      <p className="dashboard-subtitle">Consulta tus citas y atenciones</p>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon" style={{ backgroundColor: '#dbeafe' }}>
            <Clock size={24} color="#3b82f6" />
          </div>
          <div className="stat-content">
            <h3>{stats.upcomingAppointmentsCount}</h3>
            <p>Próximas citas</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon" style={{ backgroundColor: '#d1fae5' }}>
            <Calendar size={24} color="#10b981" />
          </div>
          <div className="stat-content">
            <h3>{stats.totalAppointments}</h3>
            <p>Total de citas</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon" style={{ backgroundColor: '#fef3c7' }}>
            <FileText size={24} color="#f59e0b" />
          </div>
          <div className="stat-content">
            <h3>{stats.medicalRecordsCount}</h3>
            <p>Historial de atenciones</p>
          </div>
        </div>
      </div>

      <div className="dashboard-actions">
        <button className="btn btn-primary" onClick={() => navigate('/doctors')}>
          Reservar cita
        </button>
        <button className="btn btn-secondary" onClick={() => navigate('/medical-records')}>
          View Medical Records
        </button>
      </div>

      <div className="dashboard-section">
        <h2>Próximas citas</h2>
        <div className="card">
          {upcomingAppointments.length === 0 ? (
            <p style={{ textAlign: 'center', color: '#6b7280' }}>Sin próximas citas</p>
          ) : (
            <div className="table-responsive">
              <table className="table">
                <thead>
                  <tr>
                    <th>Fecha</th>
                    <th>Hora</th>
                    <th>Médico</th>
                    <th>Área</th>
                    <th>Estado</th>
                  </tr>
                </thead>
                <tbody>
                  {upcomingAppointments.map((appointment) => (
                    <tr key={appointment.id}>
                      <td>{new Date(appointment.appointment_date).toLocaleDateString('es-PE', { timeZone: 'UTC' })}</td>
                      <td>{appointment.appointment_time}</td>
                      <td>{appointment.doctor_name}</td>
                      <td>{appointment.department}</td>
                      <td>
                        <span className={`badge badge-${appointment.status}`}>
                          {appointment.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      <div className="dashboard-section">
        <h2>Atenciones recientes</h2>
        <div className="card">
          {recentRecords.length === 0 ? (
            <p style={{ textAlign: 'center', color: '#6b7280' }}>Aún no hay atenciones</p>
          ) : (
            <div className="table-responsive">
              <table className="table">
                <thead>
                  <tr>
                    <th>Fecha</th>
                    <th>Médico</th>
                    <th>Área</th>
                    <th>Diagnóstico</th>
                  </tr>
                </thead>
                <tbody>
                  {recentRecords.map((record) => (
                    <tr key={record.id}>
                      <td>{new Date(record.record_date).toLocaleDateString('es-PE', { timeZone: 'UTC' })}</td>
                      <td>{record.doctor_name}</td>
                      <td>{record.department}</td>
                      <td>{record.diagnosis.substring(0, 50)}...</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PatientDashboard;
