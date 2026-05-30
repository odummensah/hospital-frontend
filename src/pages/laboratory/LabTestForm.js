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
import { labService } from '../../services/api';
import { toast } from 'react-toastify';

const sampleTypes = ['Blood', 'Urine', 'Stool', 'Tissue', 'Swab', 'CSF', 'Other'];
const categories = ['Hematology', 'Biochemistry', 'Microbiology', 'Pathology', 'Immunology', 'Radiology'];

export default function LabTestForm() {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditMode = !!id;
  
  const [formData, setFormData] = useState({
    test_code: '',
    test_name: '',
    category: '',
    sample_type: '',
    price: '',
    normal_range: '',
    unit: '',
    turnaround_time: '',
    description: '',
    is_active: true,
  });
  
  const [loading, setLoading] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(isEditMode);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (isEditMode) {
      fetchTest();
    }
  }, [id]);

  const fetchTest = async () => {
    try {
      const response = await labService.getTestById(id);
      const test = response.data.data;
      setFormData({
        test_code: test.test_code || '',
        test_name: test.test_name || '',
        category: test.category || '',
        sample_type: test.sample_type || '',
        price: test.price || '',
        normal_range: test.normal_range || '',
        unit: test.unit || '',
        turnaround_time: test.turnaround_time || '',
        description: test.description || '',
        is_active: test.is_active !== undefined ? test.is_active : true,
      });
    } catch (error) {
      console.error('Failed to fetch lab test:', error);
      toast.error('Failed to load lab test data');
      navigate('/lab/tests');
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
    if (!formData.test_code) newErrors.test_code = 'Test code is required';
    if (!formData.test_name) newErrors.test_name = 'Test name is required';
    if (!formData.price) newErrors.price = 'Price is required';
    if (formData.price && parseFloat(formData.price) < 0) {
      newErrors.price = 'Price cannot be negative';
    }
    if (formData.turnaround_time && parseInt(formData.turnaround_time) < 0) {
      newErrors.turnaround_time = 'Turnaround time cannot be negative';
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
        await labService.updateTest(id, formData);
        toast.success('Lab test updated successfully');
      } else {
        await labService.createTest(formData);
        toast.success('Lab test created successfully');
      }
      navigate('/lab/tests');
    } catch (error) {
      console.error('Failed to save lab test:', error);
      const message = error.response?.data?.message || 'Failed to save lab test';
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
        {isEditMode ? 'Edit Lab Test' : 'Add New Lab Test'}
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        {isEditMode ? 'Update lab test information' : 'Enter lab test details to create a new test'}
      </Typography>

      <form onSubmit={handleSubmit}>
        <Paper sx={{ p: 3, mb: 3 }}>
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
              label="Test Code"
                name="test_code"
                value={formData.test_code}
                onChange={handleChange}
                error={!!errors.test_code}
                helperText={errors.test_code}
                required
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Test Name"
                name="test_name"
                value={formData.test_name}
                onChange={handleChange}
                error={!!errors.test_name}
                helperText={errors.test_name}
                required
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <FormControl fullWidth>
                <InputLabel>Category</InputLabel>
                <Select
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                  label="Category"
                >
                  <MenuItem value="">None</MenuItem>
                  {categories.map(cat => (
                    <MenuItem key={cat} value={cat}>{cat}</MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12} md={6}>
              <FormControl fullWidth>
                <InputLabel>Sample Type</InputLabel>
                <Select
                  name="sample_type"
                  value={formData.sample_type}
                  onChange={handleChange}
                  label="Sample Type"
                >
                  <MenuItem value="">None</MenuItem>
                  {sampleTypes.map(type => (
                    <MenuItem key={type} value={type}>{type}</MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Price"
                name="price"
                type="number"
                value={formData.price}
                onChange={handleChange}
                error={!!errors.price}
                helperText={errors.price}
                required
                InputProps={{ startAdornment: <span>$</span> }}
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Unit"
                name="unit"
                value={formData.unit}
                onChange={handleChange}
                placeholder="e.g., mg/dL, cells/uL, etc."
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Turnaround Time (hours)"
                name="turnaround_time"
                type="number"
                value={formData.turnaround_time}
                onChange={handleChange}
                error={!!errors.turnaround_time}
                helperText={errors.turnaround_time}
              />
            </Grid>

            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Normal Range"
                name="normal_range"
                value={formData.normal_range}
                onChange={handleChange}
                multiline
                rows={2}
                placeholder="e.g., WBC: 4.5-11.0, RBC: 4.5-5.9"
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
                placeholder="Test description and clinical significance"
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
                label="Test Active"
              />
            </Grid>
          </Grid>
        </Paper>

        <Box sx={{ display: 'flex', gap: 2, justifyContent: 'flex-end' }}>
          <Button variant="outlined" onClick={() => navigate('/lab/tests')}>
            Cancel
          </Button>
          <Button type="submit" variant="contained" disabled={loading}>
            {loading ? <CircularProgress size={24} /> : (isEditMode ? 'Update Test' : 'Create Test')}
          </Button>
        </Box>
      </form>
    </Box>
  );
}