import React, { useState, useEffect } from 'react';
import {
  Box,
  Paper,
  Typography,
  TextField,
  Button,
  Grid,
  MenuItem,
  FormControl,
  InputLabel,
  Select,
  FormHelperText,
  CircularProgress,
  Alert,
} from '@mui/material';
import { useNavigate, useParams } from 'react-router-dom';
import { emergencyService, patientService, doctorService } from '../../services/api';
import { toast } from 'react-toastify';

const triageOptions = [
  { value: 'red', label: 'Red - Immediate (Life threatening)', color: '#f44336' },
  { value: 'yellow', label: 'Yellow - Urgent (Serious but stable)', color: '#ff9800' },
  { value: 'green', label: 'Green - Minor (Walking wounded)', color: '#4caf50' },
  { value: 'black', label: 'Black - Deceased', color: '#9e9e9e' },
];

const arrivalModes = [
  { value: 'ambulance', label: 'Ambulance' },
  { value: 'walk_in', label: 'Walk In' },
  { value: 'police', label: 'Police' },
  { value: 'other', label: 'Other' },
];

const statusOptions = [
  { value: 'admitted', label: 'Admitted' },
  { value: 'treated', label: 'Treated' },
  { value: 'referred', label: 'Referred' },
  { value: 'discharged', label: 'Discharged' },
  { value: 'deceased', label: 'Deceased' },
];

