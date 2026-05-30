import React, { useState } from 'react';
import {
  Box,
  Paper,
  Typography,
  TextField,
  Button,
  Alert,
  InputAdornment,
  IconButton,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  Stepper,
  Step,
  StepLabel,
} from '@mui/material';
import {
  Person as PersonIcon,
  Email as EmailIcon,
  Lock as LockIcon,
  Visibility,
  VisibilityOff,
  MedicalServices as DoctorIcon,
  LocalHospital as NurseIcon,
  Science as LabIcon,
  LocalPharmacy as PharmacyIcon,
  Receipt as ReceptionIcon,
  AdminPanelSettings as AdminIcon,
} from '@mui/icons-material';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const Register = () => {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [activeStep, setActiveStep] = useState(0);
  
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'Doctor',
    employeeId: '',
    department: '',
    phone: '',
  });

  // Role options with details
  const roles = [
    { 
      value: 'Admin', 
      label: 'Administrator', 
      icon: <AdminIcon />, 
      description: 'Full system access',
      color: '#d32f2f',
      requiresEmployeeId: false,
    },
    { 
      value: 'Doctor', 
      label: 'Medical Doctor', 
      icon: <DoctorIcon />, 
      description: 'Manage patients, prescriptions, appointments',
      color: '#1976d2',
      requiresEmployeeId: true,
    },
    { 
      value: 'Nurse', 
      label: 'Registered Nurse', 
      icon: <NurseIcon />, 
      description: 'Ward management, vital signs, patient care',
      color: '#2e7d32',
      requiresEmployeeId: true,
    },
    { 
      value: 'Lab Tech', 
      label: 'Laboratory Technician', 
      icon: <LabIcon />, 
      description: 'Process lab tests and results',
      color: '#9c27b0',
      requiresEmployeeId: true,
    },
    { 
      value: 'Pharmacist', 
      label: 'Pharmacist', 
      icon: <PharmacyIcon />, 
      description: 'Manage inventory and dispense medication',
      color: '#ed6c02',
      requiresEmployeeId: true,
    },
    { 
      value: 'Receptionist', 
      label: 'Receptionist', 
      icon: <ReceptionIcon />, 
      description: 'Patient registration and appointments',
      color: '#00acc1',
      requiresEmployeeId: true,
    },
  ];

  const selectedRole = roles.find(r => r.value === formData.role);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
    setError('');
  };

  const handleNext = () => {
    if (activeStep === 0) {
      // Validate basic info
      if (!formData.username || !formData.email || !formData.password) {
        setError('Please fill in all required fields');
        return;
      }
      if (formData.password !== formData.confirmPassword) {
        setError('Passwords do not match');
        return;
      }
      if (formData.password.length < 6) {
        setError('Password must be at least 6 characters');
        return;
      }
    }
    setActiveStep((prev) => prev + 1);
    setError('');
  };

  const handleBack = () => {
    setActiveStep((prev) => prev - 1);
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    // Validate role-specific fields
    if (selectedRole?.requiresEmployeeId && !formData.employeeId) {
      setError('Employee ID is required for this role');
      setLoading(false);
      return;
    }

    try {
      const result = await register({
        username: formData.username,
        email: formData.email,
        password: formData.password,
        role: formData.role,
        employeeId: formData.employeeId,
        department: formData.department,
        phone: formData.phone,
      });
      
      if (result.success) {
        // Redirect based on role
        setTimeout(() => {
          navigate('/dashboard');
        }, 1500);
      } else {
        setError(result.message || 'Registration failed');
      }
    } catch (err) {
      setError('Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        p: 2,
      }}
    >
      <Paper
        elevation={24}
        sx={{
          maxWidth: 550,
          width: '100%',
          p: 4,
          borderRadius: 4,
          background: 'white',
        }}
      >
        {/* Header */}
        <Box sx={{ textAlign: 'center', mb: 4 }}>
          <Typography variant="h4" sx={{ fontWeight: 700, color: '#1976d2', mb: 1 }}>
            Create Account
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Join the Hospital Management System
          </Typography>
        </Box>

        {/* Stepper */}
        <Stepper activeStep={activeStep} sx={{ mb: 4 }}>
          <Step>
            <StepLabel>Basic Info</StepLabel>
          </Step>
          <Step>
            <StepLabel>Role Details</StepLabel>
          </Step>
          <Step>
            <StepLabel>Complete</StepLabel>
          </Step>
        </Stepper>

        {error && (
          <Alert severity="error" sx={{ mb: 3 }}>
            {error}
          </Alert>
        )}

        <form onSubmit={handleSubmit}>
          {/* Step 1: Basic Information */}
          {activeStep === 0 && (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
              <TextField
                fullWidth
                name="username"
                label="Full Name"
                value={formData.username}
                onChange={handleChange}
                required
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <PersonIcon color="primary" />
                    </InputAdornment>
                  ),
                }}
              />

              <TextField
                fullWidth
                name="email"
                label="Email Address"
                type="email"
                value={formData.email}
                onChange={handleChange}
                required
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <EmailIcon color="primary" />
                    </InputAdornment>
                  ),
                }}
              />

              <TextField
                fullWidth
                name="password"
                label="Password"
                type={showPassword ? 'text' : 'password'}
                value={formData.password}
                onChange={handleChange}
                required
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <LockIcon color="primary" />
                    </InputAdornment>
                  ),
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton onClick={() => setShowPassword(!showPassword)}>
                        {showPassword ? <VisibilityOff /> : <Visibility />}
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
              />

              <TextField
                fullWidth
                name="confirmPassword"
                label="Confirm Password"
                type="password"
                value={formData.confirmPassword}
                onChange={handleChange}
                required
              />
            </Box>
          )}

          {/* Step 2: Role Details */}
          {activeStep === 1 && (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
              <FormControl fullWidth required>
                <InputLabel>Select Role</InputLabel>
                <Select
                  name="role"
                  value={formData.role}
                  onChange={handleChange}
                  label="Select Role"
                >
                  {roles.map((role) => (
                    <MenuItem key={role.value} value={role.value}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                        <Box sx={{ color: role.color }}>{role.icon}</Box>
                        <Box>
                          <Typography variant="body1">{role.label}</Typography>
                          <Typography variant="caption" color="text.secondary">
                            {role.description}
                          </Typography>
                        </Box>
                      </Box>
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              {/* Role-specific fields */}
              {selectedRole && (
                <Box sx={{ p: 2, bgcolor: '#f5f5f5', borderRadius: 2 }}>
                  <Typography variant="subtitle2" sx={{ mb: 2, fontWeight: 600 }}>
                    {selectedRole.label} Information
                  </Typography>
                  
                  {selectedRole.requiresEmployeeId && (
                    <TextField
                      fullWidth
                      name="employeeId"
                      label="Employee ID / License Number"
                      value={formData.employeeId}
                      onChange={handleChange}
                      required
                      sx={{ mb: 2 }}
                      helperText="Your hospital employee ID or professional license number"
                    />
                  )}

                  <TextField
                    fullWidth
                    name="department"
                    label="Department"
                    value={formData.department}
                    onChange={handleChange}
                    sx={{ mb: 2 }}
                    placeholder="e.g., Cardiology, Emergency, Pediatrics"
                  />

                  <TextField
                    fullWidth
                    name="phone"
                    label="Phone Number"
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="+1 234 567 8900"
                  />
                </Box>
              )}

              <Alert severity="info" sx={{ mt: 2 }}>
                <Typography variant="body2">
                  Your account will be reviewed by an administrator. You'll receive access
                  confirmation via email.
                </Typography>
              </Alert>
            </Box>
          )}

          {/* Step 3: Review & Complete */}
          {activeStep === 2 && (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
              <Paper sx={{ p: 3, bgcolor: '#f8f9fa' }}>
                <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>
                  Review Your Information
                </Typography>
                
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                  <Box>
                    <Typography variant="caption" color="text.secondary">Full Name</Typography>
                    <Typography variant="body2" sx={{ fontWeight: 500 }}>{formData.username}</Typography>
                  </Box>
                  
                  <Box>
                    <Typography variant="caption" color="text.secondary">Email</Typography>
                    <Typography variant="body2" sx={{ fontWeight: 500 }}>{formData.email}</Typography>
                  </Box>
                  
                  <Box>
                    <Typography variant="caption" color="text.secondary">Role</Typography>
                    <Chip
                      icon={selectedRole?.icon}
                      label={selectedRole?.label}
                      size="small"
                      sx={{ mt: 0.5 }}
                    />
                  </Box>
                  
                  {formData.employeeId && (
                    <Box>
                      <Typography variant="caption" color="text.secondary">Employee ID</Typography>
                      <Typography variant="body2" sx={{ fontWeight: 500 }}>{formData.employeeId}</Typography>
                    </Box>
                  )}
                  
                  {formData.department && (
                    <Box>
                      <Typography variant="caption" color="text.secondary">Department</Typography>
                      <Typography variant="body2" sx={{ fontWeight: 500 }}>{formData.department}</Typography>
                    </Box>
                  )}
                  
                  {formData.phone && (
                    <Box>
                      <Typography variant="caption" color="text.secondary">Phone</Typography>
                      <Typography variant="body2" sx={{ fontWeight: 500 }}>{formData.phone}</Typography>
                    </Box>
                  )}
                </Box>
              </Paper>

              <Alert severity="success">
                Click "Create Account" to complete your registration. You'll be redirected to
                your dashboard based on your role.
              </Alert>
            </Box>
          )}

          {/* Navigation Buttons */}
          <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 4 }}>
            {activeStep > 0 && (
              <Button onClick={handleBack} disabled={loading}>
                Back
              </Button>
            )}
            
            {activeStep < 2 ? (
              <Button
                variant="contained"
                onClick={handleNext}
                sx={{ ml: 'auto' }}
              >
                Next
              </Button>
            ) : (
              <Button
                type="submit"
                variant="contained"
                disabled={loading}
                sx={{ ml: 'auto', minWidth: 150 }}
              >
                {loading ? 'Creating...' : 'Create Account'}
              </Button>
            )}
          </Box>

          {/* Login Link */}
          <Box sx={{ textAlign: 'center', mt: 3 }}>
            <Typography variant="body2">
              Already have an account?{' '}
              <Button
                variant="text"
                onClick={() => navigate('/login')}
                sx={{ textTransform: 'none' }}
              >
                Sign In
              </Button>
            </Typography>
          </Box>
        </form>
      </Paper>
    </Box>
  );
};

export default Register;