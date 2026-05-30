import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { AuthProvider, useAuth } from './context/AuthContext';

// Layouts
import MainLayout from './layouts/MainLayout';
import AuthLayout from './layouts/AuthLayout';

// Pages - Auth
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import Profile from './pages/auth/Profile';

// Pages - Dashboard Router (Role-based)
import DashboardRouter from './pages/DashboardRouter';

// Pages - Settings
import Settings from './pages/settings/Settings';

// Pages - Patients
import PatientList from './pages/patients/PatientList';
import PatientForm from './pages/patients/PatientForm';
import PatientDetails from './pages/patients/PatientDetails';

// Pages - Doctors
import DoctorList from './pages/doctors/DoctorList';
import DoctorForm from './pages/doctors/DoctorForm';

// Patient Visit Page
import PatientVisit from './pages/doctors/PatientVisit';

// Pages - Appointments
import AppointmentList from './pages/appointments/AppointmentList';
import AppointmentForm from './pages/appointments/AppointmentForm';

// Pages - Departments
import DepartmentList from './pages/departments/DepartmentList';
import DepartmentForm from './pages/departments/DepartmentForm';

// Pages - Prescriptions
import PrescriptionList from './pages/prescriptions/PrescriptionList';
import PrescriptionForm from './pages/prescriptions/PrescriptionForm';

// Billing and Invoices
import InvoiceList from './pages/billing/InvoiceList';
import InvoiceForm from './pages/billing/InvoiceForm';

// Lab Tests and Results
import LabTestList from './pages/laboratory/LabTestList';
import LabTestForm from './pages/laboratory/LabTestForm';

// Pharmacy 
import PharmacyStockList from './pages/pharmacy/PharmacyStockList';
import PharmacyStockForm from './pages/pharmacy/PharmacyStockForm';

//Ward Management
import WardList from './pages/wards/WardList';
import WardForm from './pages/wards/WardForm';

// Bed Management
import BedList from './pages/beds/BedList';
import BedForm from './pages/beds/BedForm';
import WardBeds from './pages/wards/WardBeds';

// HR Management
import StaffList from './pages/hr/StaffList';
import StaffForm from './pages/hr/StaffForm';
import AttendanceList from './pages/hr/AttendanceList';
import AttendanceForm from './pages/hr/AttendanceForm';
import LeaveList from './pages/hr/LeaveList';
import LeaveForm from './pages/hr/LeaveForm';
import SalaryList from './pages/hr/SalaryList';
import SalaryForm from './pages/hr/SalaryForm';
import SalaryDetails from './pages/hr/SalaryDetails';

// Emergency Management
import EmergencyCaseList from './pages/emergency/EmergencyCaseList';
import EmergencyCaseForm from './pages/emergency/EmergencyCaseForm';
import EmergencyCaseDetails from './pages/emergency/EmergencyCaseDetails';

// Protected Route Component
const ProtectedRoute = ({ children }) => {
  const { isAuthenticated } = useAuth();
  
  if (!isAuthenticated) {
    return <Navigate to="/login" />;
  }
  
  return children;
};

// Role-based route guard - UPDATED with Super Admin support
const RoleBasedRoute = ({ children, allowedRoles }) => {
  const { isAuthenticated, user } = useAuth();
  
  if (!isAuthenticated) {
    return <Navigate to="/login" />;
  }
  
  // Helper function to extract user role from various possible structures
  const getUserRole = () => {
    if (!user) return null;
    
    // If user is a string
    if (typeof user === 'string') return user;
    
    // If user has role property
    if (user.role) {
      // If role is an object with role_name
      if (typeof user.role === 'object') {
        return user.role.role_name || user.role.name || null;
      }
      // If role is a string
      return user.role;
    }
    
    // If user has role_name property
    if (user.role_name) return user.role_name;
    
    return null;
  };
  
  const userRole = getUserRole();
  console.log('RoleBasedRoute - User role detected:', userRole);
  console.log('Allowed roles:', allowedRoles);
  
  // Check if user is Admin or Super Admin when Admin access is required
  const isAdminUser = userRole === 'Admin' || userRole === 'Super Admin';
  
  if (allowedRoles && allowedRoles.includes('Admin') && isAdminUser) {
    console.log('Access granted - user is Admin/Super Admin');
    return children;
  }
  
  if (allowedRoles && !allowedRoles.includes(userRole)) {
    console.log('Access denied - redirecting to dashboard');
    return <Navigate to="/dashboard" />;
  }
  
  console.log('Access granted - rendering protected content');
  return children;
};

