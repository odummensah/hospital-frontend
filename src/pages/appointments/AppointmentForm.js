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
import { appointmentService, patientService, doctorService } from '../../services/api';
import { toast } from 'react-toastify';
import { format } from 'date-fns';

const statusOptions = [
  { value: 'scheduled', label: 'Scheduled' },
  { value: 'confirmed', label: 'Confirmed' },
  { value: 'in-progress', label: 'In Progress' },
  { value: 'completed', label: 'Completed' },
  { value: 'cancelled', label: 'Cancelled' },
  { value: 'no-show', label: 'No Show' },
];

export default function AppointmentForm() {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditMode = !!id;
  
  const [formData, setFormData] = useState({
    patient_id: '',
    doctor_id: '',
    appointment_date: '',
    appointment_time: '',
    reason: '',
    status: 'scheduled',
    notes: '',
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
      fetchAppointment();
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

  const fetchAppointment = async () => {
    try {
      const response = await appointmentService.getById(id);
      const appointment = response.data.data;
      setFormData({
        patient_id: appointment.patient_id || '',
        doctor_id: appointment.doctor_id || '',
        appointment_date: appointment.appointment_date || '',
        appointment_time: appointment.appointment_time || '',
        reason: appointment.reason || '',
        status: appointment.status || 'scheduled',
        notes: appointment.notes || '',
      });
    } catch (error) {
      console.error('Failed to fetch appointment:', error);
      toast.error('Failed to load appointment data');
      navigate('/appointments');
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

  const validateForm = () => {
    const newErrors = {};
    if (!formData.patient_id) newErrors.patient_id = 'Patient is required';
    if (!formData.doctor_id) newErrors.doctor_id = 'Doctor is required';
    if (!formData.appointment_date) newErrors.appointment_date = 'Appointment date is required';
    if (!formData.appointment_time) newErrors.appointment_time = 'Appointment time is required';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setLoading(true);
    try {
      if (isEditMode) {
        await appointmentService.update(id, formData);
        toast.success('Appointment updated successfully');
      } else {
        await appointmentService.create(formData);
        toast.success('Appointment booked successfully');
      }
      navigate('/appointments');
    } catch (error) {
      console.error('Failed to save appointment:', error);
      const message = error.response?.data?.message || 'Failed to save appointment';
      toast.error(message);
      if (error.response?.data?.errors) {
        const apiErrors = {};
        error.response.data.errors.forEach(err => {
          apiErrors[err.path] = err.msg;
        });
        setErrors(apiErrors);
      }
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
        {isEditMode ? 'Edit Appointment' : 'Book New Appointment'}
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        {isEditMode ? 'Update appointment details' : 'Schedule a new appointment for a patient'}
      </Typography>

      <form onSubmit={handleSubmit}>
        <Paper sx={{ p: 3, mb: 3 }}>
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <FormControl fullWidth required error={!!errors.patient_id}>
                <InputLabel>Patient</InputLabel>
                <Select
                  name="patient_id"
                  value={formData.patient_id}
                  onChange={handleChange}
                  label="Patient"
                >
                  {patients.map(patient => (
                    <MenuItem key={patient.patient_id} value={patient.patient_id}>
                      {patient.first_name} {patient.last_name} - {patient.phone}
                    </MenuItem>
                  ))}
                </Select>
                {errors.patient_id && <FormHelperText>{errors.patient_id}</FormHelperText>}
              </FormControl>
            </Grid>

            <Grid item xs={12} md={6}>
              <FormControl fullWidth required error={!!errors.doctor_id}>
                <InputLabel>Doctor</InputLabel>
                <Select
                  name="doctor_id"
                  value={formData.doctor_id}
                  onChange={handleChange}
                  label="Doctor"
                >
                  {doctors.map(doctor => (
                    <MenuItem key={doctor.doctor_id} value={doctor.doctor_id}>
                      Dr. {doctor.first_name} {doctor.last_name} - {doctor.specialization}
                    </MenuItem>
                  ))}
                </Select>
                {errors.doctor_id && <FormHelperText>{errors.doctor_id}</FormHelperText>}
              </FormControl>
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Appointment Date"
                name="appointment_date"
                type="date"
                value={formData.appointment_date}
                onChange={handleChange}
                error={!!errors.appointment_date}
                helperText={errors.appointment_date}
                InputLabelProps={{ shrink: true }}
                required
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Appointment Time"
                name="appointment_time"
                type="time"
                value={formData.appointment_time}
                onChange={handleChange}
                error={!!errors.appointment_time}
                helperText={errors.appointment_time}
                InputLabelProps={{ shrink: true }}
                required
              />
            </Grid>

            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Reason for Visit"
                name="reason"
                value={formData.reason}
                onChange={handleChange}
                multiline
                rows={3}
                placeholder="Describe the reason for the appointment"
              />
            </Grid>

            {isEditMode && (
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
            )}

            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Additional Notes"
                name="notes"
                value={formData.notes}
                onChange={handleChange}
                multiline
                rows={2}
              />
            </Grid>
          </Grid>
        </Paper>

        <Box sx={{ display: 'flex', gap: 2, justifyContent: 'flex-end' }}>
          <Button variant="outlined" onClick={() => navigate('/appointments')}>
            Cancel
          </Button>
          <Button type="submit" variant="contained" disabled={loading}>
            {loading ? <CircularProgress size={24} /> : (isEditMode ? 'Update Appointment' : 'Book Appointment')}
          </Button>
        </Box>
      </form>
    </Box>
  );
}