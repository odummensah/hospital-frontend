import axios from 'axios';

// Use the correct port from your backend (5002)
const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5002/api/v1';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auth Service
export const authService = {
  login: (credentials) => api.post('/auth/login', credentials),
  register: (userData) => api.post('/auth/register', userData),
  getMe: () => api.get('/auth/me'),
  updateProfile: (data) => api.put('/auth/updatedetails', data),
  updatePassword: (data) => api.put('/auth/updatepassword', data),
};

// Patient Service
export const patientService = {
  getAll: (params) => api.get('/patients', { params }),
  getById: (id) => api.get(`/patients/${id}`),
  create: (data) => api.post('/patients', data),
  update: (id, data) => api.put(`/patients/${id}`, data),
  delete: (id) => api.delete(`/patients/${id}`),
  getStats: () => api.get('/patients/stats'),
};

// Doctor Service
export const doctorService = {
  getAll: (params) => api.get('/doctors', { params }),
  getById: (id) => api.get(`/doctors/${id}`),
  create: (data) => api.post('/doctors', data),
  update: (id, data) => api.put(`/doctors/${id}`, data),
  delete: (id) => api.delete(`/doctors/${id}`),
};

// Appointment Service
export const appointmentService = {
  getAll: (params) => api.get('/appointments', { params }),
  getById: (id) => api.get(`/appointments/${id}`),
  create: (data) => api.post('/appointments', data),
  update: (id, data) => api.put(`/appointments/${id}`, data),
  delete: (id) => api.delete(`/appointments/${id}`),
};

// Department Service
export const departmentService = {
  getAll: (params) => api.get('/departments', { params }),
  getById: (id) => api.get(`/departments/${id}`),
  create: (data) => api.post('/departments', data),
  update: (id, data) => api.put(`/departments/${id}`, data),
  delete: (id) => api.delete(`/departments/${id}`),
};

// Prescription Service
export const prescriptionService = {
  getAll: (params) => api.get('/prescriptions', { params }),
  getById: (id) => api.get(`/prescriptions/${id}`),
  create: (data) => api.post('/prescriptions', data),
  update: (id, data) => api.put(`/prescriptions/${id}`, data),
  delete: (id) => api.delete(`/prescriptions/${id}`),
};

// Medicine Service
export const medicineService = {
  getAll: () => api.get('/medicines'),
  getById: (id) => api.get(`/medicines/${id}`),
  create: (data) => api.post('/medicines', data),
  update: (id, data) => api.put(`/medicines/${id}`, data),
  delete: (id) => api.delete(`/medicines/${id}`),
};

// Billing Service (Invoices)
export const billingService = {
  getAll: (params) => api.get('/invoices', { params }),
  getById: (id) => api.get(`/invoices/${id}`),
  create: (data) => api.post('/invoices', data),
  update: (id, data) => api.put(`/invoices/${id}`, data),
  delete: (id) => api.delete(`/invoices/${id}`),
  getInvoiceStats: () => api.get('/invoices/stats'),
};

// Laboratory Service
export const labService = {
  getAll: (params) => api.get('/lab/tests', { params }),
  getById: (id) => api.get(`/lab/tests/${id}`),
  create: (data) => api.post('/lab/tests', data),
  update: (id, data) => api.put(`/lab/tests/${id}`, data),
  delete: (id) => api.delete(`/lab/tests/${id}`),
};

// Pharmacy Service
export const pharmacyService = {
  getAll: (params) => api.get('/pharmacy/stock', { params }),
  getById: (id) => api.get(`/pharmacy/stock/${id}`),
  create: (data) => api.post('/pharmacy/stock', data),
  update: (id, data) => api.put(`/pharmacy/stock/${id}`, data),
  delete: (id) => api.delete(`/pharmacy/stock/${id}`),
};

// Ward Service
export const wardService = {
  getAll: (params) => api.get('/wards', { params }),
  getById: (id) => api.get(`/wards/${id}`),
  create: (data) => api.post('/wards', data),
  update: (id, data) => api.put(`/wards/${id}`, data),
  delete: (id) => api.delete(`/wards/${id}`),
};

// Admission Service
export const admissionService = {
  getAll: (params) => api.get('/admissions', { params }),
  getById: (id) => api.get(`/admissions/${id}`),
  create: (data) => api.post('/admissions', data),
  update: (id, data) => api.put(`/admissions/${id}`, data),
  delete: (id) => api.delete(`/admissions/${id}`),
};