export default function EmergencyCaseForm() {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditMode = !!id;
  
  const [formData, setFormData] = useState({
    patient_id: '',
    patient_name: '',
    age: '',
    gender: '',
    contact_number: '',
    brought_by: '',
    relationship: '',
    arrival_mode: 'walk_in',
    arrival_date: new Date().toISOString().slice(0, 16),
    triage_category: 'green',
    chief_complaint: '',
    vital_signs: {
      blood_pressure: '',
      heart_rate: '',
      respiratory_rate: '',
      oxygen_saturation: '',
      temperature: '',
    },
    assigned_doctor: '',
    status: 'treated',
    treatment_notes: '',
    disposition: '',
  });
  
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(isEditMode);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    fetchPatients();
    fetchDoctors();
    if (isEditMode) {
      fetchCase();
    }
  }, [id]);

  const fetchPatients = async () => {
    try {
      const response = await patientService.getAll({ limit: 100 });
      setPatients(response.data.data);
    } catch (error) {
      console.error('Failed to fetch patients:', error);
    }
  };

  const fetchDoctors = async () => {
    try {
      const response = await doctorService.getAll();
      setDoctors(response.data.data);
    } catch (error) {
      console.error('Failed to fetch doctors:', error);
    }
  };

  const fetchCase = async () => {
    try {
      const response = await emergencyService.getCaseById(id);
      const emergencyCase = response.data.data;
      setFormData({
        patient_id: emergencyCase.patient_id || '',
        patient_name: emergencyCase.patient_name || '',
        age: emergencyCase.age || '',
        gender: emergencyCase.gender || '',
        contact_number: emergencyCase.contact_number || '',
        brought_by: emergencyCase.brought_by || '',
        relationship: emergencyCase.relationship || '',
        arrival_mode: emergencyCase.arrival_mode || 'walk_in',
        arrival_date: emergencyCase.arrival_date ? new Date(emergencyCase.arrival_date).toISOString().slice(0, 16) : '',
        triage_category: emergencyCase.triage_category || 'green',
        chief_complaint: emergencyCase.chief_complaint || '',
        vital_signs: emergencyCase.vital_signs || {
          blood_pressure: '',
          heart_rate: '',
          respiratory_rate: '',
          oxygen_saturation: '',
          temperature: '',
        },
        assigned_doctor: emergencyCase.assigned_doctor || '',
        status: emergencyCase.status || 'treated',
        treatment_notes: emergencyCase.treatment_notes || '',
        disposition: emergencyCase.disposition || '',
      });
    } catch (error) {
      console.error('Failed to fetch emergency case:', error);
      toast.error('Failed to load emergency case data');
      navigate('/emergency/cases');
    } finally {
      setFetchLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handleVitalChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      vital_signs: { ...prev.vital_signs, [name]: value },
    }));
  };

  const handlePatientSelect = (e) => {
    const patientId = e.target.value;
    const selectedPatient = patients.find(p => p.patient_id === parseInt(patientId));
    
    if (selectedPatient) {
      setFormData(prev => ({
        ...prev,
        patient_id: patientId,
        patient_name: `${selectedPatient.first_name} ${selectedPatient.last_name}`,
        age: selectedPatient.getAge ? selectedPatient.getAge() : '',
        gender: selectedPatient.gender || '',
        contact_number: selectedPatient.phone || '',
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        patient_id: patientId,
        patient_name: '',
        age: '',
        gender: '',
        contact_number: '',
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.chief_complaint) newErrors.chief_complaint = 'Chief complaint is required';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setLoading(true);
    try {
      const submitData = {
        ...formData,
        patient_id: formData.patient_id || null,
        age: formData.age ? parseInt(formData.age) : null,
      };
      
      if (isEditMode) {
        await emergencyService.updateCase(id, submitData);
        toast.success('Emergency case updated successfully');
      } else {
        await emergencyService.createCase(submitData);
        toast.success('Emergency case recorded successfully');
      }
      navigate('/emergency/cases');
    } catch (error) {
      console.error('Failed to save emergency case:', error);
      const message = error.response?.data?.message || 'Failed to save emergency case';
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  if (fetchLoading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box>
      <Typography variant="h4" fontWeight="600" gutterBottom>
        {isEditMode ? 'Edit Emergency Case' : 'New Emergency Case'}
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        {isEditMode ? 'Update emergency case information' : 'Record a new emergency case'}
      </Typography>

      <form onSubmit={handleSubmit}>
        {/* Patient Information */}
        <Paper sx={{ p: 3, mb: 3 }}>
          <Typography variant="h6" fontWeight="600" sx={{ mb: 2 }}>
            Patient Information
          </Typography>
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <FormControl fullWidth>
                <InputLabel>Existing Patient (Optional)</InputLabel>
                <Select
                  value={formData.patient_id}
                  onChange={handlePatientSelect}
                  label="Existing Patient (Optional)"
                >
                  <MenuItem value="">New Patient (Enter details below)</MenuItem>
                  {patients.map(patient => (
                    <MenuItem key={patient.patient_id} value={patient.patient_id}>
                      {patient.first_name} {patient.last_name} - {patient.phone}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Patient Name"
                name="patient_name"
                value={formData.patient_name}
                onChange={handleChange}
                placeholder="If not an existing patient"
              />
            </Grid>

            <Grid item xs={12} md={3}>
              <TextField
                fullWidth
                label="Age"
                name="age"
                type="number"
                value={formData.age}
                onChange={handleChange}
              />
            </Grid>

            <Grid item xs={12} md={3}>
              <FormControl fullWidth>
                <InputLabel>Gender</InputLabel>
                <Select
                  name="gender"
                  value={formData.gender}
                  onChange={handleChange}
                  label="Gender"
                >
                  <MenuItem value="">None</MenuItem>
                  <MenuItem value="male">Male</MenuItem>
                  <MenuItem value="female">Female</MenuItem>
                  <MenuItem value="other">Other</MenuItem>
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12} md={3}>
              <TextField
                fullWidth
                label="Contact Number"
                name="contact_number"
                value={formData.contact_number}
                onChange={handleChange}
              />
            </Grid>

            <Grid item xs={12} md={3}>
              <TextField
                fullWidth
                label="Brought By"
                name="brought_by"
                value={formData.brought_by}
                onChange={handleChange}
                placeholder="Name of person who brought the patient"
              />
            </Grid>

            <Grid item xs={12} md={3}>
              <TextField
                fullWidth
                label="Relationship"
                name="relationship"
                value={formData.relationship}
                onChange={handleChange}
              />
            </Grid>

            <Grid item xs={12} md={3}>
              <FormControl fullWidth>
                <InputLabel>Arrival Mode</InputLabel>
                <Select
                  name="arrival_mode"
                  value={formData.arrival_mode}
                  onChange={handleChange}
                  label="Arrival Mode"
                >
                  {arrivalModes.map(mode => (
                    <MenuItem key={mode.value} value={mode.value}>
                      {mode.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12} md={3}>
              <TextField
                fullWidth
                label="Arrival Date & Time"
                name="arrival_date"
                type="datetime-local"
                value={formData.arrival_date}
                onChange={handleChange}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
          </Grid>
        </Paper>

        {/* Triage & Medical Information */}
        <Paper sx={{ p: 3, mb: 3 }}>
          <Typography variant="h6" fontWeight="600" sx={{ mb: 2 }}>
            Triage & Medical Information
          </Typography>
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <FormControl fullWidth>
                <InputLabel>Triage Category</InputLabel>
                <Select
                  name="triage_category"
                  value={formData.triage_category}
                  onChange={handleChange}
                  label="Triage Category"
                >
                  {triageOptions.map(option => (
                    <MenuItem key={option.value} value={option.value}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Box sx={{ width: 12, height: 12, borderRadius: '50%', bgcolor: option.color }} />
                        {option.label}
                      </Box>
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12} md={6}>
              <FormControl fullWidth>
                <InputLabel>Assigned Doctor</InputLabel>
                <Select
                  name="assigned_doctor"
                  value={formData.assigned_doctor}
                  onChange={handleChange}
                  label="Assigned Doctor"
                >
                  <MenuItem value="">None</MenuItem>
                  {doctors.map(doctor => (
                    <MenuItem key={doctor.doctor_id} value={doctor.doctor_id}>
                      Dr. {doctor.first_name} {doctor.last_name} - {doctor.specialization}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Chief Complaint"
                name="chief_complaint"
                value={formData.chief_complaint}
                onChange={handleChange}
                multiline
                rows={2}
                placeholder="Primary reason for emergency visit"
                required
                error={!!errors.chief_complaint}
                helperText={errors.chief_complaint}
              />
            </Grid>
          </Grid>
        </Paper>

        {/* Vital Signs */}
        <Paper sx={{ p: 3, mb: 3 }}>
          <Typography variant="h6" fontWeight="600" sx={{ mb: 2 }}>
            Vital Signs
          </Typography>
          <Grid container spacing={3}>
            <Grid item xs={12} md={3}>
              <TextField
                fullWidth
                label="Blood Pressure"
                name="blood_pressure"
                value={formData.vital_signs.blood_pressure}
                onChange={handleVitalChange}
                placeholder="e.g., 120/80"
              />
            </Grid>
            <Grid item xs={12} md={3}>
              <TextField
                fullWidth
                label="Heart Rate"
                name="heart_rate"
                type="number"
                value={formData.vital_signs.heart_rate}
                onChange={handleVitalChange}
                placeholder="bpm"
              />
            </Grid>
            <Grid item xs={12} md={3}>
              <TextField
                fullWidth
                label="Respiratory Rate"
                name="respiratory_rate"
                type="number"
                value={formData.vital_signs.respiratory_rate}
                onChange={handleVitalChange}
                placeholder="breaths/min"
              />
            </Grid>
            <Grid item xs={12} md={3}>
              <TextField
                fullWidth
                label="Oxygen Saturation"
                name="oxygen_saturation"
                type="number"
                value={formData.vital_signs.oxygen_saturation}
                onChange={handleVitalChange}
                placeholder="%"
              />
            </Grid>
            <Grid item xs={12} md={3}>
              <TextField
                fullWidth
                label="Temperature"
                name="temperature"
                type="number"
                value={formData.vital_signs.temperature}
                onChange={handleVitalChange}
                placeholder="°C"
              />
            </Grid>
          </Grid>
        </Paper>

        {/* Treatment & Disposition */}
        <Paper sx={{ p: 3, mb: 3 }}>
          <Typography variant="h6" fontWeight="600" sx={{ mb: 2 }}>
            Treatment & Disposition
          </Typography>
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <FormControl fullWidth>
                <InputLabel>Status</InputLabel>
                <Select
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                  label="Status"
                >
                  {statusOptions.map(option => (
                    <MenuItem key={option.value} value={option.value}>
                      {option.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Treatment Notes"
                name="treatment_notes"
                value={formData.treatment_notes}
                onChange={handleChange}
                multiline
                rows={3}
                placeholder="Describe treatment provided"
              />
            </Grid>

            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Disposition"
                name="disposition"
                value={formData.disposition}
                onChange={handleChange}
                multiline
                rows={2}
                placeholder="Outcome, referral notes, discharge instructions"
              />
            </Grid>
          </Grid>
        </Paper>

        <Box sx={{ display: 'flex', gap: 2, justifyContent: 'flex-end' }}>
          <Button variant="outlined" onClick={() => navigate('/emergency/cases')}>
            Cancel
          </Button>
          <Button type="submit" variant="contained" disabled={loading}>
            {loading ? <CircularProgress size={24} /> : (isEditMode ? 'Update Case' : 'Save Case')}
          </Button>
        </Box>
      </form>
    </Box>
  );
}