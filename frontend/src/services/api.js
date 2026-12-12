import axios from 'axios';

const API_URL = '/api';

// Create axios instance
const apiClient = axios.create({
  baseURL: API_URL
});

// Add request interceptor to include token
apiClient.interceptors.request.use(
  (config) => {
    const token = sessionStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Appointments API
export const appointmentAPI = {
  getAll: () => apiClient.get('/appointments'),
  getOne: (id) => apiClient.get(`/appointments/${id}`),
  create: (data) => apiClient.post('/appointments', data),
  update: (id, data) => apiClient.put(`/appointments/${id}`, data)
};

// Doctors API
export const doctorAPI = {
  create: (data) => apiClient.post('/doctors', data),
  specialties: () => apiClient.get('/doctors/specialties'),
  createSpecialty: (data) => apiClient.post('/doctors/specialties', data),
  getAll: (params) => apiClient.get('/doctors', { params }),
  getOne: (id) => apiClient.get(`/doctors/${id}`),
  update: (id, data) => apiClient.put(`/doctors/${id}`, data),
  getDepartments: () => apiClient.get('/doctors/departments/list')
};
// Medical Records API
export const medicalRecordAPI = {
  getAll: (params) => apiClient.get('/medical-records', { params }),
  getOne: (id) => apiClient.get(`/medical-records/${id}`),
  create: (data) => apiClient.post('/medical-records', data),
  update: (id, data) => apiClient.put(`/medical-records/${id}`, data),
  saveDocument: (id) => apiClient.put(`/medical-records/${id}/document`, {}),
  getDocument: (id) => apiClient.get(`/medical-records/${id}/document`, { responseType: 'blob' })
};

export const patientAPI = {
  list: (q) => apiClient.get('/patients', { params: { q } }),
  create: (data) => apiClient.post('/patients', data),
  update: (id,data) => apiClient.put(`/patients/${id}`, data)
};

export const authAPI = {
  me: () => apiClient.get('/auth/me'),
  login: (body) => apiClient.post('/auth/login', body),
  register: (body) => apiClient.post('/auth/register', body)
};

// Dashboard API
export const dashboardAPI = {
  getAdminDashboard: () => apiClient.get('/dashboard/admin'),
  getDoctorDashboard: () => apiClient.get('/dashboard/doctor'),
  getPatientDashboard: () => apiClient.get('/dashboard/patient')
};
