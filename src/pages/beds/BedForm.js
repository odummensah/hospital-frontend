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
  Chip,
} from '@mui/material';
import { useNavigate, useParams } from 'react-router-dom';
import { bedService, wardService } from '../../services/api';
import { toast } from 'react-toastify';

const bedTypes = [
  { value: 'regular', label: 'Regular' },
  { value: 'icu', label: 'ICU' },
  { value: 'ventilator', label: 'Ventilator' },
  { value: 'oxygen', label: 'Oxygen' },
];

const statusOptions = [
  { value: 'available', label: 'Available' },
  { value: 'occupied', label: 'Occupied' },
  { value: 'maintenance', label: 'Maintenance' },
  { value: 'reserved', label: 'Reserved' },
];

const featureOptions = [
  'TV',
  'Call Button',
  'Nurse Call',
  'Attached Bathroom',
  'Window View',
  'Adjustable Bed',
  'Oxygen Port',
  'Suction Port',
];

export default function BedForm() {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditMode = !!id;
  
  const [formData, setFormData] = useState({
    bed_number: '',
    ward_id: '',
    bed_type: 'regular',
    charge_per_day: '',
    features: [],
    status: 'available',
  });
  
  const [wards, setWards] = useState([]);
  const [loading, setLoading] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(isEditMode);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    fetchWards();
    if (isEditMode) {
      fetchBed();
    }
  }, [id]);

  const fetchWards = async () => {
    try {
      const response = await wardService.getAll();
      setWards(response.data.data);
    } catch (error) {
      console.error('Failed to fetch wards:', error);
    }
  };

  const fetchBed = async () => {
    try {
      const response = await bedService.getById(id);
      const bed = response.data.data;
      setFormData({
        bed_number: bed.bed_number || '',
        ward_id: bed.ward_id || '',
        bed_type: bed.bed_type || 'regular',
        charge_per_day: bed.charge_per_day || '',
        features: bed.features || [],
        status: bed.status || 'available',
      });
    } catch (error) {
      console.error('Failed to fetch bed:', error);
      toast.error('Failed to load bed data');
      navigate('/beds');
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

  const handleFeatureToggle = (feature) => {
    setFormData(prev => ({
      ...prev,
      features: prev.features.includes(feature)
        ? prev.features.filter(f => f !== feature)
        : [...prev.features, feature],
    }));
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.bed_number) newErrors.bed_number = 'Bed number is required';
    if (!formData.ward_id) newErrors.ward_id = 'Ward is required';
    if (formData.charge_per_day && parseFloat(formData.charge_per_day) < 0) {
      newErrors.charge_per_day = 'Charge cannot be negative';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setLoading(true);
    try {
      if (isEditMode) {
        await bedService.update(id, formData);
        toast.success('Bed updated successfully');
      } else {
        await bedService.create(formData);
        toast.success('Bed created successfully');
      }
      navigate('/beds');
    } catch (error) {
      console.error('Failed to save bed:', error);
      const message = error.response?.data?.message || 'Failed to save bed';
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
        {isEditMode ? 'Edit Bed' : 'Add New Bed'}
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        {isEditMode ? 'Update bed information' : 'Enter bed details to add to a ward'}
      </Typography>

      <form onSubmit={handleSubmit}>
        <Paper sx={{ p: 3, mb: 3 }}>
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Bed Number"
                name="bed_number"
                value={formData.bed_number}
                onChange={handleChange}
                error={!!errors.bed_number}
                helperText={errors.bed_number}
                required
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <FormControl fullWidth required error={!!errors.ward_id}>
                <InputLabel>Ward</InputLabel>
                <Select
                  name="ward_id"
                  value={formData.ward_id}
                  onChange={handleChange}
                  label="Ward"
                >
                  {wards.map(ward => (
                    <MenuItem key={ward.ward_id} value={ward.ward_id}>
                      {ward.ward_name} ({ward.ward_number}) - {ward.ward_type}
                    </MenuItem>
                  ))}
                </Select>
                {errors.ward_id && <FormHelperText>{errors.ward_id}</FormHelperText>}
              </FormControl>
            </Grid>

            <Grid item xs={12} md={6}>
              <FormControl fullWidth>
                <InputLabel>Bed Type</InputLabel>
                <Select
                  name="bed_type"
                  value={formData.bed_type}
                  onChange={handleChange}
                  label="Bed Type"
                >
                  {bedTypes.map(type => (
                    <MenuItem key={type.value} value={type.value}>
                      {type.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Charge per Day"
                name="charge_per_day"
                type="number"
                value={formData.charge_per_day}
                onChange={handleChange}
                error={!!errors.charge_per_day}
                helperText={errors.charge_per_day}
                InputProps={{ startAdornment: <span>$</span> }}
              />
            </Grid>

            <Grid item xs={12}>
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
              <Typography variant="subtitle2" gutterBottom>
                Features
              </Typography>
              <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                {featureOptions.map(feature => (
                  <Chip
                    key={feature}
                    label={feature}
                    onClick={() => handleFeatureToggle(feature)}
                    color={formData.features.includes(feature) ? 'primary' : 'default'}
                    variant={formData.features.includes(feature) ? 'filled' : 'outlined'}
                    clickable
                  />
                ))}
              </Box>
            </Grid>
          </Grid>
        </Paper>

        <Box sx={{ display: 'flex', gap: 2, justifyContent: 'flex-end' }}>
          <Button variant="outlined" onClick={() => navigate('/beds')}>
            Cancel
          </Button>
          <Button type="submit" variant="contained" disabled={loading}>
            {loading ? <CircularProgress size={24} /> : (isEditMode ? 'Update Bed' : 'Create Bed')}
          </Button>
        </Box>
      </form>
    </Box>
  );
}