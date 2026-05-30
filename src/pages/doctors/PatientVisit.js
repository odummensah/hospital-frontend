import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Grid,
  Avatar,
  Chip,
  Divider,
  Button,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableRow,
  IconButton,
  Alert,
  CircularProgress,
} from '@mui/material';
import {
  ArrowBack as ArrowBackIcon,
  Person as PersonIcon,
  Phone as PhoneIcon,
  Email as EmailIcon,
  CalendarToday as CalendarIcon,
  LocationOn as LocationIcon,
  LocalHospital as WardIcon,
  Bed as BedIcon,
  Science as LabIcon,
  Receipt as PrescriptionIcon,
  History as HistoryIcon,
  Edit as EditIcon,
} from '@mui/icons-material';
import { useAuth } from '../../context/AuthContext';
import { toast } from 'react-toastify';

const PatientVisit = () => {
  const { patientId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [patient, setPatient] = useState(null);
  const [wardAssignment, setWardAssignment] = useState(null);
  const [recentPrescriptions, setRecentPrescriptions] = useState([]);
  const [recentLabTests, setRecentLabTests] = useState([]);

  // Mock patient data (replace with actual API call)
  useEffect(() => {
    // Simulate API call
    setTimeout(() => {
      // Mock patient data
      const mockPatient = {
        id: parseInt(patientId),
        name: getPatientName(parseInt(patientId)),
        age: 45,
        gender: 'Male',
        bloodGroup: 'O+',
        phone: '+1 234-567-8900',
        email: 'patient@example.com',
        address: '123 Main St, Medical District',
        admissionDate: '2024-05-01',
        diagnosis: 'Hypertension',
        allergies: 'Penicillin',
        medicalHistory: 'Previous surgery in 2020',
      };

      // Mock ward assignment
      const mockWardAssignment = {
        ward: {
          id: 101,
          name: 'General Ward',
          type: 'General',
          floor: '2nd Floor',
        },
        bed: {
          id: 205,
          number: '205',
          status: 'occupied',
        },
        admittedSince: '2024-05-01',
        expectedDischarge: '2024-05-10',
        attendingDoctor: 'Dr. Smith',
      };

      // Mock recent prescriptions
      const mockPrescriptions = [
        { id: 1, medicine: 'Amoxicillin', dosage: '500mg', frequency: 'Twice daily', date: '2024-05-01' },
        { id: 2, medicine: 'Lisinopril', dosage: '10mg', frequency: 'Once daily', date: '2024-04-28' },
      ];

      // Mock lab tests
      const mockLabTests = [
        { id: 1, test: 'Complete Blood Count', status: 'completed', date: '2024-04-30', result: 'Normal' },
        { id: 2, test: 'Lipid Profile', status: 'pending', date: '2024-05-02', result: 'Pending' },
      ];

      setPatient(mockPatient);
      setWardAssignment(mockWardAssignment);
      setRecentPrescriptions(mockPrescriptions);
      setRecentLabTests(mockLabTests);
      setLoading(false);
    }, 500);
  }, [patientId]);

  const getPatientName = (id) => {
    const names = {
      1: 'John Doe',
      2: 'Jane Smith',
      3: 'Mike Johnson',
      4: 'Sarah Williams',
      5: 'Robert Brown',
    };
    return names[id] || 'Unknown Patient';
  };

  const handleBack = () => {
    navigate('/dashboard');
  };

  const handleNewPrescription = () => {
    navigate(`/prescriptions/new?patientId=${patientId}`);
    toast.info('Opening new prescription form');
  };

  const handleRequestLabTest = () => {
    navigate(`/lab/tests/new?patientId=${patientId}`);
    toast.info('Opening lab test request form');
  };

  const handleViewMedicalRecords = () => {
    navigate(`/patients/${patientId}`);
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
      {/* Header with Back Button */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
        <IconButton onClick={handleBack} sx={{ bgcolor: '#f0f0f0' }}>
          <ArrowBackIcon />
        </IconButton>
        <Typography variant="h4" sx={{ fontWeight: 700 }}>
          Patient Visit
        </Typography>
        <Chip 
          label={`ID: ${patient?.id}`} 
          variant="outlined" 
          sx={{ ml: 'auto' }}
        />
      </Box>

      {/* Patient Summary Card */}
      <Grid container spacing={3}>
        {/* Patient Information */}
        <Grid item xs={12} md={6}>
          <Card sx={{ borderRadius: 3, height: '100%' }}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
                <Avatar sx={{ width: 64, height: 64, bgcolor: '#1976d2' }}>
                  <PersonIcon sx={{ fontSize: 40 }} />
                </Avatar>
                <Box>
                  <Typography variant="h5" sx={{ fontWeight: 600 }}>
                    {patient?.name}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {patient?.age} years • {patient?.gender} • Blood {patient?.bloodGroup}
                  </Typography>
                </Box>
              </Box>
              <Divider sx={{ mb: 2 }} />
              
              <Grid container spacing={2}>
                <Grid item xs={12}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <PhoneIcon fontSize="small" color="primary" />
                    <Typography variant="body2">{patient?.phone}</Typography>
                  </Box>
                </Grid>
                <Grid item xs={12}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <EmailIcon fontSize="small" color="primary" />
                    <Typography variant="body2">{patient?.email}</Typography>
                  </Box>
                </Grid>
                <Grid item xs={12}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <LocationIcon fontSize="small" color="primary" />
                    <Typography variant="body2">{patient?.address}</Typography>
                  </Box>
                </Grid>
                <Grid item xs={12}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <CalendarIcon fontSize="small" color="primary" />
                    <Typography variant="body2">
                      Admitted: {patient?.admissionDate}
                    </Typography>
                  </Box>
                </Grid>
              </Grid>

              <Divider sx={{ my: 2 }} />

              <Box>
                <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 1 }}>
                  Diagnosis
                </Typography>
                <Chip label={patient?.diagnosis} color="warning" size="small" />
                
                <Typography variant="subtitle2" sx={{ fontWeight: 600, mt: 2, mb: 1 }}>
                  Allergies
                </Typography>
                <Chip label={patient?.allergies} color="error" size="small" />
                
                <Typography variant="subtitle2" sx={{ fontWeight: 600, mt: 2, mb: 1 }}>
                  Medical History
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {patient?.medicalHistory}
                </Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Ward & Bed Information */}
        <Grid item xs={12} md={6}>
          <Card sx={{ borderRadius: 3, height: '100%' }}>
            <CardContent>
              <Typography variant="h6" sx={{ fontWeight: 600, mb: 2, display: 'flex', alignItems: 'center', gap: 1 }}>
                <WardIcon color="primary" /> Admission Details
              </Typography>
              <Divider sx={{ mb: 2 }} />
              
              <TableContainer component={Paper} variant="outlined" sx={{ mb: 2 }}>
                <Table>
                  <TableBody>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 600, bgcolor: '#f8f9fa' }}>Ward Name</TableCell>
                      <TableCell>{wardAssignment?.ward?.name}</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 600, bgcolor: '#f8f9fa' }}>Ward Type</TableCell>
                      <TableCell>{wardAssignment?.ward?.type}</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 600, bgcolor: '#f8f9fa' }}>Floor</TableCell>
                      <TableCell>{wardAssignment?.ward?.floor}</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 600, bgcolor: '#f8f9fa' }}>Bed Number</TableCell>
                      <TableCell>
                        <Chip 
                          icon={<BedIcon />} 
                          label={wardAssignment?.bed?.number} 
                          color="primary" 
                          size="small" 
                        />
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 600, bgcolor: '#f8f9fa' }}>Admitted Since</TableCell>
                      <TableCell>{wardAssignment?.admittedSince}</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 600, bgcolor: '#f8f9fa' }}>Expected Discharge</TableCell>
                      <TableCell>{wardAssignment?.expectedDischarge}</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 600, bgcolor: '#f8f9fa' }}>Attending Doctor</TableCell>
                      <TableCell>{wardAssignment?.attendingDoctor}</TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </TableContainer>

              <Alert severity="info" sx={{ mt: 2 }}>
                Patient is currently in {wardAssignment?.ward?.name} (Bed {wardAssignment?.bed?.number})
              </Alert>
            </CardContent>
          </Card>
        </Grid>

        {/* Recent Prescriptions */}
        <Grid item xs={12} md={6}>
          <Card sx={{ borderRadius: 3 }}>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Typography variant="h6" sx={{ fontWeight: 600, display: 'flex', alignItems: 'center', gap: 1 }}>
                  <PrescriptionIcon color="primary" /> Recent Prescriptions
                </Typography>
                <Button size="small" startIcon={<EditIcon />} onClick={handleNewPrescription}>
                  New
                </Button>
              </Box>
              <Divider sx={{ mb: 2 }} />
              
              {recentPrescriptions.length > 0 ? (
                recentPrescriptions.map((pres, idx) => (
                  <Box key={pres.id} sx={{ mb: 2 }}>
                    <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                      {pres.medicine} - {pres.dosage}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {pres.frequency} | Prescribed: {pres.date}
                    </Typography>
                    {idx < recentPrescriptions.length - 1 && <Divider sx={{ mt: 2 }} />}
                  </Box>
                ))
              ) : (
                <Typography variant="body2" color="text.secondary">
                  No recent prescriptions
                </Typography>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Recent Lab Tests */}
        <Grid item xs={12} md={6}>
          <Card sx={{ borderRadius: 3 }}>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Typography variant="h6" sx={{ fontWeight: 600, display: 'flex', alignItems: 'center', gap: 1 }}>
                  <LabIcon color="primary" /> Lab Tests
                </Typography>
                <Button size="small" startIcon={<EditIcon />} onClick={handleRequestLabTest}>
                  Request
                </Button>
              </Box>
              <Divider sx={{ mb: 2 }} />
              
              {recentLabTests.length > 0 ? (
                recentLabTests.map((test, idx) => (
                  <Box key={test.id} sx={{ mb: 2 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                        {test.test}
                      </Typography>
                      <Chip 
                        label={test.status} 
                        size="small" 
                        color={test.status === 'completed' ? 'success' : 'warning'}
                      />
                    </Box>
                    <Typography variant="caption" color="text.secondary">
                      Requested: {test.date} | Result: {test.result}
                    </Typography>
                    {idx < recentLabTests.length - 1 && <Divider sx={{ mt: 2 }} />}
                  </Box>
                ))
              ) : (
                <Typography variant="body2" color="text.secondary">
                  No lab tests requested
                </Typography>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Quick Actions */}
        <Grid item xs={12}>
          <Card sx={{ borderRadius: 3, bgcolor: '#f8f9fa' }}>
            <CardContent>
              <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
                Quick Actions
              </Typography>
              <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                <Button variant="contained" startIcon={<PrescriptionIcon />} onClick={handleNewPrescription}>
                  Write Prescription
                </Button>
                <Button variant="outlined" startIcon={<LabIcon />} onClick={handleRequestLabTest}>
                  Request Lab Test
                </Button>
                <Button variant="outlined" startIcon={<HistoryIcon />} onClick={handleViewMedicalRecords}>
                  Full Medical History
                </Button>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default PatientVisit;