// Bed Service
export const bedService = {
  getAll: (params) => api.get('/beds', { params }),
  getById: (id) => api.get(`/beds/${id}`),
  create: (data) => api.post('/beds', data),
  update: (id, data) => api.put(`/beds/${id}`, data),
  delete: (id) => api.delete(`/beds/${id}`),
};

// Medical Record Service
export const medicalRecordService = {
  getAll: (params) => api.get('/medical-records', { params }),
  getById: (id) => api.get(`/medical-records/${id}`),
  create: (data) => api.post('/medical-records', data),
  update: (id, data) => api.put(`/medical-records/${id}`, data),
  delete: (id) => api.delete(`/medical-records/${id}`),
};

// HR Service - Corrected paths (without /hr prefix)
export const hrService = {
  // Staff
  getStaff: (params) => api.get('/staff', { params }),
  getStaffById: (id) => api.get(`/staff/${id}`),
  getStaffStats: () => api.get('/staff/stats/overview'),
  getStaffByDepartment: (departmentId) => api.get(`/staff/department/${departmentId}`),
  createStaff: (data) => api.post('/staff', data),
  updateStaff: (id, data) => api.put(`/staff/${id}`, data),
  deleteStaff: (id) => api.delete(`/staff/${id}`),
  
  // Attendance
  getAttendance: (params) => api.get('/attendance', { params }),
  getAttendanceById: (id) => api.get(`/attendance/${id}`),
  getAttendanceStats: () => api.get('/attendance/stats/overview'),
  getDailyAttendanceSummary: () => api.get('/attendance/daily-summary'),
  getStaffAttendanceReport: (staffId) => api.get(`/attendance/staff/${staffId}/report`),
  createAttendance: (data) => api.post('/attendance', data),
  updateAttendance: (id, data) => api.put(`/attendance/${id}`, data),
  deleteAttendance: (id) => api.delete(`/attendance/${id}`),
  
  // Leaves
  getLeaves: (params) => api.get('/leaves', { params }),
  getLeaveById: (id) => api.get(`/leaves/${id}`),
  getLeaveStats: () => api.get('/leaves/stats/overview'),
  getLeaveBalance: (staffId) => api.get(`/leaves/staff/${staffId}/balance`),
  getStaffLeaveHistory: (staffId) => api.get(`/leaves/staff/${staffId}/history`),
  createLeave: (data) => api.post('/leaves', data),
  approveLeave: (id) => api.put(`/leaves/${id}/approve`),
  rejectLeave: (id, data) => api.put(`/leaves/${id}/reject`, data),
  cancelLeave: (id) => api.put(`/leaves/${id}/cancel`),
  
  // Salaries
  getSalaries: (params) => api.get('/salaries', { params }),
  getSalaryById: (id) => api.get(`/salaries/${id}`),
  getSalaryStats: () => api.get('/salaries/stats/overview'),
  getCurrentSalary: (staffId) => api.get(`/salaries/staff/${staffId}/current`),
  getStaffSalaryHistory: (staffId) => api.get(`/salaries/staff/${staffId}/history`),
  createSalary: (data) => api.post('/salaries', data),
  updateSalary: (id, data) => api.put(`/salaries/${id}`, data),
  deleteSalary: (id) => api.delete(`/salaries/${id}`),
};

// Emergency Service
export const emergencyService = {
  getAll: (params) => api.get('/emergency/cases', { params }),
  getById: (id) => api.get(`/emergency/cases/${id}`),
  create: (data) => api.post('/emergency/cases', data),
  update: (id, data) => api.put(`/emergency/cases/${id}`, data),
  delete: (id) => api.delete(`/emergency/cases/${id}`),
};

// Payment Service
export const paymentService = {
  getAll: (params) => api.get('/payments', { params }),
  getById: (id) => api.get(`/payments/${id}`),
  create: (data) => api.post('/payments', data),
  update: (id, data) => api.put(`/payments/${id}`, data),
  delete: (id) => api.delete(`/payments/${id}`),
};

// Insurance Service
export const insuranceService = {
  getAll: (params) => api.get('/insurance', { params }),
  getById: (id) => api.get(`/insurance/${id}`),
  create: (data) => api.post('/insurance', data),
  update: (id, data) => api.put(`/insurance/${id}`, data),
  delete: (id) => api.delete(`/insurance/${id}`),
};

export default api;