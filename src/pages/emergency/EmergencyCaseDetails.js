import React, { useState, useEffect } from 'react';
import {
  Box,
  Paper,
  Typography,
  Grid,
  Card,
  CardContent,
  Divider,
  CircularProgress,
  Chip,
  Button,
  IconButton,
  Tooltip,
  Alert,
} from '@mui/material';
import {
  ArrowBack as ArrowBackIcon,
  Edit as EditIcon,
  Print as PrintIcon,
  LocalHospital as HospitalIcon,
  Person as PersonIcon,
  Phone as PhoneIcon,
  AccessTime as TimeIcon,
  Warning as WarningIcon,
  Favorite as HeartIcon,
  Air as LungIcon,
  Thermostat as TempIcon,
  MonitorHeart as BloodPressureIcon,
  MedicalServices as TreatmentIcon,
  Description as NotesIcon,
} from '@mui/icons-material';
import { useNavigate, useParams } from 'react-router-dom';
import { emergencyService } from '../../services/api';
import { toast } from 'react-toastify';
import { format } from 'date-fns';

const triageColors = {
  red: '#f44336',
  yellow: '#ff9800',
  green: '#4caf50',
  black: '#9e9e9e',
};

const triageLabels = {
  red: 'Red - Immediate',
  yellow: 'Yellow - Urgent',
  green: 'Green - Minor',
  black: 'Black - Deceased',
};

const statusColors = {
  admitted: '#2196f3',
  treated: '#4caf50',
  referred: '#ff9800',
  discharged: '#9c27b0',
  deceased: '#f44336',
};

const statusLabels = {
  admitted: 'Admitted',
  treated: 'Treated',
  referred: 'Referred',
  discharged: 'Discharged',
  deceased: 'Deceased',
};

const arrivalModeLabels = {
  ambulance: 'Ambulance',
  walk_in: 'Walk In',
  police: 'Police',
  other: 'Other',
};

