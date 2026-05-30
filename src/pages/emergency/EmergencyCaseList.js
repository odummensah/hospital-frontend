import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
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
  Grid,
  Alert,
  CircularProgress,
  Avatar,
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  LocalHospital as EmergencyIcon,
  PriorityHigh as PriorityIcon,
  CheckCircle as CheckCircleIcon,
  Pending as PendingIcon,
  Visibility as ViewIcon,
} from '@mui/icons-material';
import { emergencyService } from '../../services/api';
import { toast } from 'react-toastify';

const EmergencyCaseList = () => {
  const [cases, setCases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [openDialog, setOpenDialog] = useState(false);
  const [editingCase, setEditingCase] = useState(null);
  const [formData, setFormData] = useState({
    patient_name: '',
    age: '',
    gender: '',
    triage_level: 'stable',
    chief_complaint: '',
    blood_pressure: '',
    pulse: '',
    temperature: '',
    status: 'waiting',
  });

  // Sample data for when API is not available
  const sampleCases = [
    {
      id: 1,
      patient_name: 'John Doe',
      age: 45,
      gender: 'Male',
      triage_level: 'critical',
      chief_complaint: 'Chest pain, difficulty breathing',
      blood_pressure: '160/90',
      pulse: '110',
      temperature: '38.5',
      status: 'in-treatment',
      arrived_at: '2024-05-04 09:30 AM',
    },
    {
      id: 2,
      patient_name: 'Jane Smith',
      age: 32,
      gender: 'Female',
      triage_level: 'urgent',
      chief_complaint: 'Severe headache, vomiting',
      blood_pressure: '140/85',
      pulse: '95',
      temperature: '37.8',
      status: 'waiting',
      arrived_at: '2024-05-04 10:15 AM',
    },
    {
      id: 3,
      patient_name: 'Mike Johnson',
      age: 58,
      gender: 'Male',
      triage_level: 'critical',
      chief_complaint: 'Unconscious, possible stroke',
      blood_pressure: '180/100',
      pulse: '120',
      temperature: '39.0',
      status: 'treatment',
      arrived_at: '2024-05-04 08:45 AM',
    },
  ];

  useEffect(() => {
    fetchEmergencyCases();
  }, []);

  const fetchEmergencyCases = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await emergencyService.getAll();
      if (response.data && response.data.data) {
        setCases(response.data.data);
      } else {
        // Use sample data if API returns nothing
        setCases(sampleCases);
      }
    } catch (error) {
      console.error('Failed to fetch emergency cases:', error);
      setError('Unable to connect to server. Showing sample data.');
      // Use sample data when API fails
      setCases(sampleCases);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenDialog = (caseItem = null) => {
    if (caseItem) {
      setEditingCase(caseItem);
      setFormData({
        patient_name: caseItem.patient_name,
        age: caseItem.age,
        gender: caseItem.gender,
        triage_level: caseItem.triage_level,
        chief_complaint: caseItem.chief_complaint,
        blood_pressure: caseItem.blood_pressure || '',
        pulse: caseItem.pulse || '',
        temperature: caseItem.temperature || '',
        status: caseItem.status,
      });
    } else {
      setEditingCase(null);
      setFormData({
        patient_name: '',
        age: '',
        gender: '',
        triage_level: 'stable',
        chief_complaint: '',
        blood_pressure: '',
        pulse: '',
        temperature: '',
        status: 'waiting',
      });
    }
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setEditingCase(null);
  };

  const handleSubmit = async () => {
    if (!formData.patient_name || !formData.chief_complaint) {
      toast.error('Please fill in required fields');
      return;
    }

    try {
      if (editingCase) {
        await emergencyService.update(editingCase.id, formData);
        toast.success('Emergency case updated successfully');
      } else {
        await emergencyService.create(formData);
        toast.success('Emergency case created successfully');
      }
      fetchEmergencyCases();
      handleCloseDialog();
    } catch (error) {
      console.error('Failed to save emergency case:', error);
      toast.error('Failed to save. Using local save.');
      // For demo, add to local state
      const newCase = {
        id: cases.length + 1,
        ...formData,
        arrived_at: new Date().toLocaleString(),
      };
      setCases([newCase, ...cases]);
      handleCloseDialog();
    }
  };

  const handleDelete = async (id, patientName) => {
    if (window.confirm(`Are you sure you want to delete emergency case for ${patientName}?`)) {
      try {
        await emergencyService.delete(id);
        toast.success('Emergency case deleted successfully');
        fetchEmergencyCases();
      } catch (error) {
        console.error('Failed to delete emergency case:', error);
        toast.error('Failed to delete. Removing from local view.');
        setCases(cases.filter(c => c.id !== id));
      }
    }
  };

  const getTriageColor = (level) => {
    switch (level) {
      case 'critical': return '#f44336';
      case 'urgent': return '#ff9800';
      case 'stable': return '#4caf50';
      default: return '#9e9e9e';
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'waiting': return '#ff9800';
      case 'in-treatment': return '#2196f3';
      case 'treatment': return '#2196f3';
      case 'admitted': return '#4caf50';
      case 'discharged': return '#9e9e9e';
      default: return '#ff9800';
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3 }}>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 700, mb: 1 }}>
            🚨 Emergency Services
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Manage emergency cases and triage
          </Typography>
        </Box>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => handleOpenDialog()}
          sx={{ bgcolor: '#d32f2f', '&:hover': { bgcolor: '#c62828' } }}
        >
          New Emergency Case
        </Button>
      </Box>

      {/* Error Alert */}
      {error && (
        <Alert severity="warning" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      {/* Statistics Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Paper sx={{ p: 2, bgcolor: '#fce4ec', textAlign: 'center' }}>
            <Typography variant="h3" sx={{ fontWeight: 700, color: '#c62828' }}>
              {cases.filter(c => c.triage_level === 'critical').length}
            </Typography>
            <Typography variant="body2" color="text.secondary">Critical Cases</Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Paper sx={{ p: 2, bgcolor: '#fff3e0', textAlign: 'center' }}>
            <Typography variant="h3" sx={{ fontWeight: 700, color: '#ff9800' }}>
              {cases.filter(c => c.triage_level === 'urgent').length}
            </Typography>
            <Typography variant="body2" color="text.secondary">Urgent Cases</Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Paper sx={{ p: 2, bgcolor: '#e8f5e9', textAlign: 'center' }}>
            <Typography variant="h3" sx={{ fontWeight: 700, color: '#2e7d32' }}>
              {cases.filter(c => c.triage_level === 'stable').length}
            </Typography>
            <Typography variant="body2" color="text.secondary">Stable Cases</Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Paper sx={{ p: 2, bgcolor: '#e3f2fd', textAlign: 'center' }}>
            <Typography variant="h3" sx={{ fontWeight: 700, color: '#1976d2' }}>
              {cases.filter(c => c.status === 'in-treatment' || c.status === 'treatment').length}
            </Typography>
            <Typography variant="body2" color="text.secondary">In Treatment</Typography>
          </Paper>
        </Grid>
      </Grid>

      {/* Emergency Cases Table */}
      <Card sx={{ borderRadius: 3 }}>
        <CardContent>
          <Typography variant="h6" sx={{ fontWeight: 600, mb: 3 }}>
            📋 Emergency Cases
          </Typography>
          
          <TableContainer component={Paper} variant="outlined">
            <Table>
              <TableHead sx={{ bgcolor: '#f8f9fa' }}>
                <TableRow>
                  <TableCell><strong>Patient</strong></TableCell>
                  <TableCell><strong>Age/Gender</strong></TableCell>
                  <TableCell><strong>Triage</strong></TableCell>
                  <TableCell><strong>Chief Complaint</strong></TableCell>
                  <TableCell><strong>Vitals</strong></TableCell>
                  <TableCell><strong>Status</strong></TableCell>
                  <TableCell><strong>Arrived</strong></TableCell>
                  <TableCell><strong>Actions</strong></TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {cases.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={8} align="center" sx={{ py: 4 }}>
                      <Typography color="text.secondary">No emergency cases found</Typography>
                    </TableCell>
                  </TableRow>
                ) : (
                  cases.map((caseItem) => (
                    <TableRow key={caseItem.id} hover>
                      <TableCell>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <Avatar sx={{ bgcolor: getTriageColor(caseItem.triage_level), width: 32, height: 32 }}>
                            {caseItem.patient_name?.charAt(0) || 'P'}
                          </Avatar>
                          <Typography variant="body2" sx={{ fontWeight: 500 }}>
                            {caseItem.patient_name}
                          </Typography>
                        </Box>
                      </TableCell>
                      <TableCell>{caseItem.age} / {caseItem.gender}</TableCell>
                      <TableCell>
                        <Chip
                          label={caseItem.triage_level}
                          size="small"
                          sx={{
                            bgcolor: `${getTriageColor(caseItem.triage_level)}20`,
                            color: getTriageColor(caseItem.triage_level),
                            fontWeight: 500,
                          }}
                        />
                      </TableCell>
                      <TableCell>{caseItem.chief_complaint?.substring(0, 50)}...</TableCell>
                      <TableCell>
                        <Typography variant="caption" display="block">
                          BP: {caseItem.blood_pressure || '—'}
                        </Typography>
                        <Typography variant="caption" display="block">
                          Pulse: {caseItem.pulse || '—'} | Temp: {caseItem.temperature || '—'}°C
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={caseItem.status}
                          size="small"
                          sx={{
                            bgcolor: `${getStatusColor(caseItem.status)}20`,
                            color: getStatusColor(caseItem.status),
                          }}
                        />
                      </TableCell>
                      <TableCell>{caseItem.arrived_at || 'Just now'}</TableCell>
                      <TableCell>
                        <IconButton size="small" color="primary" onClick={() => handleOpenDialog(caseItem)}>
                          <EditIcon />
                        </IconButton>
                        <IconButton size="small" color="error" onClick={() => handleDelete(caseItem.id, caseItem.patient_name)}>
                          <DeleteIcon />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>

      {/* Add/Edit Dialog */}
      <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="md" fullWidth>
        <DialogTitle>
          {editingCase ? 'Edit Emergency Case' : 'New Emergency Case'}
        </DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 2 }}>
            <Grid container spacing={2}>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Patient Name"
                  value={formData.patient_name}
                  onChange={(e) => setFormData({ ...formData, patient_name: e.target.value })}
                  required
                />
              </Grid>
              <Grid item xs={6} md={3}>
                <TextField
                  fullWidth
                  type="number"
                  label="Age"
                  value={formData.age}
                  onChange={(e) => setFormData({ ...formData, age: e.target.value })}
                />
              </Grid>
              <Grid item xs={6} md={3}>
                <FormControl fullWidth>
                  <InputLabel>Gender</InputLabel>
                  <Select
                    value={formData.gender}
                    label="Gender"
                    onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                  >
                    <MenuItem value="Male">Male</MenuItem>
                    <MenuItem value="Female">Female</MenuItem>
                    <MenuItem value="Other">Other</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} md={4}>
                <FormControl fullWidth>
                  <InputLabel>Triage Level</InputLabel>
                  <Select
                    value={formData.triage_level}
                    label="Triage Level"
                    onChange={(e) => setFormData({ ...formData, triage_level: e.target.value })}
                  >
                    <MenuItem value="critical">Critical (Red)</MenuItem>
                    <MenuItem value="urgent">Urgent (Yellow)</MenuItem>
                    <MenuItem value="stable">Stable (Green)</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} md={4}>
                <FormControl fullWidth>
                  <InputLabel>Status</InputLabel>
                  <Select
                    value={formData.status}
                    label="Status"
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                  >
                    <MenuItem value="waiting">Waiting</MenuItem>
                    <MenuItem value="in-treatment">In Treatment</MenuItem>
                    <MenuItem value="admitted">Admitted</MenuItem>
                    <MenuItem value="discharged">Discharged</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Chief Complaint / Symptoms"
                  multiline
                  rows={2}
                  value={formData.chief_complaint}
                  onChange={(e) => setFormData({ ...formData, chief_complaint: e.target.value })}
                  required
                />
              </Grid>
              <Grid item xs={12}>
                <Typography variant="subtitle2" sx={{ mb: 1 }}>Vital Signs</Typography>
              </Grid>
              <Grid item xs={12} md={4}>
                <TextField
                  fullWidth
                  label="Blood Pressure"
                  placeholder="120/80"
                  value={formData.blood_pressure}
                  onChange={(e) => setFormData({ ...formData, blood_pressure: e.target.value })}
                />
              </Grid>
              <Grid item xs={12} md={4}>
                <TextField
                  fullWidth
                  label="Pulse (bpm)"
                  placeholder="72"
                  value={formData.pulse}
                  onChange={(e) => setFormData({ ...formData, pulse: e.target.value })}
                />
              </Grid>
              <Grid item xs={12} md={4}>
                <TextField
                  fullWidth
                  label="Temperature (°C)"
                  placeholder="37.0"
                  value={formData.temperature}
                  onChange={(e) => setFormData({ ...formData, temperature: e.target.value })}
                />
              </Grid>
            </Grid>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog}>Cancel</Button>
          <Button variant="contained" onClick={handleSubmit}>
            {editingCase ? 'Update' : 'Create'} Case
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default EmergencyCaseList;