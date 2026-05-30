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
  IconButton,
  Divider,
  Card,
  CardContent,
  Alert,
} from '@mui/material';
import {
  Add as AddIcon,
  Delete as DeleteIcon,
  MedicalServices as MedicineIcon,
} from '@mui/icons-material';
import { useNavigate, useParams } from 'react-router-dom';
import { prescriptionService, patientService, doctorService, medicineService } from '../../services/api';
import { toast } from 'react-toastify';

export default function PrescriptionForm() {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditMode = !!id;
  
  const [formData, setFormData] = useState({
    patient_id: '',
    doctor_id: '',
    diagnosis: '',
    notes: '',
    items: [],
  });
  
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [medicines, setMedicines] = useState([]);
  const [loading, setLoading] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(isEditMode);
  const [errors, setErrors] = useState({});
  const [newItem, setNewItem] = useState({
    medicine_id: '',
    dosage: '',
    frequency: '',
    duration: '',
    instructions: '',
    quantity: 1,
  });

  useEffect(() => {
    fetchPatients();
    fetchDoctors();
    fetchMedicines();
    if (isEditMode) {
      fetchPrescription();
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

  const fetchMedicines = async () => {
    try {
      const response = await medicineService.getAll();
      setMedicines(response.data.data);
    } catch (error) {
      console.error('Failed to fetch medicines:', error);
    }
  };

  const fetchPrescription = async () => {
    try {
      const response = await prescriptionService.getById(id);
      const pres = response.data.data;
      setFormData({
        patient_id: pres.patient_id || '',
        doctor_id: pres.doctor_id || '',
        diagnosis: pres.diagnosis || '',
        notes: pres.notes || '',
        items: pres.items || [],
      });
    } catch (error) {
      console.error('Failed to fetch prescription:', error);
      toast.error('Failed to load prescription data');
      navigate('/prescriptions');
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

  const handleItemChange = (e) => {
    const { name, value } = e.target;
    setNewItem(prev => ({ ...prev, [name]: value }));
  };

  const addItem = () => {
    if (!newItem.medicine_id) {
      toast.error('Please select a medicine');
      return;
    }
    if (!newItem.dosage) {
      toast.error('Please enter dosage');
      return;
    }
    if (!newItem.frequency) {
      toast.error('Please enter frequency');
      return;
    }
    
    const selectedMedicine = medicines.find(m => m.medicine_id === parseInt(newItem.medicine_id));
    
    setFormData(prev => ({
      ...prev,
      items: [...prev.items, {
        ...newItem,
        medicine_id: parseInt(newItem.medicine_id),
        medicine_name: selectedMedicine?.medicine_name,
      }],
    }));
    
    setNewItem({
      medicine_id: '',
      dosage: '',
      frequency: '',
      duration: '',
      instructions: '',
      quantity: 1,
    });
  };

  const removeItem = (index) => {
    setFormData(prev => ({
      ...prev,
      items: prev.items.filter((_, i) => i !== index),
    }));
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.patient_id) newErrors.patient_id = 'Patient is required';
    if (!formData.doctor_id) newErrors.doctor_id = 'Doctor is required';
    if (formData.items.length === 0) newErrors.items = 'At least one medicine is required';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setLoading(true);
    try {
      const submitData = {
        patient_id: formData.patient_id,
        doctor_id: formData.doctor_id,
        diagnosis: formData.diagnosis,
        notes: formData.notes,
        items: formData.items.map(item => ({
          medicine_id: item.medicine_id,
          dosage: item.dosage,
          frequency: item.frequency,
          duration: item.duration,
          instructions: item.instructions,
          quantity: item.quantity,
        })),
      };
      
      if (isEditMode) {
        await prescriptionService.update(id, submitData);
        toast.success('Prescription updated successfully');
      } else {
        await prescriptionService.create(submitData);
        toast.success('Prescription created successfully');
      }
      navigate('/prescriptions');
    } catch (error) {
      console.error('Failed to save prescription:', error);
      const message = error.response?.data?.message || 'Failed to save prescription';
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
        {isEditMode ? 'Edit Prescription' : 'New Prescription'}
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        {isEditMode ? 'Update prescription details' : 'Create a new prescription for a patient'}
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

            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Diagnosis"
                name="diagnosis"
                value={formData.diagnosis}
                onChange={handleChange}
                multiline
                rows={2}
                placeholder="Describe the diagnosis"
              />
            </Grid>

            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Notes"
                name="notes"
                value={formData.notes}
                onChange={handleChange}
                multiline
                rows={2}
                placeholder="Additional notes or instructions"
              />
            </Grid>
          </Grid>
        </Paper>

        {/* Medicines Section */}
        <Paper sx={{ p: 3, mb: 3 }}>
          <Typography variant="h6" fontWeight="600" sx={{ mb: 2 }}>
            Prescribed Medicines
          </Typography>
          
          {errors.items && (
            <Alert severity="error" sx={{ mb: 2 }}>{errors.items}</Alert>
          )}
          
          {/* Add Medicine Form */}
          <Grid container spacing={2} sx={{ mb: 3 }}>
            <Grid item xs={12} md={3}>
              <FormControl fullWidth size="small">
                <InputLabel>Medicine</InputLabel>
                <Select
                  name="medicine_id"
                  value={newItem.medicine_id}
                  onChange={handleItemChange}
                  label="Medicine"
                >
                  {medicines.map(medicine => (
                    <MenuItem key={medicine.medicine_id} value={medicine.medicine_id}>
                      {medicine.medicine_name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} md={2}>
              <TextField
                fullWidth
                size="small"
                label="Dosage"
                name="dosage"
                value={newItem.dosage}
                onChange={handleItemChange}
                placeholder="e.g., 500mg"
              />
            </Grid>
            <Grid item xs={12} md={2}>
              <TextField
                fullWidth
                size="small"
                label="Frequency"
                name="frequency"
                value={newItem.frequency}
                onChange={handleItemChange}
                placeholder="e.g., Twice daily"
              />
            </Grid>
            <Grid item xs={12} md={2}>
              <TextField
                fullWidth
                size="small"
                label="Duration"
                name="duration"
                value={newItem.duration}
                onChange={handleItemChange}
                placeholder="e.g., 7 days"
              />
            </Grid>
            <Grid item xs={12} md={2}>
              <TextField
                fullWidth
                size="small"
                label="Quantity"
                name="quantity"
                type="number"
                value={newItem.quantity}
                onChange={handleItemChange}
              />
            </Grid>
            <Grid item xs={12} md={1}>
              <Button
                fullWidth
                variant="contained"
                onClick={addItem}
                sx={{ height: '100%' }}
              >
                <AddIcon />
              </Button>
            </Grid>
          </Grid>

          {/* Medicines List */}
          {formData.items.length > 0 ? (
            <Card variant="outlined">
              <CardContent>
                {formData.items.map((item, index) => (
                  <Box key={index}>
                    <Grid container spacing={2} alignItems="center">
                      <Grid item xs={12} md={3}>
                        <Typography variant="body2" fontWeight={500}>
                          {item.medicine_name || `Medicine ID: ${item.medicine_id}`}
                        </Typography>
                      </Grid>
                      <Grid item xs={12} md={2}>
                        <Typography variant="body2">{item.dosage}</Typography>
                      </Grid>
                      <Grid item xs={12} md={2}>
                        <Typography variant="body2">{item.frequency}</Typography>
                      </Grid>
                      <Grid item xs={12} md={2}>
                        <Typography variant="body2">{item.duration}</Typography>
                      </Grid>
                      <Grid item xs={12} md={2}>
                        <Typography variant="body2">Qty: {item.quantity}</Typography>
                      </Grid>
                      <Grid item xs={12} md={1}>
                        <IconButton size="small" color="error" onClick={() => removeItem(index)}>
                          <DeleteIcon />
                        </IconButton>
                      </Grid>
                    </Grid>
                    {item.instructions && (
                      <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
                        Instructions: {item.instructions}
                      </Typography>
                    )}
                    {index < formData.items.length - 1 && <Divider sx={{ my: 2 }} />}
                  </Box>
                ))}
              </CardContent>
            </Card>
          ) : (
            <Alert severity="info">No medicines added yet. Add medicines to the prescription.</Alert>
          )}
        </Paper>

        <Box sx={{ display: 'flex', gap: 2, justifyContent: 'flex-end' }}>
          <Button variant="outlined" onClick={() => navigate('/prescriptions')}>
            Cancel
          </Button>
          <Button type="submit" variant="contained" disabled={loading}>
            {loading ? <CircularProgress size={24} /> : (isEditMode ? 'Update Prescription' : 'Create Prescription')}
          </Button>
        </Box>
      </form>
    </Box>
  );
}