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
import { departmentService } from '../../services/api';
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

export default function DepartmentForm() {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditMode = !!id;
  
  const [formData, setFormData] = useState({
    dept_name: '',
    description: '',
    location: '',
    phone: '',
    email: '',
    head_of_department: '',
    total_beds: 0,
    available_beds: 0,
    is_active: true,
  });
  
  const [loading, setLoading] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(isEditMode);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (isEditMode) {
      fetchDepartment();
    }
  }, [id]);

  const fetchDepartment = async () => {
    try {
      const response = await departmentService.getById(id);
      const dept = response.data.data;
      setFormData({
        dept_name: dept.dept_name || '',
        description: dept.description || '',
        location: dept.location || '',
        phone: dept.phone || '',
        email: dept.email || '',
        head_of_department: dept.head_of_department || '',
        total_beds: dept.total_beds || 0,
        available_beds: dept.available_beds || 0,
        is_active: dept.is_active !== undefined ? dept.is_active : true,
      });
    } catch (error) {
      console.error('Failed to fetch department:', error);
      toast.error('Failed to load department data');
      navigate('/departments');
    } finally {
      setFetchLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({ 
      ...prev, 
      [name]: type === 'checkbox' ? checked : value 
    }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.dept_name) newErrors.dept_name = 'Department name is required';
    if (formData.email && !/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Email is invalid';
    }
    if (formData.total_beds < 0) newErrors.total_beds = 'Total beds cannot be negative';
    if (formData.available_beds < 0) newErrors.available_beds = 'Available beds cannot be negative';
    if (formData.available_beds > formData.total_beds) {
      newErrors.available_beds = 'Available beds cannot exceed total beds';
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
        await departmentService.update(id, formData);
        toast.success('Department updated successfully');
      } else {
        await departmentService.create(formData);
        toast.success('Department created successfully');
      }
      navigate('/departments');
    } catch (error) {
      console.error('Failed to save department:', error);
      const message = error.response?.data?.message || 'Failed to save department';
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
        {isEditMode ? 'Edit Department' : 'Add New Department'}
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        {isEditMode ? 'Update department information' : 'Enter department details to create a new record'}
      </Typography>

      <form onSubmit={handleSubmit}>
        <Paper sx={{ p: 3, mb: 3 }}>
          <Grid container spacing={3}>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Department Name"
                name="dept_name"
                value={formData.dept_name}
                onChange={handleChange}
                error={!!errors.dept_name}
                helperText={errors.dept_name}
                required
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
                placeholder="Describe the department's purpose and services"
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Location"
                name="location"
                value={formData.location}
                onChange={handleChange}
                placeholder="Building, floor, room number"
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Phone"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                placeholder="Contact number"
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Email"
                name="email"
                type="email"
                value={formData.email}
                onChange={handleChange}
                error={!!errors.email}
                helperText={errors.email}
                placeholder="department@hospital.com"
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Head of Department ID"
                name="head_of_department"
                type="number"
                value={formData.head_of_department}
                onChange={handleChange}
                placeholder="Doctor ID"
                helperText="Enter the doctor ID who heads this department"
              />
            </Grid>

            <Grid item xs={12} md={6}>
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

            <Grid item xs={12} md={6}>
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

            <Grid item xs={12}>
              <FormControlLabel
                control={
                  <Switch
                    name="is_active"
                    checked={formData.is_active}
                    onChange={handleChange}
                    color="primary"
                  />
                }
                label="Department Active"
              />
            </Grid>
          </Grid>
        </Paper>

        <Box sx={{ display: 'flex', gap: 2, justifyContent: 'flex-end' }}>
          <Button variant="outlined" onClick={() => navigate('/departments')}>
            Cancel
          </Button>
          <Button type="submit" variant="contained" disabled={loading}>
            {loading ? <CircularProgress size={24} /> : (isEditMode ? 'Update Department' : 'Create Department')}
          </Button>
        </Box>
      </form>
    </Box>
  );
}