export default function EmergencyCaseDetails() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [emergencyCase, setEmergencyCase] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCase();
  }, [id]);

  const fetchCase = async () => {
    try {
      const response = await emergencyService.getCaseById(id);
      setEmergencyCase(response.data.data);
    } catch (error) {
      console.error('Failed to fetch emergency case:', error);
      toast.error('Failed to load emergency case details');
      navigate('/emergency/cases');
    } finally {
      setLoading(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const getTriageChip = (triage) => {
    return (
      <Chip
        label={triageLabels[triage] || triage}
        size="medium"
        sx={{ bgcolor: `${triageColors[triage]}20`, color: triageColors[triage], fontWeight: 600, fontSize: '1rem' }}
      />
    );
  };

  const getStatusChip = (status) => {
    return (
      <Chip
        label={statusLabels[status] || status}
        size="medium"
        sx={{ bgcolor: `${statusColors[status]}20`, color: statusColors[status], fontWeight: 600, fontSize: '1rem' }}
      />
    );
  };

  const VitalSignCard = ({ icon, label, value, unit }) => (
    <Card sx={{ textAlign: 'center', height: '100%' }}>
      <CardContent>
        {icon}
        <Typography variant="h4" fontWeight="600" color="primary" sx={{ my: 1 }}>
          {value || '—'}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          {label}
        </Typography>
        {unit && <Typography variant="caption" color="text.secondary">{unit}</Typography>}
      </CardContent>
    </Card>
  );

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
        <CircularProgress />
      </Box>
    );
  }

  if (!emergencyCase) return null;

  const vitalSigns = emergencyCase.vital_signs || {};

  return (
    <Box sx={{ '@media print': { margin: 0, padding: 0 } }}>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3, '@media print': { display: 'none' } }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <IconButton onClick={() => navigate('/emergency/cases')}>
            <ArrowBackIcon />
          </IconButton>
          <Typography variant="h4" fontWeight="600">
            Emergency Case Details
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Tooltip title="Print">
            <IconButton onClick={handlePrint} color="primary">
              <PrintIcon />
            </IconButton>
          </Tooltip>
          <Tooltip title="Edit">
            <IconButton onClick={() => navigate(`/emergency/cases/${id}/edit`)} color="primary">
              <EditIcon />
            </IconButton>
          </Tooltip>
        </Box>
      </Box>

      {/* Case Header */}
      <Paper sx={{ p: 3, mb: 3 }}>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} md={6}>
            <Typography variant="h5" fontWeight="600">
              {emergencyCase.case_number}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Recorded on {format(new Date(emergencyCase.created_at), 'MMMM dd, yyyy HH:mm')}
            </Typography>
          </Grid>
          <Grid item xs={12} md={6}>
            <Box sx={{ display: 'flex', gap: 2, justifyContent: 'flex-end', flexWrap: 'wrap' }}>
              {getTriageChip(emergencyCase.triage_category)}
              {getStatusChip(emergencyCase.status)}
            </Box>
          </Grid>
        </Grid>
      </Paper>

      {/* Patient Information */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="h6" fontWeight="600" gutterBottom>
            <PersonIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
            Patient Information
          </Typography>
          <Divider sx={{ mb: 2 }} />
          <Grid container spacing={2}>
            <Grid item xs={12} md={4}>
              <Typography variant="body2" color="text.secondary">Name</Typography>
              <Typography variant="body1" fontWeight={500}>
                {emergencyCase.patient_name || `${emergencyCase.patient?.first_name || ''} ${emergencyCase.patient?.last_name || ''}` || 'Unknown'}
              </Typography>
            </Grid>
            <Grid item xs={12} md={2}>
              <Typography variant="body2" color="text.secondary">Age</Typography>
              <Typography variant="body1" fontWeight={500}>
                {emergencyCase.age || 'N/A'} years
              </Typography>
            </Grid>
            <Grid item xs={12} md={2}>
              <Typography variant="body2" color="text.secondary">Gender</Typography>
              <Typography variant="body1" fontWeight={500}>
                {emergencyCase.gender ? emergencyCase.gender.charAt(0).toUpperCase() + emergencyCase.gender.slice(1) : 'N/A'}
              </Typography>
            </Grid>
            <Grid item xs={12} md={4}>
              <Typography variant="body2" color="text.secondary">
                <PhoneIcon sx={{ fontSize: 16, mr: 0.5, verticalAlign: 'middle' }} />
                Contact
              </Typography>
              <Typography variant="body1" fontWeight={500}>
                {emergencyCase.contact_number || 'N/A'}
              </Typography>
            </Grid>
            <Grid item xs={12} md={4}>
              <Typography variant="body2" color="text.secondary">Brought By</Typography>
              <Typography variant="body1" fontWeight={500}>
                {emergencyCase.brought_by || 'N/A'}
              </Typography>
            </Grid>
            <Grid item xs={12} md={4}>
              <Typography variant="body2" color="text.secondary">Relationship</Typography>
              <Typography variant="body1" fontWeight={500}>
                {emergencyCase.relationship || 'N/A'}
              </Typography>
            </Grid>
            <Grid item xs={12} md={4}>
              <Typography variant="body2" color="text.secondary">
                <TimeIcon sx={{ fontSize: 16, mr: 0.5, verticalAlign: 'middle' }} />
                Arrival Time
              </Typography>
              <Typography variant="body1" fontWeight={500}>
                {format(new Date(emergencyCase.arrival_date), 'MMM dd, yyyy HH:mm')}
              </Typography>
            </Grid>
            <Grid item xs={12} md={4}>
              <Typography variant="body2" color="text.secondary">Arrival Mode</Typography>
              <Typography variant="body1" fontWeight={500}>
                {arrivalModeLabels[emergencyCase.arrival_mode] || emergencyCase.arrival_mode}
              </Typography>
            </Grid>
            <Grid item xs={12} md={4}>
              <Typography variant="body2" color="text.secondary">Assigned Doctor</Typography>
              <Typography variant="body1" fontWeight={500}>
                {emergencyCase.doctor ? `Dr. ${emergencyCase.doctor.first_name} ${emergencyCase.doctor.last_name}` : 'Not assigned'}
              </Typography>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* Chief Complaint */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="h6" fontWeight="600" gutterBottom>
            <WarningIcon sx={{ mr: 1, verticalAlign: 'middle', color: '#ff9800' }} />
            Chief Complaint
          </Typography>
          <Divider sx={{ mb: 2 }} />
          <Typography variant="body1">
            {emergencyCase.chief_complaint || 'No chief complaint recorded'}
          </Typography>
        </CardContent>
      </Card>

      {/* Vital Signs */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="h6" fontWeight="600" gutterBottom>
            <HeartIcon sx={{ mr: 1, verticalAlign: 'middle', color: '#f44336' }} />
            Vital Signs
          </Typography>
          <Divider sx={{ mb: 2 }} />
          <Grid container spacing={2}>
            <Grid item xs={6} sm={4} md={2}>
              <VitalSignCard
                icon={<BloodPressureIcon sx={{ fontSize: 40, color: '#1976d2' }} />}
                label="Blood Pressure"
                value={vitalSigns.blood_pressure}
                unit="mmHg"
              />
            </Grid>
            <Grid item xs={6} sm={4} md={2}>
              <VitalSignCard
                icon={<HeartIcon sx={{ fontSize: 40, color: '#f44336' }} />}
                label="Heart Rate"
                value={vitalSigns.heart_rate}
                unit="bpm"
              />
            </Grid>
            <Grid item xs={6} sm={4} md={2}>
              <VitalSignCard
                icon={<LungIcon sx={{ fontSize: 40, color: '#4caf50' }} />}
                label="Respiratory Rate"
                value={vitalSigns.respiratory_rate}
                unit="breaths/min"
              />
            </Grid>
            <Grid item xs={6} sm={4} md={2}>
              <VitalSignCard
                icon={<BloodPressureIcon sx={{ fontSize: 40, color: '#2196f3' }} />}
                label="O2 Saturation"
                value={vitalSigns.oxygen_saturation}
                unit="%"
              />
            </Grid>
            <Grid item xs={6} sm={4} md={2}>
              <VitalSignCard
                icon={<TempIcon sx={{ fontSize: 40, color: '#ff9800' }} />}
                label="Temperature"
                value={vitalSigns.temperature}
                unit="°C"
              />
            </Grid>
          </Grid>
          {!vitalSigns.blood_pressure && !vitalSigns.heart_rate && !vitalSigns.respiratory_rate && 
           !vitalSigns.oxygen_saturation && !vitalSigns.temperature && (
            <Alert severity="info">No vital signs recorded</Alert>
          )}
        </CardContent>
      </Card>

      {/* Treatment & Disposition */}
      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <Typography variant="h6" fontWeight="600" gutterBottom>
                <TreatmentIcon sx={{ mr: 1, verticalAlign: 'middle', color: '#4caf50' }} />
                Treatment Notes
              </Typography>
              <Divider sx={{ mb: 2 }} />
              <Typography variant="body1">
                {emergencyCase.treatment_notes || 'No treatment notes recorded'}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={6}>
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <Typography variant="h6" fontWeight="600" gutterBottom>
                <NotesIcon sx={{ mr: 1, verticalAlign: 'middle', color: '#9c27b0' }} />
                Disposition
              </Typography>
              <Divider sx={{ mb: 2 }} />
              <Typography variant="body1">
                {emergencyCase.disposition || 'No disposition recorded'}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Action Buttons */}
      <Box sx={{ display: 'flex', gap: 2, justifyContent: 'flex-end', mt: 3, '@media print': { display: 'none' } }}>
        <Button variant="outlined" onClick={() => navigate('/emergency/cases')}>
          Back to List
        </Button>
        <Button
          variant="contained"
          startIcon={<EditIcon />}
          onClick={() => navigate(`/emergency/cases/${id}/edit`)}
        >
          Edit Case
        </Button>
      </Box>
    </Box>
  );
}