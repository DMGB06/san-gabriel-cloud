import React from 'react';
import { Calendar, Users, Clock } from 'lucide-react';
import './Dashboard.css';

const DoctorDashboard = ({ data }) => {
  const { stats, todayAppointments, upcomingAppointments } = data;

  return (
    <div className="container" style={{ padding: '40px 20px' }}>
      <h1>Panel médico</h1>
      <p className="dashboard-subtitle">Consulta tus citas y pacientes</p>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon" style={{ backgroundColor: '#dbeafe' }}>
            <Clock size={24} color="#3b82f6" />
          </div>
          <div className="stat-content">
            <h3>{stats.todayAppointmentsCount}</h3>
            <p>Citas de hoy</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon" style={{ backgroundColor: '#d1fae5' }}>
            <Users size={24} color="#10b981" />
          </div>
          <div className="stat-content">
            <h3>{stats.totalPatients}</h3>
            <p>Total de pacientes</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon" style={{ backgroundColor: '#fef3c7' }}>
            <Calendar size={24} color="#f59e0b" />
          </div>
          <div className="stat-content">
            <h3>{stats.totalAppointments}</h3>
            <p>Total de citas</p>
          </div>
        </div>
      </div>

      <div className="dashboard-section">
        <h2>Citas de hoy</h2>
        <div className="card">
          {todayAppointments.length === 0 ? (
            <p style={{ textAlign: 'center', color: '#6b7280' }}>Sin citas para hoy</p>
          ) : (
            <div className="table-responsive">
              <table className="table">
                <thead>
                  <tr>
                    <th>Hora</th>
                    <th>Paciente</th>
                    <th>Edad</th>
                    <th>Sexo</th>
                    <th>Teléfono</th>
                    <th>Estado</th>
                  </tr>
                </thead>
                <tbody>
                  {todayAppointments.map((appointment) => (
                    <tr key={appointment.id}>
                      <td>{appointment.appointment_time}</td>
                      <td>{appointment.patient_name}</td>
                      <td>{appointment.age || 'N/A'}</td>
                      <td>{appointment.gender || 'N/A'}</td>
                      <td>{appointment.contact || 'N/A'}</td>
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
                    <th>Paciente</th>
                    <th>Teléfono</th>
                    <th>Estado</th>
                  </tr>
                </thead>
                <tbody>
                  {upcomingAppointments.map((appointment) => (
                    <tr key={appointment.id}>
                      <td>{new Date(appointment.appointment_date).toLocaleDateString('es-PE', { timeZone: 'UTC' })}</td>
                      <td>{appointment.appointment_time}</td>
                      <td>{appointment.patient_name}</td>
                      <td>{appointment.contact || 'N/A'}</td>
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
    </div>
  );
};

export default DoctorDashboard;
