import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Grid,
  Typography,
  Card,
  CardContent,
  Avatar,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  MenuItem,
  FormControl,
  InputLabel,
  Select,
  Alert,
  Snackbar,
} from '@mui/material';
import {
  Today as TodayIcon,
  People as PatientsIcon,
  Receipt as PrescriptionIcon,
  Science as LabIcon,
  CheckCircle as CheckCircleIcon,
  Pending as PendingIcon,
  Schedule as ScheduleIcon,
  Visibility as ViewIcon,
  Add as AddIcon,
  Close as CloseIcon,
} from '@mui/icons-material';
import { useAuth } from '../../context/AuthContext';
import { toast } from 'react-toastify';

const DoctorDashboard = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [tabValue, setTabValue] = useState(0);
  const [openLabDialog, setOpenLabDialog] = useState(false);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const [labRequest, setLabRequest] = useState({
    patientId: '',
    patientName: '',
    testType: '',
    priority: 'normal',
    notes: '',
  });

  // Sample patients list (in real app, fetch from API)
  const patients = [
    { id: 1, name: 'John Doe' },
    { id: 2, name: 'Jane Smith' },
    { id: 3, name: 'Mike Johnson' },
    { id: 4, name: 'Sarah Williams' },
    { id: 5, name: 'Robert Brown' },
  ];

  const testTypes = [
    'Complete Blood Count (CBC)',
    'Blood Glucose Test',
    'Lipid Profile',
    'Liver Function Test',
    'Kidney Function Test',
    'Urinalysis',
    'X-Ray Chest',
    'X-Ray Limb',
    'CT Scan',
    'MRI',
    'COVID-19 PCR',
    'Thyroid Profile',
  ];

  const [stats, setStats] = useState({
    todayAppointments: 8,
    pendingPrescriptions: 3,
    totalPatients: 124,
    labResults: 5,
  });

  const [todayAppointments, setTodayAppointments] = useState([
    { id: 1, patient: 'John Doe', time: '09:00 AM', type: 'Checkup', status: 'scheduled', avatar: 'JD' },
    { id: 2, patient: 'Jane Smith', time: '10:30 AM', type: 'Follow-up', status: 'confirmed', avatar: 'JS' },
    { id: 3, patient: 'Mike Johnson', time: '11:00 AM', type: 'Emergency', status: 'waiting', avatar: 'MJ' },
    { id: 4, patient: 'Sarah Williams', time: '02:00 PM', type: 'Consultation', status: 'scheduled', avatar: 'SW' },
    { id: 5, patient: 'Robert Brown', time: '03:30 PM', type: 'Test Results', status: 'confirmed', avatar: 'RB' },
  ]);

  const getUserDisplayName = () => {
    if (!user) return 'Doctor';
    if (typeof user === 'string') return user;
    if (user.username) return user.username;
    if (user.name) return user.name;
    if (user.first_name && user.last_name) return `${user.first_name} ${user.last_name}`;
    return 'Doctor';
  };

  // Handle Lab Request Dialog
  const handleOpenLabDialog = () => {
    setOpenLabDialog(true);
  };

  const handleCloseLabDialog = () => {
    setOpenLabDialog(false);
    setLabRequest({
      patientId: '',
      patientName: '',
      testType: '',
      priority: 'normal',
      notes: '',
    });
  };

  const handleLabRequestChange = (e) => {
    setLabRequest({
      ...labRequest,
      [e.target.name]: e.target.value,
    });
  };

  const handlePatientSelect = (e) => {
    const patientId = e.target.value;
    const selectedPatient = patients.find(p => p.id === parseInt(patientId));
    setLabRequest({
      ...labRequest,
      patientId: patientId,
      patientName: selectedPatient ? selectedPatient.name : '',
    });
  };

  const handleSubmitLabRequest = () => {
    if (!labRequest.patientId) {
      toast.error('Please select a patient');
      return;
    }
    if (!labRequest.testType) {
      toast.error('Please select a test type');
      return;
    }

    toast.success(`✅ Lab request sent successfully to lab for ${labRequest.patientName}!`);
    
    setSnackbar({
      open: true,
      message: `Lab request for "${labRequest.testType}" sent to lab for ${labRequest.patientName}`,
      severity: 'success'
    });

    handleCloseLabDialog();
  };

  const handleCloseSnackbar = () => {
    setSnackbar({ ...snackbar, open: false });
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'confirmed': return '#4caf50';
      case 'waiting': return '#ff9800';
      case 'scheduled': return '#2196f3';
      default: return '#9e9e9e';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'confirmed': return <CheckCircleIcon sx={{ fontSize: 16 }} />;
      case 'waiting': return <PendingIcon sx={{ fontSize: 16 }} />;
      default: return <ScheduleIcon sx={{ fontSize: 16 }} />;
    }
  };

  return (
    <Box sx={{ p: 3 }}>
      {/* Welcome Section */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" gutterBottom sx={{ fontWeight: 600 }}>
          Welcome back, Dr. {getUserDisplayName()}! 👨‍⚕️
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Here's your clinical overview for today
        </Typography>
      </Box>

      {/* Statistics Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ height: '100%', bgcolor: '#e3f2fd' }}>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Box>
                  <Typography color="#1976d2" variant="body2" gutterBottom>
                    Today's Appointments
                  </Typography>
                  <Typography variant="h3" sx={{ fontWeight: 700, color: '#1976d2' }}>
                    {stats.todayAppointments}
                  </Typography>
                </Box>
                <Avatar sx={{ bgcolor: '#1976d220', color: '#1976d2', width: 56, height: 56 }}>
                  <TodayIcon sx={{ fontSize: 32 }} />
                </Avatar>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ height: '100%', bgcolor: '#fff3e0' }}>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Box>
                  <Typography color="#ed6c02" variant="body2" gutterBottom>
                    Pending Prescriptions
                  </Typography>
                  <Typography variant="h3" sx={{ fontWeight: 700, color: '#ed6c02' }}>
                    {stats.pendingPrescriptions}
                  </Typography>
                </Box>
                <Avatar sx={{ bgcolor: '#ed6c0220', color: '#ed6c02', width: 56, height: 56 }}>
                  <PrescriptionIcon sx={{ fontSize: 32 }} />
                </Avatar>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ height: '100%', bgcolor: '#e8f5e9' }}>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Box>
                  <Typography color="#2e7d32" variant="body2" gutterBottom>
                    Total Patients
                  </Typography>
                  <Typography variant="h3" sx={{ fontWeight: 700, color: '#2e7d32' }}>
                    {stats.totalPatients}
                  </Typography>
                </Box>
                <Avatar sx={{ bgcolor: '#2e7d3220', color: '#2e7d32', width: 56, height: 56 }}>
                  <PatientsIcon sx={{ fontSize: 32 }} />
                </Avatar>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ height: '100%', bgcolor: '#fce4ec' }}>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Box>
                  <Typography color="#c62828" variant="body2" gutterBottom>
                    Lab Results Ready
                  </Typography>
                  <Typography variant="h3" sx={{ fontWeight: 700, color: '#c62828' }}>
                    {stats.labResults}
                  </Typography>
                </Box>
                <Avatar sx={{ bgcolor: '#c6282820', color: '#c62828', width: 56, height: 56 }}>
                  <LabIcon sx={{ fontSize: 32 }} />
                </Avatar>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Today's Appointments Table */}
      <Card sx={{ mb: 4 }}>
        <CardContent>
          <Typography variant="h6" sx={{ fontWeight: 600, mb: 3 }}>
            📋 Today's Appointments
          </Typography>
          <TableContainer component={Paper} variant="outlined">
            <Table>
              <TableHead sx={{ bgcolor: '#f5f5f5' }}>
                <TableRow>
                  <TableCell><strong>Time</strong></TableCell>
                  <TableCell><strong>Patient</strong></TableCell>
                  <TableCell><strong>Type</strong></TableCell>
                  <TableCell><strong>Status</strong></TableCell>
                  <TableCell><strong>Action</strong></TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {todayAppointments.map((apt) => (
                  <TableRow key={apt.id} hover>
                    <TableCell>{apt.time}</TableCell>
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Avatar sx={{ width: 32, height: 32, bgcolor: getStatusColor(apt.status) }}>
                          {apt.avatar}
                        </Avatar>
                        {apt.patient}
                      </Box>
                    </TableCell>
                    <TableCell>{apt.type}</TableCell>
                    <TableCell>
                      <Chip
                        icon={getStatusIcon(apt.status)}
                        label={apt.status}
                        size="small"
                        sx={{
                          bgcolor: `${getStatusColor(apt.status)}20`,
                          color: getStatusColor(apt.status),
                        }}
                      />
                    </TableCell>
                    <TableCell>
                      <Button 
                        size="small" 
                        variant="outlined" 
                        startIcon={<ViewIcon />}
                        onClick={() => navigate(`/patient-visit/${apt.id}`)}
                      >
                        Start Visit
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <Box>
        <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
          Quick Actions
        </Typography>
        <Grid container spacing={2}>
          <Grid item>
            <Button variant="contained" startIcon={<AddIcon />}>
              New Prescription
            </Button>
          </Grid>
          <Grid item>
            <Button 
              variant="outlined" 
              startIcon={<LabIcon />}
              onClick={handleOpenLabDialog}
            >
              Request Lab Test
            </Button>
          </Grid>
          <Grid item>
            <Button variant="outlined" startIcon={<TodayIcon />}>
              Schedule Appointment
            </Button>
          </Grid>
          <Grid item>
            <Button variant="outlined" startIcon={<PatientsIcon />}>
              View Medical Records
            </Button>
          </Grid>
        </Grid>
      </Box>

      {/* Lab Request Dialog */}
      <Dialog open={openLabDialog} onClose={handleCloseLabDialog} maxWidth="sm" fullWidth>
        <DialogTitle>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <LabIcon color="primary" />
              <Typography variant="h6">Request Laboratory Test</Typography>
            </Box>
            <IconButton onClick={handleCloseLabDialog}>
              <CloseIcon />
            </IconButton>
          </Box>
        </DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 2 }}>
            <FormControl fullWidth required>
              <InputLabel>Select Patient</InputLabel>
              <Select
                name="patientId"
                value={labRequest.patientId}
                onChange={handlePatientSelect}
                label="Select Patient"
              >
                {patients.map((patient) => (
                  <MenuItem key={patient.id} value={patient.id}>
                    {patient.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <FormControl fullWidth required>
              <InputLabel>Test Type</InputLabel>
              <Select
                name="testType"
                value={labRequest.testType}
                onChange={handleLabRequestChange}
                label="Test Type"
              >
                {testTypes.map((test) => (
                  <MenuItem key={test} value={test}>
                    {test}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <FormControl fullWidth>
              <InputLabel>Priority</InputLabel>
              <Select
                name="priority"
                value={labRequest.priority}
                onChange={handleLabRequestChange}
                label="Priority"
              >
                <MenuItem value="normal">Normal</MenuItem>
                <MenuItem value="urgent">Urgent</MenuItem>
                <MenuItem value="stat">STAT (Immediate)</MenuItem>
              </Select>
            </FormControl>

            <TextField
              fullWidth
              name="notes"
              label="Clinical Notes / Reason for Test"
              multiline
              rows={3}
              value={labRequest.notes}
              onChange={handleLabRequestChange}
              placeholder="Add any relevant clinical information..."
            />

            <Alert severity="info" sx={{ mt: 1 }}>
              The lab will be notified immediately about this request.
            </Alert>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseLabDialog}>Cancel</Button>
          <Button variant="contained" onClick={handleSubmitLabRequest} startIcon={<LabIcon />}>
            Send to Lab
          </Button>
        </DialogActions>
      </Dialog>

      {/* Success Snackbar */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        <Alert onClose={handleCloseSnackbar} severity={snackbar.severity} sx={{ width: '100%' }}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default DoctorDashboard;