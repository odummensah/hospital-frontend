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
  MenuItem,
  LinearProgress,
} from '@mui/material';
import {
  Bed as BedIcon,
  Favorite as VitalsIcon,
  Assignment as TaskIcon,
  Warning as AlertIcon,
  CheckCircle as CheckCircleIcon,
  Pending as PendingIcon,
  Visibility as ViewIcon,
  Edit as EditIcon,
  Add as AddIcon,
  LocalHospital as WardIcon,
} from '@mui/icons-material';

const NurseDashboard = () => {
  const [loading, setLoading] = useState(false);
  const [tabValue, setTabValue] = useState(0);
  const [openVitalsDialog, setOpenVitalsDialog] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState(null);
  
  // State for dashboard data
  const [stats, setStats] = useState({
    occupiedBeds: 45,
    availableBeds: 12,
    todayVitals: 28,
    pendingTasks: 7,
  });
  
  const [bedAssignments, setBedAssignments] = useState([
    { id: 1, ward: 'General Ward', bed: '101', patient: 'John Doe', status: 'occupied', admissionDate: '2024-05-01' },
    { id: 2, ward: 'ICU', bed: 'ICU-3', patient: 'Jane Smith', status: 'critical', admissionDate: '2024-05-02' },
    { id: 3, ward: 'General Ward', bed: '105', patient: 'Mike Johnson', status: 'occupied', admissionDate: '2024-04-30' },
    { id: 4, ward: 'Pediatric', bed: 'P-12', patient: 'Sarah Williams', status: 'occupied', admissionDate: '2024-05-01' },
    { id: 5, ward: 'ICU', bed: 'ICU-1', patient: 'Robert Brown', status: 'stable', admissionDate: '2024-04-29' },
    { id: 6, ward: 'General Ward', bed: '108', patient: null, status: 'available', admissionDate: null },
  ]);
  
  const [vitalChecks, setVitalChecks] = useState([
    { id: 1, patient: 'John Doe', time: '08:00 AM', bp: '120/80', pulse: '72', temp: '98.6', spo2: '98%' },
    { id: 2, patient: 'Jane Smith', time: '09:00 AM', bp: '130/85', pulse: '88', temp: '99.2', spo2: '96%' },
    { id: 3, patient: 'Mike Johnson', time: '10:00 AM', bp: '118/75', pulse: '70', temp: '98.4', spo2: '99%' },
  ]);
  
  const [pendingTasks, setPendingTasks] = useState([
    { id: 1, patient: 'John Doe', task: 'Medication Administration', priority: 'high', time: '02:00 PM' },
    { id: 2, patient: 'Jane Smith', task: 'Wound Dressing', priority: 'medium', time: '03:00 PM' },
    { id: 3, patient: 'Sarah Williams', task: 'Temperature Check', priority: 'low', time: '04:00 PM' },
  ]);

  const [vitalsForm, setVitalsForm] = useState({
    bp: '',
    pulse: '',
    temp: '',
    spo2: '',
    notes: '',
  });

  const getStatusColor = (status) => {
    switch (status) {
      case 'critical': return '#f44336';
      case 'occupied': return '#ff9800';
      case 'stable': return '#4caf50';
      case 'available': return '#9e9e9e';
      case 'high': return '#f44336';
      case 'medium': return '#ff9800';
      case 'low': return '#4caf50';
      default: return '#2196f3';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'critical': return <AlertIcon sx={{ fontSize: 16 }} />;
      case 'occupied': return <BedIcon sx={{ fontSize: 16 }} />;
      case 'stable': return <CheckCircleIcon sx={{ fontSize: 16 }} />;
      default: return <PendingIcon sx={{ fontSize: 16 }} />;
    }
  };

  const handleOpenVitals = (patient) => {
    setSelectedPatient(patient);
    setOpenVitalsDialog(true);
  };

  const handleSaveVitals = () => {
    const newVital = {
      id: vitalChecks.length + 1,
      patient: selectedPatient,
      time: new Date().toLocaleTimeString(),
      ...vitalsForm,
    };
    setVitalChecks([newVital, ...vitalChecks]);
    setOpenVitalsDialog(false);
    setVitalsForm({ bp: '', pulse: '', temp: '', spo2: '', notes: '' });
    setStats({ ...stats, todayVitals: stats.todayVitals + 1 });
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
          Welcome back, Nurse! 👩‍⚕️
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Bed management and patient vitals overview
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
                    Occupied Beds
                  </Typography>
                  <Typography variant="h3" sx={{ fontWeight: 700, color: '#1976d2' }}>
                    {stats.occupiedBeds}
                  </Typography>
                </Box>
                <Avatar sx={{ bgcolor: '#1976d220', color: '#1976d2', width: 56, height: 56 }}>
                  <BedIcon sx={{ fontSize: 32 }} />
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
                    Available Beds
                  </Typography>
                  <Typography variant="h3" sx={{ fontWeight: 700, color: '#2e7d32' }}>
                    {stats.availableBeds}
                  </Typography>
                </Box>
                <Avatar sx={{ bgcolor: '#2e7d3220', color: '#2e7d32', width: 56, height: 56 }}>
                  <BedIcon sx={{ fontSize: 32 }} />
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
                    Vitals Today
                  </Typography>
                  <Typography variant="h3" sx={{ fontWeight: 700, color: '#ed6c02' }}>
                    {stats.todayVitals}
                  </Typography>
                </Box>
                <Avatar sx={{ bgcolor: '#ed6c0220', color: '#ed6c02', width: 56, height: 56 }}>
                  <VitalsIcon sx={{ fontSize: 32 }} />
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
                    Pending Tasks
                  </Typography>
                  <Typography variant="h3" sx={{ fontWeight: 700, color: '#c62828' }}>
                    {stats.pendingTasks}
                  </Typography>
                </Box>
                <Avatar sx={{ bgcolor: '#c6282820', color: '#c62828', width: 56, height: 56 }}>
                  <TaskIcon sx={{ fontSize: 32 }} />
                </Avatar>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Tabs Section */}
      <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
        <Tabs value={tabValue} onChange={(e, v) => setTabValue(v)}>
          <Tab label="🛏️ Bed Management" />
          <Tab label="❤️ Vital Signs" />
          <Tab label="📋 Pending Tasks" />
        </Tabs>
      </Box>

      {/* Tab 1: Bed Management */}
      {tabValue === 0 && (
        <Card>
          <CardContent>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
              <Typography variant="h6" sx={{ fontWeight: 600 }}>
                Bed Assignments
              </Typography>
              <Button variant="contained" startIcon={<AddIcon />} size="small">
                Assign Bed
              </Button>
            </Box>
            <TableContainer component={Paper} variant="outlined">
              <Table>
                <TableHead sx={{ bgcolor: '#f5f5f5' }}>
                  <TableRow>
                    <TableCell><strong>Ward</strong></TableCell>
                    <TableCell><strong>Bed #</strong></TableCell>
                    <TableCell><strong>Patient</strong></TableCell>
                    <TableCell><strong>Status</strong></TableCell>
                    <TableCell><strong>Admission Date</strong></TableCell>
                    <TableCell><strong>Action</strong></TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {bedAssignments.map((bed) => (
                    <TableRow key={bed.id} hover>
                      <TableCell>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <WardIcon sx={{ fontSize: 18, color: getStatusColor(bed.status) }} />
                          {bed.ward}
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" sx={{ fontWeight: 500 }}>
                          {bed.bed}
                        </Typography>
                      </TableCell>
                      <TableCell>{bed.patient || '—'}</TableCell>
                      <TableCell>
                        <Chip
                          icon={getStatusIcon(bed.status)}
                          label={bed.status}
                          size="small"
                          sx={{
                            bgcolor: `${getStatusColor(bed.status)}20`,
                            color: getStatusColor(bed.status),
                          }}
                        />
                      </TableCell>
                      <TableCell>{bed.admissionDate || '—'}</TableCell>
                      <TableCell>
                        {bed.status !== 'available' && (
                          <IconButton size="small" color="primary">
                            <ViewIcon />
                          </IconButton>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </CardContent>
        </Card>
      )}

      {/* Tab 2: Vital Signs */}
      {tabValue === 1 && (
        <Card>
          <CardContent>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
              <Typography variant="h6" sx={{ fontWeight: 600 }}>
                Recent Vital Signs
              </Typography>
              <Button variant="contained" startIcon={<AddIcon />} size="small">
                Record New Vitals
              </Button>
            </Box>
            <TableContainer component={Paper} variant="outlined">
              <Table>
                <TableHead sx={{ bgcolor: '#f5f5f5' }}>
                  <TableRow>
                    <TableCell><strong>Patient</strong></TableCell>
                    <TableCell><strong>Time</strong></TableCell>
                    <TableCell><strong>BP</strong></TableCell>
                    <TableCell><strong>Pulse</strong></TableCell>
                    <TableCell><strong>Temp</strong></TableCell>
                    <TableCell><strong>SpO2</strong></TableCell>
                    <TableCell><strong>Action</strong></TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {vitalChecks.map((vital) => (
                    <TableRow key={vital.id} hover>
                      <TableCell>{vital.patient}</TableCell>
                      <TableCell>{vital.time}</TableCell>
                      <TableCell>{vital.bp}</TableCell>
                      <TableCell>{vital.pulse}</TableCell>
                      <TableCell>{vital.temp}°F</TableCell>
                      <TableCell>{vital.spo2}</TableCell>
                      <TableCell>
                        <IconButton size="small" color="primary" onClick={() => handleOpenVitals(vital.patient)}>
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

      {/* Tab 3: Pending Tasks */}
      {tabValue === 2 && (
        <Card>
          <CardContent>
            <Typography variant="h6" sx={{ fontWeight: 600, mb: 3 }}>
              Today's Tasks
            </Typography>
            <TableContainer component={Paper} variant="outlined">
              <Table>
                <TableHead sx={{ bgcolor: '#f5f5f5' }}>
                  <TableRow>
                    <TableCell><strong>Patient</strong></TableCell>
                    <TableCell><strong>Task</strong></TableCell>
                    <TableCell><strong>Time</strong></TableCell>
                    <TableCell><strong>Priority</strong></TableCell>
                    <TableCell><strong>Action</strong></TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {pendingTasks.map((task) => (
                    <TableRow key={task.id} hover>
                      <TableCell>{task.patient}</TableCell>
                      <TableCell>{task.task}</TableCell>
                      <TableCell>{task.time}</TableCell>
                      <TableCell>
                        <Chip
                          label={task.priority}
                          size="small"
                          sx={{
                            bgcolor: `${getStatusColor(task.priority)}20`,
                            color: getStatusColor(task.priority),
                            fontWeight: task.priority === 'high' ? 600 : 400,
                          }}
                        />
                      </TableCell>
                      <TableCell>
                        <Button size="small" variant="outlined" startIcon={<CheckCircleIcon />}>
                          Mark Complete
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

      {/* Quick Actions */}
      <Box sx={{ mt: 4 }}>
        <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
          Quick Actions
        </Typography>
        <Grid container spacing={2}>
          <Grid item>
            <Button variant="contained" startIcon={<AddIcon />}>
              Admit Patient
            </Button>
          </Grid>
          <Grid item>
            <Button variant="outlined" startIcon={<VitalsIcon />}>
              Record Vitals
            </Button>
          </Grid>
          <Grid item>
            <Button variant="outlined" startIcon={<BedIcon />}>
              Transfer Patient
            </Button>
          </Grid>
          <Grid item>
            <Button variant="outlined" startIcon={<TaskIcon />}>
              View All Tasks
            </Button>
          </Grid>
        </Grid>
      </Box>

      {/* Record Vitals Dialog */}
      <Dialog open={openVitalsDialog} onClose={() => setOpenVitalsDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <VitalsIcon color="primary" />
            <Typography variant="h6">Record Vital Signs</Typography>
          </Box>
        </DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 2 }}>
            <Typography variant="subtitle2" color="primary">
              Patient: {selectedPatient}
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={6}>
                <TextField
                  fullWidth
                  label="Blood Pressure"
                  placeholder="120/80"
                  value={vitalsForm.bp}
                  onChange={(e) => setVitalsForm({ ...vitalsForm, bp: e.target.value })}
                />
              </Grid>
              <Grid item xs={6}>
                <TextField
                  fullWidth
                  label="Pulse Rate"
                  placeholder="72 bpm"
                  value={vitalsForm.pulse}
                  onChange={(e) => setVitalsForm({ ...vitalsForm, pulse: e.target.value })}
                />
              </Grid>
              <Grid item xs={6}>
                <TextField
                  fullWidth
                  label="Temperature"
                  placeholder="98.6 °F"
                  value={vitalsForm.temp}
                  onChange={(e) => setVitalsForm({ ...vitalsForm, temp: e.target.value })}
                />
              </Grid>
              <Grid item xs={6}>
                <TextField
                  fullWidth
                  label="SpO2"
                  placeholder="98%"
                  value={vitalsForm.spo2}
                  onChange={(e) => setVitalsForm({ ...vitalsForm, spo2: e.target.value })}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Notes"
                  multiline
                  rows={3}
                  placeholder="Additional observations..."
                  value={vitalsForm.notes}
                  onChange={(e) => setVitalsForm({ ...vitalsForm, notes: e.target.value })}
                />
              </Grid>
            </Grid>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenVitalsDialog(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleSaveVitals}>Save Vitals</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default NurseDashboard;