import React, { useState } from 'react';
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
  Tabs,
  Tab,
  TextField,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  LinearProgress,
  Alert,
  Stepper,
  Step,
  StepLabel,
  MenuItem,
  Badge,
} from '@mui/material';
import {
  PersonAdd as RegisterIcon,
  Event as AppointmentIcon,
  AttachMoney as PaymentIcon,
  CheckCircle as CheckCircleIcon,
  Pending as PendingIcon,
  Cancel as CancelIcon,
  Visibility as ViewIcon,
  Edit as EditIcon,
  Print as PrintIcon,
  Search as SearchIcon,
  Today as TodayIcon,
  People as WalkInIcon,
  Receipt as ReceiptIcon,
} from '@mui/icons-material';

const ReceptionDashboard = () => {
  const [loading, setLoading] = useState(false);
  const [tabValue, setTabValue] = useState(0);
  const [openRegisterDialog, setOpenRegisterDialog] = useState(false);
  const [openAppointmentDialog, setOpenAppointmentDialog] = useState(false);
  const [openPaymentDialog, setOpenPaymentDialog] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState(null);
  
  // State for dashboard data
  const [stats, setStats] = useState({
    todayRegistrations: 15,
    todayAppointments: 28,
    pendingPayments: 12,
    walkins: 8,
  });
  
  const [todaySchedule, setTodaySchedule] = useState([
    { id: 1, time: '09:00 AM', patient: 'John Doe', doctor: 'Dr. Smith', type: 'Checkup', status: 'arrived', phone: '+1 234-567-8900' },
    { id: 2, time: '10:00 AM', patient: 'Jane Smith', doctor: 'Dr. Johnson', type: 'Follow-up', status: 'checked-in', phone: '+1 234-567-8901' },
    { id: 3, time: '11:00 AM', patient: 'Mike Johnson', doctor: 'Dr. Williams', type: 'New Patient', status: 'scheduled', phone: '+1 234-567-8902' },
    { id: 4, time: '02:00 PM', patient: 'Sarah Williams', doctor: 'Dr. Brown', type: 'Consultation', status: 'scheduled', phone: '+1 234-567-8903' },
    { id: 5, time: '03:00 PM', patient: 'Robert Brown', doctor: 'Dr. Smith', type: 'Follow-up', status: 'scheduled', phone: '+1 234-567-8904' },
    { id: 6, time: '04:00 PM', patient: 'Emily Davis', doctor: 'Dr. Johnson', type: 'Checkup', status: 'scheduled', phone: '+1 234-567-8905' },
  ]);
  
  const [recentRegistrations, setRecentRegistrations] = useState([
    { id: 1, name: 'David Wilson', phone: '+1 234-567-8906', email: 'david@email.com', registeredDate: '2024-05-01', type: 'Walk-in' },
    { id: 2, name: 'Lisa Anderson', phone: '+1 234-567-8907', email: 'lisa@email.com', registeredDate: '2024-05-01', type: 'Online' },
    { id: 3, name: 'James Taylor', phone: '+1 234-567-8908', email: 'james@email.com', registeredDate: '2024-04-30', type: 'Walk-in' },
  ]);
  
  const [pendingInvoices, setPendingInvoices] = useState([
    { id: 101, patient: 'John Doe', amount: 250, date: '2024-05-01', status: 'pending', type: 'Consultation' },
    { id: 102, patient: 'Jane Smith', amount: 450, date: '2024-05-01', status: 'pending', type: 'Lab Tests' },
    { id: 103, patient: 'Mike Johnson', amount: 150, date: '2024-04-30', status: 'pending', type: 'Pharmacy' },
  ]);

  const [newPatient, setNewPatient] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    dob: '',
    gender: '',
    bloodGroup: '',
  });

  const [newAppointment, setNewAppointment] = useState({
    patient: '',
    doctor: '',
    date: '',
    time: '',
    type: 'Checkup',
  });

  const getStatusColor = (status) => {
    switch (status) {
      case 'arrived': return '#4caf50';
      case 'checked-in': return '#2196f3';
      case 'scheduled': return '#ff9800';
      case 'pending': return '#ff9800';
      case 'completed': return '#4caf50';
      case 'cancelled': return '#f44336';
      default: return '#9e9e9e';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'arrived':
      case 'checked-in':
        return <CheckCircleIcon sx={{ fontSize: 16 }} />;
      case 'scheduled':
      case 'pending':
        return <PendingIcon sx={{ fontSize: 16 }} />;
      case 'cancelled':
        return <CancelIcon sx={{ fontSize: 16 }} />;
      default:
        return <TodayIcon sx={{ fontSize: 16 }} />;
    }
  };

  const handleCheckIn = (appointmentId) => {
    setTodaySchedule(todaySchedule.map(apt =>
      apt.id === appointmentId
        ? { ...apt, status: apt.status === 'arrived' ? 'checked-in' : 'arrived' }
        : apt
    ));
  };

  const handleRegisterPatient = () => {
    const newPatientData = {
      id: recentRegistrations.length + 1,
      name: newPatient.name,
      phone: newPatient.phone,
      email: newPatient.email,
      registeredDate: new Date().toISOString().split('T')[0],
      type: 'Walk-in',
    };
    setRecentRegistrations([newPatientData, ...recentRegistrations]);
    setStats({ ...stats, todayRegistrations: stats.todayRegistrations + 1 });
    setOpenRegisterDialog(false);
    setNewPatient({ name: '', email: '', phone: '', address: '', dob: '', gender: '', bloodGroup: '' });
  };

  const handleBookAppointment = () => {
    const newAppointmentData = {
      id: todaySchedule.length + 1,
      time: newAppointment.time,
      patient: newAppointment.patient,
      doctor: newAppointment.doctor,
      type: newAppointment.type,
      status: 'scheduled',
      phone: '+1 234-567-XXXX',
    };
    setTodaySchedule([...todaySchedule, newAppointmentData]);
    setStats({ ...stats, todayAppointments: stats.todayAppointments + 1 });
    setOpenAppointmentDialog(false);
    setNewAppointment({ patient: '', doctor: '', date: '', time: '', type: 'Checkup' });
  };

  const handleProcessPayment = (invoice) => {
    setSelectedPatient(invoice);
    setOpenPaymentDialog(true);
  };

  const handleConfirmPayment = () => {
    setPendingInvoices(pendingInvoices.filter(inv => inv.id !== selectedPatient.id));
    setStats({ ...stats, pendingPayments: stats.pendingPayments - 1 });
    setOpenPaymentDialog(false);
  };

  if (loading) {
    return (
      <Box sx={{ width: '100%' }}>
        <LinearProgress />
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3 }}>
      {/* Welcome Section */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" gutterBottom sx={{ fontWeight: 600 }}>
          Welcome to Reception Desk! 🏥
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Patient registration, appointment scheduling, and payment processing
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
                    Today's Registrations
                  </Typography>
                  <Typography variant="h3" sx={{ fontWeight: 700, color: '#1976d2' }}>
                    {stats.todayRegistrations}
                  </Typography>
                </Box>
                <Avatar sx={{ bgcolor: '#1976d220', color: '#1976d2', width: 56, height: 56 }}>
                  <RegisterIcon sx={{ fontSize: 32 }} />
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
                    Today's Appointments
                  </Typography>
                  <Typography variant="h3" sx={{ fontWeight: 700, color: '#2e7d32' }}>
                    {stats.todayAppointments}
                  </Typography>
                </Box>
                <Avatar sx={{ bgcolor: '#2e7d3220', color: '#2e7d32', width: 56, height: 56 }}>
                  <AppointmentIcon sx={{ fontSize: 32 }} />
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
                    Pending Payments
                  </Typography>
                  <Typography variant="h3" sx={{ fontWeight: 700, color: '#ed6c02' }}>
                    {stats.pendingPayments}
                  </Typography>
                </Box>
                <Avatar sx={{ bgcolor: '#ed6c0220', color: '#ed6c02', width: 56, height: 56 }}>
                  <PaymentIcon sx={{ fontSize: 32 }} />
                </Avatar>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ height: '100%', bgcolor: '#f3e5f5' }}>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Box>
                  <Typography color="#9c27b0" variant="body2" gutterBottom>
                    Walk-in Patients
                  </Typography>
                  <Typography variant="h3" sx={{ fontWeight: 700, color: '#9c27b0' }}>
                    {stats.walkins}
                  </Typography>
                </Box>
                <Avatar sx={{ bgcolor: '#9c27b020', color: '#9c27b0', width: 56, height: 56 }}>
                  <WalkInIcon sx={{ fontSize: 32 }} />
                </Avatar>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Quick Action Buttons */}
      <Grid container spacing={2} sx={{ mb: 4 }}>
        <Grid item>
          <Button
            variant="contained"
            startIcon={<RegisterIcon />}
            onClick={() => setOpenRegisterDialog(true)}
            size="large"
          >
            Register New Patient
          </Button>
        </Grid>
        <Grid item>
          <Button
            variant="outlined"
            startIcon={<AppointmentIcon />}
            onClick={() => setOpenAppointmentDialog(true)}
            size="large"
          >
            Schedule Appointment
          </Button>
        </Grid>
        <Grid item>
          <Button variant="outlined" startIcon={<SearchIcon />} size="large">
            Find Patient
          </Button>
        </Grid>
      </Grid>

      {/* Tabs Section */}
      <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
        <Tabs value={tabValue} onChange={(e, v) => setTabValue(v)}>
          <Tab label="📅 Today's Schedule" />
          <Tab label="🆕 Recent Registrations" />
          <Tab label="💰 Pending Payments" />
        </Tabs>
      </Box>

      {/* Tab 1: Today's Schedule */}
      {tabValue === 0 && (
        <Card>
          <CardContent>
            <Typography variant="h6" sx={{ fontWeight: 600, mb: 3 }}>
              Today's Appointments Schedule
            </Typography>
            <TableContainer component={Paper} variant="outlined">
              <Table>
                <TableHead sx={{ bgcolor: '#f5f5f5' }}>
                  <TableRow>
                    <TableCell><strong>Time</strong></TableCell>
                    <TableCell><strong>Patient</strong></TableCell>
                    <TableCell><strong>Doctor</strong></TableCell>
                    <TableCell><strong>Type</strong></TableCell>
                    <TableCell><strong>Status</strong></TableCell>
                    <TableCell><strong>Contact</strong></TableCell>
                    <TableCell><strong>Action</strong></TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {todaySchedule.map((apt) => (
                    <TableRow key={apt.id} hover>
                      <TableCell>
                        <Typography variant="body2" sx={{ fontWeight: 500 }}>
                          {apt.time}
                        </Typography>
                      </TableCell>
                      <TableCell>{apt.patient}</TableCell>
                      <TableCell>{apt.doctor}</TableCell>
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
                      <TableCell>{apt.phone}</TableCell>
                      <TableCell>
                        {apt.status === 'scheduled' && (
                          <Button
                            size="small"
                            variant="outlined"
                            onClick={() => handleCheckIn(apt.id)}
                          >
                            Check In
                          </Button>
                        )}
                        {apt.status === 'arrived' && (
                          <Button
                            size="small"
                            variant="contained"
                            color="success"
                            onClick={() => handleCheckIn(apt.id)}
                          >
                            Start Visit
                          </Button>
                        )}
                        {apt.status === 'checked-in' && (
                          <Chip label="In Progress" size="small" color="info" />
                        )}
                        <IconButton size="small" color="primary">
                          <EditIcon />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </CardContent>
        </Card>
      )}

      {/* Tab 2: Recent Registrations */}
      {tabValue === 1 && (
        <Card>
          <CardContent>
            <Typography variant="h6" sx={{ fontWeight: 600, mb: 3 }}>
              Recently Registered Patients
            </Typography>
            <TableContainer component={Paper} variant="outlined">
              <Table>
                <TableHead sx={{ bgcolor: '#f5f5f5' }}>
                  <TableRow>
                    <TableCell><strong>Name</strong></TableCell>
                    <TableCell><strong>Phone</strong></TableCell>
                    <TableCell><strong>Email</strong></TableCell>
                    <TableCell><strong>Registration Date</strong></TableCell>
                    <TableCell><strong>Type</strong></TableCell>
                    <TableCell><strong>Action</strong></TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {recentRegistrations.map((patient) => (
                    <TableRow key={patient.id} hover>
                      <TableCell>
                        <Typography variant="body2" sx={{ fontWeight: 500 }}>
                          {patient.name}
                        </Typography>
                      </TableCell>
                      <TableCell>{patient.phone}</TableCell>
                      <TableCell>{patient.email}</TableCell>
                      <TableCell>{patient.registeredDate}</TableCell>
                      <TableCell>
                        <Chip
                          label={patient.type}
                          size="small"
                          color={patient.type === 'Walk-in' ? 'warning' : 'info'}
                        />
                      </TableCell>
                      <TableCell>
                        <IconButton size="small" color="primary">
                          <ViewIcon />
                        </IconButton>
                        <Button size="small" variant="outlined">
                          Book Appointment
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </CardContent>
        </Card>
      )}

      {/* Tab 3: Pending Payments */}
      {tabValue === 2 && (
        <Card>
          <CardContent>
            <Typography variant="h6" sx={{ fontWeight: 600, mb: 3 }}>
              Outstanding Invoices
            </Typography>
            <TableContainer component={Paper} variant="outlined">
              <Table>
                <TableHead sx={{ bgcolor: '#f5f5f5' }}>
                  <TableRow>
                    <TableCell><strong>Invoice #</strong></TableCell>
                    <TableCell><strong>Patient</strong></TableCell>
                    <TableCell><strong>Amount</strong></TableCell>
                    <TableCell><strong>Service Type</strong></TableCell>
                    <TableCell><strong>Date</strong></TableCell>
                    <TableCell><strong>Status</strong></TableCell>
                    <TableCell><strong>Action</strong></TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {pendingInvoices.map((invoice) => (
                    <TableRow key={invoice.id} hover>
                      <TableCell>#{invoice.id}</TableCell>
                      <TableCell>{invoice.patient}</TableCell>
                      <TableCell>
                        <Typography variant="body2" sx={{ fontWeight: 600, color: '#ed6c02' }}>
                          ${invoice.amount}
                        </Typography>
                      </TableCell>
                      <TableCell>{invoice.type}</TableCell>
                      <TableCell>{invoice.date}</TableCell>
                      <TableCell>
                        <Chip
                          icon={getStatusIcon(invoice.status)}
                          label={invoice.status}
                          size="small"
                          sx={{
                            bgcolor: `${getStatusColor(invoice.status)}20`,
                            color: getStatusColor(invoice.status),
                          }}
                        />
                      </TableCell>
                      <TableCell>
                        <Button
                          size="small"
                          variant="contained"
                          startIcon={<PaymentIcon />}
                          onClick={() => handleProcessPayment(invoice)}
                        >
                          Collect Payment
                        </Button>
                        <IconButton size="small" color="primary">
                          <PrintIcon />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </CardContent>
        </Card>
      )}

      {/* Register Patient Dialog */}
      <Dialog open={openRegisterDialog} onClose={() => setOpenRegisterDialog(false)} maxWidth="md" fullWidth>
        <DialogTitle>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <RegisterIcon color="primary" />
            <Typography variant="h6">Register New Patient</Typography>
          </Box>
        </DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Full Name"
                value={newPatient.name}
                onChange={(e) => setNewPatient({ ...newPatient, name: e.target.value })}
              />
            </Grid>
            <Grid item xs={6}>
              <TextField
                fullWidth
                label="Email"
                type="email"
                value={newPatient.email}
                onChange={(e) => setNewPatient({ ...newPatient, email: e.target.value })}
              />
            </Grid>
            <Grid item xs={6}>
              <TextField
                fullWidth
                label="Phone Number"
                value={newPatient.phone}
                onChange={(e) => setNewPatient({ ...newPatient, phone: e.target.value })}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Address"
                multiline
                rows={2}
                value={newPatient.address}
                onChange={(e) => setNewPatient({ ...newPatient, address: e.target.value })}
              />
            </Grid>
            <Grid item xs={6}>
              <TextField
                fullWidth
                type="date"
                label="Date of Birth"
                InputLabelProps={{ shrink: true }}
                value={newPatient.dob}
                onChange={(e) => setNewPatient({ ...newPatient, dob: e.target.value })}
              />
            </Grid>
            <Grid item xs={6}>
              <TextField
                fullWidth
                select
                label="Gender"
                value={newPatient.gender}
                onChange={(e) => setNewPatient({ ...newPatient, gender: e.target.value })}
              >
                <MenuItem value="Male">Male</MenuItem>
                <MenuItem value="Female">Female</MenuItem>
                <MenuItem value="Other">Other</MenuItem>
              </TextField>
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                select
                label="Blood Group"
                value={newPatient.bloodGroup}
                onChange={(e) => setNewPatient({ ...newPatient, bloodGroup: e.target.value })}
              >
                <MenuItem value="A+">A+</MenuItem>
                <MenuItem value="A-">A-</MenuItem>
                <MenuItem value="B+">B+</MenuItem>
                <MenuItem value="B-">B-</MenuItem>
                <MenuItem value="O+">O+</MenuItem>
                <MenuItem value="O-">O-</MenuItem>
                <MenuItem value="AB+">AB+</MenuItem>
                <MenuItem value="AB-">AB-</MenuItem>
              </TextField>
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenRegisterDialog(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleRegisterPatient}>Register Patient</Button>
        </DialogActions>
      </Dialog>

      {/* Schedule Appointment Dialog */}
      <Dialog open={openAppointmentDialog} onClose={() => setOpenAppointmentDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <AppointmentIcon color="primary" />
            <Typography variant="h6">Schedule Appointment</Typography>
          </Box>
        </DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Patient Name"
                value={newAppointment.patient}
                onChange={(e) => setNewAppointment({ ...newAppointment, patient: e.target.value })}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                select
                label="Doctor"
                value={newAppointment.doctor}
                onChange={(e) => setNewAppointment({ ...newAppointment, doctor: e.target.value })}
              >
                <MenuItem value="Dr. Smith">Dr. Smith</MenuItem>
                <MenuItem value="Dr. Johnson">Dr. Johnson</MenuItem>
                <MenuItem value="Dr. Williams">Dr. Williams</MenuItem>
                <MenuItem value="Dr. Brown">Dr. Brown</MenuItem>
              </TextField>
            </Grid>
            <Grid item xs={6}>
              <TextField
                fullWidth
                type="date"
                label="Date"
                InputLabelProps={{ shrink: true }}
                value={newAppointment.date}
                onChange={(e) => setNewAppointment({ ...newAppointment, date: e.target.value })}
              />
            </Grid>
            <Grid item xs={6}>
              <TextField
                fullWidth
                type="time"
                label="Time"
                InputLabelProps={{ shrink: true }}
                value={newAppointment.time}
                onChange={(e) => setNewAppointment({ ...newAppointment, time: e.target.value })}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                select
                label="Appointment Type"
                value={newAppointment.type}
                onChange={(e) => setNewAppointment({ ...newAppointment, type: e.target.value })}
              >
                <MenuItem value="Checkup">Checkup</MenuItem>
                <MenuItem value="Follow-up">Follow-up</MenuItem>
                <MenuItem value="Consultation">Consultation</MenuItem>
                <MenuItem value="Emergency">Emergency</MenuItem>
              </TextField>
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenAppointmentDialog(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleBookAppointment}>Book Appointment</Button>
        </DialogActions>
      </Dialog>

      {/* Process Payment Dialog */}
      <Dialog open={openPaymentDialog} onClose={() => setOpenPaymentDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <PaymentIcon color="success" />
            <Typography variant="h6">Process Payment</Typography>
          </Box>
        </DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 2 }}>
            <Paper sx={{ p: 2, bgcolor: '#f5f5f5' }}>
              <Grid container spacing={2}>
                <Grid item xs={6}>
                  <Typography variant="body2" color="text.secondary">Invoice #:</Typography>
                  <Typography variant="body1" sx={{ fontWeight: 500 }}>#{selectedPatient?.id}</Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="body2" color="text.secondary">Patient:</Typography>
                  <Typography variant="body1">{selectedPatient?.patient}</Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="body2" color="text.secondary">Service Type:</Typography>
                  <Typography variant="body1">{selectedPatient?.type}</Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="body2" color="text.secondary">Amount Due:</Typography>
                  <Typography variant="h6" sx={{ color: '#ed6c02' }}>${selectedPatient?.amount}</Typography>
                </Grid>
              </Grid>
            </Paper>
            
            <TextField
              fullWidth
              select
              label="Payment Method"
              defaultValue="cash"
            >
              <MenuItem value="cash">Cash</MenuItem>
              <MenuItem value="card">Credit/Debit Card</MenuItem>
              <MenuItem value="insurance">Insurance</MenuItem>
              <MenuItem value="mobile">Mobile Payment</MenuItem>
            </TextField>
            
            <Alert severity="info">
              Please confirm payment amount and collect signature if required.
            </Alert>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenPaymentDialog(false)}>Cancel</Button>
          <Button variant="contained" color="success" onClick={handleConfirmPayment}>
            Confirm Payment
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default ReceptionDashboard;