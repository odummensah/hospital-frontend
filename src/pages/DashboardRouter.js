import React from 'react';
import { Box, Typography } from '@mui/material';
import { useAuth } from '../context/AuthContext';

// Import all role-specific dashboards
import AdminDashboard from './dashboards/AdminDashboard';
import DoctorDashboard from './dashboards/DoctorDashboard';
import NurseDashboard from './dashboards/NurseDashboard';
import LabDashboard from './dashboards/LabDashboard';
import PharmacyDashboard from './dashboards/PharmacyDashboard';
import ReceptionDashboard from './dashboards/ReceptionDashboard';

// Loading component while checking role
const LoadingDashboard = () => (
  <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
    <Typography>Loading dashboard...</Typography>
  </Box>
);

const DashboardRouter = () => {
  const { user, loading } = useAuth();
  
  // Helper function to get user role
  const getUserRole = () => {
    if (!user) return 'Admin';
    if (typeof user === 'string') return user;
    if (user.role) {
      if (typeof user.role === 'object') {
        return user.role.role_name || user.role.name || 'Admin';
      }
      return user.role;
    }
    if (user.role_name) return user.role_name;
    return 'Admin';
  };
  
  // Show loading while auth is being checked
  if (loading) {
    return <LoadingDashboard />;
  }
  
  // Get user role
  const userRole = getUserRole();
  console.log('DashboardRouter - User role detected:', userRole);
  
  // Map roles to dashboard components (including Super Admin)
 const getDashboard = () => {
  switch (userRole) {
    case 'Doctor':
      return <DoctorDashboard />;
    case 'Nurse':
      return <NurseDashboard />;
    case 'Lab Technician':  // Add this exact name
    case 'Lab Tech':
      return <LabDashboard />;
    case 'Pharmacist':
      return <PharmacyDashboard />;
    case 'Receptionist':
      return <ReceptionDashboard />;
    case 'Admin':
    case 'Super Admin':
      return <AdminDashboard />;
    default:
      return <AdminDashboard />;
  };
}
  return getDashboard();
};

export default DashboardRouter;