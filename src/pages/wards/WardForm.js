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
  Switch,
  FormControlLabel,
} from '@mui/material';
import { useNavigate, useParams } from 'react-router-dom';
import { wardService, departmentService } from '../../services/api';
import { toast } from 'react-toastify';

const wardTypes = [
  { value: 'general', label: 'General' },
  { value: 'icu', label: 'ICU' },
  { value: 'emergency', label: 'Emergency' },
  { value: 'maternity', label: 'Maternity' },
  { value: 'pediatric', label: 'Pediatric' },
  { value: 'surgical', label: 'Surgical' },
  { value: 'private', label: 'Private' },
];

const statusOptions = [
  { value: 'active', label: 'Active' },
  { value: 'maintenance', label: 'Maintenance' },
  { value: 'closed', label: 'Closed' },
];

export default function WardForm() {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditMode = !!id;
  
  const [formData, setFormData] = useState({
    ward_number: '',
    ward_name: '',
    ward_type: '',
    department_id: '',
    total_beds: 0,
    available_beds: 0,
    charge_per_day: '',
    description: '',
    status: 'active',
  });
  
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(isEditMode);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    fetchDepartments();
    if (isEditMode) {
      fetchWard();
    }
  }, [id]);

  const fetchDepartments = async () => {
    try {
      const response = await departmentService.getAll();
      setDepartments(response.data.data);
    } catch (error) {
      console.error('Failed to fetch departments:', error);
    }
  };

  const fetchWard = async () => {
    try {
      const response = await wardService.getById(id);
      const ward = response.data.data;
      setFormData({
        ward_number: ward.ward_number || '',
        ward_name: ward.ward_name || '',
        ward_type: ward.ward_type || '',
        department_id: ward.department_id || '',
        total_beds: ward.total_beds || 0,
        available_beds: ward.available_beds || 0,
        charge_per_day: ward.charge_per_day || '',
        description: ward.description || '',
        status: ward.status || 'active',
      });
    } catch (error) {
      console.error('Failed to fetch ward:', error);
      toast.error('Failed to load ward data');
      navigate('/wards');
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
    if (!formData.ward_number) newErrors.ward_number = 'Ward number is required';
    if (!formData.ward_name) newErrors.ward_name = 'Ward name is required';
    if (!formData.ward_type) newErrors.ward_type = 'Ward type is required';
    if (formData.total_beds < 0) newErrors.total_beds = 'Total beds cannot be negative';
    if (formData.available_beds < 0) newErrors.available_beds = 'Available beds cannot be negative';
    if (formData.available_beds > formData.total_beds) {
      newErrors.available_beds = 'Available beds cannot exceed total beds';
    }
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
        await wardService.update(id, formData);
        toast.success('Ward updated successfully');
      } else {
        await wardService.create(formData);
        toast.success('Ward created successfully');
      }
      navigate('/wards');
    } catch (error) {
      console.error('Failed to save ward:', error);
      const message = error.response?.data?.message || 'Failed to save ward';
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
        {isEditMode ? 'Edit Ward' : 'Add New Ward'}
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        {isEditMode ? 'Update ward information' : 'Enter ward details to create a new ward'}
      </Typography>

      <form onSubmit={handleSubmit}>
        <Paper sx={{ p: 3, mb: 3 }}>
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Ward Number"
                name="ward_number"
                value={formData.ward_number}
                onChange={handleChange}
                error={!!errors.ward_number}
                helperText={errors.ward_number}
                required
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Ward Name"
                name="ward_name"
                value={formData.ward_name}
                onChange={handleChange}
                error={!!errors.ward_name}
                helperText={errors.ward_name}
                required
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <FormControl fullWidth required error={!!errors.ward_type}>
                <InputLabel>Ward Type</InputLabel>
                <Select
                  name="ward_type"
                  value={formData.ward_type}
                  onChange={handleChange}
                  label="Ward Type"
                >
                  {wardTypes.map(type => (
                    <MenuItem key={type.value} value={type.value}>
                      {type.label}
                    </MenuItem>
                  ))}
                </Select>
                {errors.ward_type && <FormHelperText>{errors.ward_type}</FormHelperText>}
              </FormControl>
            </Grid>

            <Grid item xs={12} md={6}>
              <FormControl fullWidth>
                <InputLabel>Department</InputLabel>
                <Select
                  name="department_id"
                  value={formData.department_id}
                  onChange={handleChange}
                  label="Department"
                >
                  <MenuItem value="">None</MenuItem>
                  {departments.map(dept => (
                    <MenuItem key={dept.dept_id} value={dept.dept_id}>
                      {dept.dept_name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                label="Total Beds"
                name="total_beds"
                type="number"
                value={formData.total_beds}
                onChange={handleChange}
                error={!!errors.total_beds}
                helperText={errors.total_beds}
              />
            </Grid>

            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                label="Available Beds"
                name="available_beds"
                type="number"
                value={formData.available_beds}
                onChange={handleChange}
                error={!!errors.available_beds}
                helperText={errors.available_beds}
              />
            </Grid>

            <Grid item xs={12} md={4}>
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
              <TextField
                fullWidth
                label="Description"
                name="description"
                value={formData.description}
                onChange={handleChange}
                multiline
                rows={3}
                placeholder="Ward description and facilities"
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
          </Grid>
        </Paper>

        <Box sx={{ display: 'flex', gap: 2, justifyContent: 'flex-end' }}>
          <Button variant="outlined" onClick={() => navigate('/wards')}>
            Cancel
          </Button>
          <Button type="submit" variant="contained" disabled={loading}>
            {loading ? <CircularProgress size={24} /> : (isEditMode ? 'Update Ward' : 'Create Ward')}
          </Button>
        </Box>
      </form>
    </Box>
  );
}