function AppRoutes() {
  return (
    <Routes>
      {/* Auth Routes */}
      <Route element={<AuthLayout />}>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
      </Route>

      {/* Main App Routes */}
      <Route element={
        <ProtectedRoute>
          <MainLayout />
        </ProtectedRoute>
      }>
        <Route path="/" element={<Navigate to="/dashboard" />} />
        <Route path="/dashboard" element={<DashboardRouter />} />
        <Route path="/profile" element={<Profile />} />
        
        {/* Settings - Admin or Super Admin Only */}
        <Route 
          path="/settings" 
          element={
            <RoleBasedRoute allowedRoles={['Admin', 'Super Admin']}>
              <Settings />
            </RoleBasedRoute>
          } 
        />
        
        {/* Patient Routes */}
        <Route path="/patients" element={<PatientList />} />
        <Route path="/patients/new" element={<PatientForm />} />
        <Route path="/patients/:id" element={<PatientDetails />} />
        <Route path="/patients/:id/edit" element={<PatientForm />} />

        {/* Doctor Routes - Admin only */}
        <Route 
          path="/doctors" 
          element={
            <RoleBasedRoute allowedRoles={['Admin', 'Super Admin']}>
              <DoctorList />
            </RoleBasedRoute>
          } 
        />
        <Route path="/doctors/new" element={<DoctorForm />} />
        <Route path="/doctors/:id/edit" element={<DoctorForm />} />

        {/* Appointment Routes */}
        <Route path="/appointments" element={<AppointmentList />} />
        <Route path="/appointments/new" element={<AppointmentForm />} />
        <Route path="/appointments/:id/edit" element={<AppointmentForm />} />

        {/* Department Routes - Admin only */}
        <Route 
          path="/departments" 
          element={
            <RoleBasedRoute allowedRoles={['Admin', 'Super Admin']}>
              <DepartmentList />
            </RoleBasedRoute>
          } 
        />
        <Route path="/departments/new" element={<DepartmentForm />} />
        <Route path="/departments/:id/edit" element={<DepartmentForm />} />

        {/* Prescription Routes */}
        <Route path="/prescriptions" element={<PrescriptionList />} />
        <Route path="/prescriptions/new" element={<PrescriptionForm />} />
        <Route path="/prescriptions/:id/edit" element={<PrescriptionForm />} />

        {/* Billing Routes */}
        <Route path="/invoices" element={<InvoiceList />} />
        <Route path="/invoices/new" element={<InvoiceForm />} />
        <Route path="/invoices/:id/edit" element={<InvoiceForm />} /> 

        {/* Laboratory Routes */}
        <Route path="/lab/tests" element={<LabTestList />} />
        <Route path="/lab/tests/new" element={<LabTestForm />} />
        <Route path="/lab/tests/:id/edit" element={<LabTestForm />} />

        {/* Pharmacy Routes */}
        <Route path="/pharmacy/stock" element={<PharmacyStockList />} />
        <Route path="/pharmacy/stock/new" element={<PharmacyStockForm />} />
        <Route path="/pharmacy/stock/:id/edit" element={<PharmacyStockForm />} />

        {/* Ward Management Routes */}
        <Route path="/wards" element={<WardList />} />
        <Route path="/wards/new" element={<WardForm />} />
        <Route path="/wards/:id/edit" element={<WardForm />} />

        {/* Bed Management Routes */}
        <Route path="/beds" element={<BedList />} />
        <Route path="/beds/new" element={<BedForm />} />
        <Route path="/beds/:id/edit" element={<BedForm />} />
        <Route path="/wards/:id/beds" element={<WardBeds />} />

        {/* HR Management Routes - Admin only */}
        <Route 
          path="/staff" 
          element={
            <RoleBasedRoute allowedRoles={['Admin', 'Super Admin']}>
              <StaffList />
            </RoleBasedRoute>
          } 
        />
        <Route path="/staff/new" element={<StaffForm />} />
        <Route path="/staff/:id/edit" element={<StaffForm />} />
        
        <Route 
          path="/attendance" 
          element={
            <RoleBasedRoute allowedRoles={['Admin', 'Super Admin']}>
              <AttendanceList />
            </RoleBasedRoute>
          } 
        />
        <Route path="/attendance/mark" element={<AttendanceForm />} />
        <Route path="/attendance/:id/edit" element={<AttendanceForm />} />
        
        <Route 
          path="/leaves" 
          element={
            <RoleBasedRoute allowedRoles={['Admin', 'Super Admin']}>
              <LeaveList />
            </RoleBasedRoute>
          } 
        />
        <Route path="/leaves/new" element={<LeaveForm />} />
        <Route path="/leaves/:id/edit" element={<LeaveForm />} />
        
        <Route 
          path="/salaries" 
          element={
            <RoleBasedRoute allowedRoles={['Admin', 'Super Admin']}>
              <SalaryList />
            </RoleBasedRoute>
          } 
        />
        <Route path="/salaries/new" element={<SalaryForm />} />
        <Route path="/salaries/:id/edit" element={<SalaryForm />} />
        <Route path="/salaries/:id" element={<SalaryDetails />} />

        {/* Emergency Routes */}
        <Route path="/emergency/cases" element={<EmergencyCaseList />} />
        <Route path="/emergency/cases/new" element={<EmergencyCaseForm />} />
        <Route path="/emergency/cases/:id/edit" element={<EmergencyCaseForm />} />
        <Route path="/emergency/cases/:id" element={<EmergencyCaseDetails />} />

        {/* Patient Visit Route - Doctor and Admin only */}
        <Route 
          path="/patient-visit/:patientId" 
          element={
            <RoleBasedRoute allowedRoles={['Admin', 'Doctor']}>
              <PatientVisit />
            </RoleBasedRoute>
          } 
        />
        
        {/* Catch all - redirect to dashboard */}
        <Route path="*" element={<Navigate to="/dashboard" />} />
      </Route>
    </Routes>
  );
}

function App() {
  return (
    <AuthProvider>
      <ToastContainer position="top-right" autoClose={5000} />
      <AppRoutes />
    </AuthProvider>
  );
}

export default App;