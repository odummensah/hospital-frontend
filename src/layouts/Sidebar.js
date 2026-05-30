import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Tooltip,
  Divider,
  Box,
  Typography,
  Avatar,
} from '@mui/material';
import {
  Dashboard as DashboardIcon,
  People as PatientsIcon,
  MedicalServices as DoctorsIcon,
  Event as AppointmentsIcon,
  Business as DepartmentsIcon,
  Receipt as PrescriptionsIcon,
  ReceiptLong as BillingIcon,
  Science as LabIcon,
  LocalPharmacy as PharmacyIcon,
  Bed as WardIcon,
  Bed as BedIcon,
  AssignmentInd as HrIcon,
  EventNote as AttendanceIcon,
  BeachAccess as LeaveIcon,
  AttachMoney as SalaryIcon,
  Emergency as EmergencyIcon,
  Settings as SettingsIcon,
  Person as ProfileIcon,
} from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';

const Sidebar = ({ open }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  
  // Helper function to safely get user display name
  const getUserDisplayName = () => {
    if (!user) return 'User';
    if (typeof user === 'string') return user;
    if (user.username) return user.username;
    if (user.name) return user.name;
    if (user.first_name && user.last_name) return `${user.first_name} ${user.last_name}`;
    if (user.email) return user.email.split('@')[0];
    return 'User';
  };
  
  // Helper function to safely get user role
  const getUserRole = () => {
    if (!user) return 'Admin';
    if (typeof user === 'object') {
      if (user.role) {
        if (typeof user.role === 'object') {
          return user.role.role_name || user.role.name || 'Admin';
        }
        return user.role;
      }
      if (user.role_name) return user.role_name;
    }
    return 'Admin';
  };
  
  const userRole = getUserRole();
  
  // Role-specific menu definitions
  const getMenuItems = () => {
    // Admin Menu - Full access
    const adminMenus = [
      { path: '/dashboard', label: 'Dashboard', icon: <DashboardIcon /> },
      { path: '/profile', label: 'My Profile', icon: <ProfileIcon /> },
      { divider: true },
      { path: '/patients', label: 'Patients', icon: <PatientsIcon /> },
      { path: '/doctors', label: 'Doctors', icon: <DoctorsIcon /> },
      { path: '/appointments', label: 'Appointments', icon: <AppointmentsIcon /> },
      { path: '/departments', label: 'Departments', icon: <DepartmentsIcon /> },
      { divider: true },
      { path: '/prescriptions', label: 'Prescriptions', icon: <PrescriptionsIcon /> },
      { path: '/invoices', label: 'Billing', icon: <BillingIcon /> },
      { divider: true },
      { path: '/lab/tests', label: 'Laboratory', icon: <LabIcon /> },
      { path: '/pharmacy/stock', label: 'Pharmacy', icon: <PharmacyIcon /> },
      { path: '/wards', label: 'Ward & Beds', icon: <WardIcon /> },
      { divider: true },
      { path: '/staff', label: 'Staff Management', icon: <HrIcon /> },
      { path: '/attendance', label: 'Attendance', icon: <AttendanceIcon /> },
      { path: '/leaves', label: 'Leaves', icon: <LeaveIcon /> },
      { path: '/salaries', label: 'Salaries', icon: <SalaryIcon /> },
      { divider: true },
      { path: '/emergency/cases', label: 'Emergency', icon: <EmergencyIcon /> },
      { divider: true },
      { path: '/settings', label: 'Settings', icon: <SettingsIcon /> },
    ];

    // Doctor Menu
    const doctorMenus = [
      { path: '/dashboard', label: 'Dashboard', icon: <DashboardIcon /> },
      { path: '/profile', label: 'My Profile', icon: <ProfileIcon /> },
      { divider: true },
      { path: '/patients', label: 'My Patients', icon: <PatientsIcon /> },
      { path: '/appointments', label: 'Appointments', icon: <AppointmentsIcon /> },
      { path: '/prescriptions', label: 'Prescriptions', icon: <PrescriptionsIcon /> },
      { divider: true },
      { path: '/lab/tests', label: 'Lab Requests', icon: <LabIcon /> },
      { path: '/emergency/cases', label: 'Emergency', icon: <EmergencyIcon /> },
    ];

    // Nurse Menu
    const nurseMenus = [
      { path: '/dashboard', label: 'Dashboard', icon: <DashboardIcon /> },
      { path: '/profile', label: 'My Profile', icon: <ProfileIcon /> },
      { divider: true },
      { path: '/patients', label: 'Patients', icon: <PatientsIcon /> },
      { path: '/wards', label: 'Ward Management', icon: <WardIcon /> },
      { path: '/beds', label: 'Bed Allocation', icon: <BedIcon /> },
    ];

    // Lab Tech Menu
    const labTechMenus = [
      { path: '/dashboard', label: 'Dashboard', icon: <DashboardIcon /> },
      { path: '/profile', label: 'My Profile', icon: <ProfileIcon /> },
      { divider: true },
      { path: '/lab/tests', label: 'Lab Tests', icon: <LabIcon /> },
      { path: '/patients', label: 'Patients', icon: <PatientsIcon /> },
    ];

    // Pharmacist Menu
    const pharmacistMenus = [
      { path: '/dashboard', label: 'Dashboard', icon: <DashboardIcon /> },
      { path: '/profile', label: 'My Profile', icon: <ProfileIcon /> },
      { divider: true },
      { path: '/pharmacy/stock', label: 'Inventory', icon: <PharmacyIcon /> },
      { path: '/prescriptions', label: 'Prescriptions', icon: <PrescriptionsIcon /> },
    ];

    // Receptionist Menu
    const receptionistMenus = [
      { path: '/dashboard', label: 'Dashboard', icon: <DashboardIcon /> },
      { path: '/profile', label: 'My Profile', icon: <ProfileIcon /> },
      { divider: true },
      { path: '/patients', label: 'Patients', icon: <PatientsIcon /> },
      { path: '/appointments', label: 'Appointments', icon: <AppointmentsIcon /> },
      { path: '/invoices', label: 'Billing', icon: <BillingIcon /> },
    ];

    // Return menu based on role
    switch (userRole) {
      case 'Doctor':
        return doctorMenus;
      case 'Nurse':
        return nurseMenus;
      case 'Lab Technician':
      case 'Lab Tech':
        return labTechMenus;
      case 'Pharmacist':
        return pharmacistMenus;
      case 'Receptionist':
        return receptionistMenus;
      default:
        return adminMenus;
    }
  };
  
  const menuItems = getMenuItems();
  
  const handleNavigation = (path, label) => {
    console.log(`Navigating to: ${path} (${label})`);
    navigate(path);
  };
  
  const isActive = (path) => {
    if (path === '/dashboard') return location.pathname === '/dashboard';
    if (path === '/profile') return location.pathname === '/profile';
    if (path === '/lab/tests') return location.pathname.startsWith('/lab');
    if (path === '/pharmacy/stock') return location.pathname.startsWith('/pharmacy');
    if (path === '/emergency/cases') return location.pathname.startsWith('/emergency');
    return location.pathname === path || location.pathname.startsWith(path + '/');
  };
  
  return (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      {/* Hospital Logo/Header */}
      {open ? (
        <Box sx={{ p: 2, textAlign: 'center', borderBottom: 1, borderColor: '#e0e0e0' }}>
          <Typography variant="h6" sx={{ fontWeight: 700, color: '#1976d2' }}>
            City Hospital
          </Typography>
          <Typography variant="caption" color="text.secondary">
            HMS v1.0
          </Typography>
        </Box>
      ) : (
        <Box sx={{ p: 2, textAlign: 'center' }}>
          <Typography variant="h6" sx={{ fontWeight: 700, color: '#1976d2' }}>
            CH
          </Typography>
        </Box>
      )}
      
      {/* Menu Items */}
      <List sx={{ flex: 1, pt: 0 }}>
        {menuItems.map((item, idx) => {
          if (item.divider) {
            return <Divider key={`div-${idx}`} sx={{ my: 1 }} />;
          }
          
          const active = isActive(item.path);
          
          return (
            <ListItem key={item.path} disablePadding>
              <Tooltip title={!open ? item.label : ''} placement="right">
                <ListItemButton
                  onClick={() => handleNavigation(item.path, item.label)}
                  sx={{
                    justifyContent: open ? 'initial' : 'center',
                    px: 2.5,
                    bgcolor: active ? 'rgba(25, 118, 210, 0.08)' : 'transparent',
                    '&:hover': {
                      bgcolor: 'rgba(25, 118, 210, 0.04)',
                    },
                  }}
                >
                  <ListItemIcon sx={{ mr: open ? 3 : 'auto', color: active ? '#1976d2' : '#666' }}>
                    {item.icon}
                  </ListItemIcon>
                  {open && <ListItemText primary={item.label} sx={{ color: active ? '#1976d2' : '#333' }} />}
                </ListItemButton>
              </Tooltip>
            </ListItem>
          );
        })}
      </List>
      
      {/* User Info Footer */}
      {open ? (
        <Box sx={{ p: 2, borderTop: 1, borderColor: '#e0e0e0', bgcolor: '#f8f9fa' }}>
          <Typography variant="body2" sx={{ fontWeight: 600 }}>
            {getUserDisplayName()}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            Role: {userRole}
          </Typography>
        </Box>
      ) : (
        <Box sx={{ p: 1, borderTop: 1, borderColor: '#e0e0e0', textAlign: 'center' }}>
          <Tooltip title={getUserDisplayName()} placement="right">
            <Avatar sx={{ width: 32, height: 32, mx: 'auto', bgcolor: '#1976d2' }}>
              {getUserDisplayName().charAt(0).toUpperCase()}
            </Avatar>
          </Tooltip>
        </Box>
      )}
    </Box>
  );
};

export default Sidebar;