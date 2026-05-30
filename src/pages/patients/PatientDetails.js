import React, { useState, useEffect } from 'react';
import {
  Box,
  Paper,
  Typography,
  Grid,
  Chip,
  Button,
  Divider,
  CircularProgress,
  Card,
  CardContent,
  Avatar,
  IconButton,
  Tooltip,
} from '@mui/material';
import {
  ArrowBack as ArrowBackIcon,
  Edit as EditIcon,
  Phone as PhoneIcon,
  Email as EmailIcon,
  LocationOn as LocationIcon,
  CalendarToday as CalendarIcon,
  Female as FemaleIcon,
  Male as MaleIcon,
  Person as PersonIcon,
  MedicalServices as MedicalIcon,
  Warning as WarningIcon,
  Medication as MedicationIcon,
  FamilyRestroom as FamilyIcon,
} from '@mui/icons-material';
import { useNavigate, useParams } from 'react-router-dom';
import { patientService } from '../../services/api';
import { toast } from 'react-toastify';

export default function PatientDetails() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [patient, setPatient] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPatient();
  }, [id]);

  const fetchPatient = async () => {
    try {
      const response = await patientService.getById(id);
      setPatient(response.data.data);
    } catch (error) {
      console.error('Failed to fetch patient:', error);
      toast.error('Failed to load patient data');
      navigate('/patients');
    } finally {
      setLoading(false);
    }
  };

  const calculateAge = (dateOfBirth) => {
    if (!dateOfBirth) return 'N/A';
    const today = new Date();
    const birthDate = new Date(dateOfBirth);
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return age;
  };

  const getGenderIcon = (gender) => {
    if (gender === 'male') return <MaleIcon sx={{ color: '#2196f3' }} />;
    if (gender === 'female') return <FemaleIcon sx={{ color: '#e91e63' }} />;
    return <PersonIcon />;
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
        <CircularProgress />
      </Box>
    );
  }

  if (!patient) return null;

  return (
    <Box>
      {/* Header */}
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 3, gap: 2 }}>
        <IconButton onClick={() => navigate('/patients')}>
          <ArrowBackIcon />
        </IconButton>
        <Typography variant="h4" fontWeight="600" sx={{ flexGrow: 1 }}>
          Patient Details
        </Typography>
        <Button
          variant="contained"
          startIcon={<EditIcon />}
          onClick={() => navigate(`/patients/${id}/edit`)}
        >
          Edit Patient
        </Button>
      </Box>

      {/* Profile Card */}
      <Paper sx={{ p: 3, mb: 3 }}>
        <Grid container spacing={3}>
          <Grid item xs={12} md={3} sx={{ textAlign: 'center' }}>
            <Avatar
              sx={{
                width: 120,
                height: 120,
                bgcolor: '#1976d2',
                fontSize: 48,
                margin: '0 auto',
                mb: 2,
              }}
            >
              {patient.first_name?.charAt(0)}{patient.last_name?.charAt(0)}
            </Avatar>
            <Typography variant="h6" fontWeight="600">
              {patient.first_name} {patient.last_name}
            </Typography>
            <Chip
              label={patient.is_active ? 'Active' : 'Inactive'}
              color={patient.is_active ? 'success' : 'error'}
              size="small"
              sx={{ mt: 1 }}
            />
          </Grid>
          <Grid item xs={12} md={9}>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                  {getGenderIcon(patient.gender)}
                  <Typography variant="body2" color="text.secondary">Gender:</Typography>
                  <Typography variant="body2" fontWeight={500}>
                    {patient.gender ? patient.gender.charAt(0).toUpperCase() + patient.gender.slice(1) : 'N/A'}
                  </Typography>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                  <CalendarIcon sx={{ fontSize: 20, color: '#666' }} />
                  <Typography variant="body2" color="text.secondary">Age:</Typography>
                  <Typography variant="body2" fontWeight={500}>
                    {calculateAge(patient.date_of_birth)} years
                  </Typography>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                  <Typography variant="body2" color="text.secondary">Blood Group:</Typography>
                  <Typography variant="body2" fontWeight={500}>
                    {patient.blood_group || 'N/A'}
                  </Typography>
                </Box>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                  <PhoneIcon sx={{ fontSize: 20, color: '#666' }} />
                  <Typography variant="body2" color="text.secondary">Phone:</Typography>
                  <Typography variant="body2" fontWeight={500}>
                    {patient.phone}
                  </Typography>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                  <EmailIcon sx={{ fontSize: 20, color: '#666' }} />
                  <Typography variant="body2" color="text.secondary">Email:</Typography>
                  <Typography variant="body2" fontWeight={500}>
                    {patient.email || 'N/A'}
                  </Typography>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                  <LocationIcon sx={{ fontSize: 20, color: '#666' }} />
                  <Typography variant="body2" color="text.secondary">Location:</Typography>
                  <Typography variant="body2" fontWeight={500}>
                    {[patient.city, patient.state].filter(Boolean).join(', ') || 'N/A'}
                  </Typography>
                </Box>
              </Grid>
            </Grid>
          </Grid>
        </Grid>
      </Paper>

      {/* Address & Emergency Contact */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" fontWeight="600" gutterBottom>
                Address Information
              </Typography>
              <Divider sx={{ mb: 2 }} />
              <Typography variant="body2" color="text.secondary" gutterBottom>
                <strong>Address:</strong> {patient.address || 'N/A'}
              </Typography>
              <Typography variant="body2" color="text.secondary" gutterBottom>
                <strong>City:</strong> {patient.city || 'N/A'}
              </Typography>
              <Typography variant="body2" color="text.secondary" gutterBottom>
                <strong>State:</strong> {patient.state || 'N/A'}
              </Typography>
              <Typography variant="body2" color="text.secondary" gutterBottom>
                <strong>Country:</strong> {patient.country || 'N/A'}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                <strong>Postal Code:</strong> {patient.postal_code || 'N/A'}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" fontWeight="600" gutterBottom>
                Emergency Contact
              </Typography>
              <Divider sx={{ mb: 2 }} />
              <Typography variant="body2" color="text.secondary" gutterBottom>
                <strong>Name:</strong> {patient.emergency_contact_name || 'N/A'}
              </Typography>
              <Typography variant="body2" color="text.secondary" gutterBottom>
                <strong>Phone:</strong> {patient.emergency_contact || 'N/A'}
              </Typography>
              <Typography variant="body2" color="text.secondary" gutterBottom>
                <strong>Marital Status:</strong> {patient.marital_status || 'N/A'}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                <strong>Occupation:</strong> {patient.occupation || 'N/A'}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Medical Information */}
      <Grid container spacing={3}>
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography variant="h6" fontWeight="600" gutterBottom>
                Medical Information
              </Typography>
              <Divider sx={{ mb: 2 }} />
              <Grid container spacing={2}>
                <Grid item xs={12}>
                  <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1 }}>
                    <WarningIcon sx={{ color: '#ff9800', mt: 0.5 }} />
                    <Box>
                      <Typography variant="subtitle2" fontWeight="600">Allergies</Typography>
                      <Typography variant="body2" color="text.secondary">
                        {patient.allergies || 'No known allergies'}
                      </Typography>
                    </Box>
                  </Box>
                </Grid>
                <Grid item xs={12}>
                  <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1 }}>
                    <MedicationIcon sx={{ color: '#4caf50', mt: 0.5 }} />
                    <Box>
                      <Typography variant="subtitle2" fontWeight="600">Current Medications</Typography>
                      <Typography variant="body2" color="text.secondary">
                        {patient.current_medications || 'None reported'}
                      </Typography>
                    </Box>
                  </Box>
                </Grid>
                <Grid item xs={12}>
                  <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1 }}>
                    <FamilyIcon sx={{ color: '#2196f3', mt: 0.5 }} />
                    <Box>
                      <Typography variant="subtitle2" fontWeight="600">Family History</Typography>
                      <Typography variant="body2" color="text.secondary">
                        {patient.family_history || 'No significant family history'}
                      </Typography>
                    </Box>
                  </Box>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
}