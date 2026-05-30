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
import { hrService, departmentService } from '../../services/api';
import { toast } from 'react-toastify';

const statusOptions = [
  { value: 'active', label: 'Active' },
  { value: 'inactive', label: 'Inactive' },
  { value: 'on_leave', label: 'On Leave' },
];

const specializationOptions = [
  'Cardiology',
  'Neurology',
  'Pediatrics',
  'Orthopedics',
  'General Medicine',
  'Surgery',
  'Radiology',
  'Pathology',
  'Nursing',
  'Administration',
  'HR',
  'Finance',
  'IT',
  'Maintenance',
];

export default function StaffForm() {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditMode = !!id;
  
  const [formData, setFormData] = useState({
    employee_id: '',
    user_id: '',
    department_id: '',
    specialization: '',
    qualification: '',
    experience_years: '',
    join_date: '',
    salary: '',
    status: 'active',
  });
  
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(isEditMode);
  const [errors, setErrors] = useState({});
  const [apiErrors, setApiErrors] = useState([]);

  useEffect(() => {
    fetchDepartments();
    if (isEditMode) {
      fetchStaff();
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

  const fetchStaff = async () => {
    try {
      const response = await hrService.getStaffById(id);
      const staff = response.data.data;
      setFormData({
        employee_id: staff.employee_id || '',
        user_id: staff.user_id || '',
        department_id: staff.department_id || '',
        specialization: staff.specialization || '',
        qualification: staff.qualification || '',
        experience_years: staff.experience_years || '',
        join_date: staff.join_date || '',
        salary: staff.salary || '',
        status: staff.status || 'active',
      });
    } catch (error) {
      console.error('Failed to fetch staff:', error);
      toast.error('Failed to load staff data');
      navigate('/staff');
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
    // Clear API errors when user makes changes
    if (apiErrors.length > 0) {
      setApiErrors([]);
    }
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.employee_id) newErrors.employee_id = 'Employee ID is required';
    if (!formData.join_date) newErrors.join_date = 'Join date is required';
    if (formData.experience_years && parseInt(formData.experience_years) < 0) {
      newErrors.experience_years = 'Experience cannot be negative';
    }
    if (formData.salary && parseFloat(formData.salary) < 0) {
      newErrors.salary = 'Salary cannot be negative';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setLoading(true);
    setApiErrors([]);
    
    try {
      console.log('📤 Submitting staff data:', JSON.stringify(formData, null, 2));
      
      // Prepare data for API (convert empty strings to null for optional fields)
      const submitData = {
        employee_id: formData.employee_id,
        user_id: formData.user_id || null,
        department_id: formData.department_id || null,
        specialization: formData.specialization || null,
        qualification: formData.qualification || null,
        experience_years: formData.experience_years ? parseInt(formData.experience_years) : null,
        join_date: formData.join_date,
        salary: formData.salary ? parseFloat(formData.salary) : null,
        status: formData.status,
      };
      
      console.log('📤 Cleaned data for API:', JSON.stringify(submitData, null, 2));
      
      if (isEditMode) {
        await hrService.updateStaff(id, submitData);
        toast.success('Staff updated successfully');
      } else {
        const response = await hrService.createStaff(submitData);
        console.log('✅ Success response:', response);
        toast.success('Staff created successfully');
      }
      navigate('/staff');
    } catch (error) {
      console.error('❌ Failed to save staff:', error);
      console.error('📦 Error response:', error.response);
      console.error('📝 Error response data:', error.response?.data);
      console.error('🔢 Error status:', error.response?.status);
      
      // Parse validation errors
      if (error.response?.data?.errors && Array.isArray(error.response.data.errors)) {
        setApiErrors(error.response.data.errors);
        
        // Also set individual field errors
        const fieldErrors = {};
        error.response.data.errors.forEach(err => {
          if (err.path) {
            fieldErrors[err.path] = err.msg;
          }
        });
        setErrors(fieldErrors);
        
        // Show first error in toast
        toast.error(error.response.data.errors[0].msg);
      } else if (error.response?.data?.message) {
        toast.error(error.response.data.message);
      } else {
        toast.error('Failed to save staff');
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
        {isEditMode ? 'Edit Staff' : 'Add New Staff'}
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        {isEditMode ? 'Update staff information' : 'Enter staff details to create a new record'}
      </Typography>

      {/* Display API validation errors */}
      {apiErrors.length > 0 && (
        <Alert severity="error" sx={{ mb: 3 }}>
          <Typography variant="subtitle2" fontWeight="600">Validation Errors:</Typography>
          <ul style={{ margin: '8px 0 0 20px', padding: 0 }}>
            {apiErrors.map((err, index) => (
              <li key={index}>
                <strong>{err.path || err.param}:</strong> {err.msg}
              </li>
            ))}
          </ul>
        </Alert>
      )}

      <form onSubmit={handleSubmit}>
        <Paper sx={{ p: 3, mb: 3 }}>
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Employee ID"
                name="employee_id"
                value={formData.employee_id}
                onChange={handleChange}
                error={!!errors.employee_id}
                helperText={errors.employee_id}
                required
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="User ID (Optional)"
                name="user_id"
                type="number"
                value={formData.user_id}
                onChange={handleChange}
                error={!!errors.user_id}
                helperText={errors.user_id}
                placeholder="Link to existing user account"
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <FormControl fullWidth error={!!errors.department_id}>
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
                {errors.department_id && <FormHelperText>{errors.department_id}</FormHelperText>}
              </FormControl>
            </Grid>

            <Grid item xs={12} md={6}>
              <FormControl fullWidth error={!!errors.specialization}>
                <InputLabel>Specialization</InputLabel>
                <Select
                  name="specialization"
                  value={formData.specialization}
                  onChange={handleChange}
                  label="Specialization"
                >
                  <MenuItem value="">None</MenuItem>
                  {specializationOptions.map(spec => (
                    <MenuItem key={spec} value={spec}>{spec}</MenuItem>
                  ))}
                </Select>
                {errors.specialization && <FormHelperText>{errors.specialization}</FormHelperText>}
              </FormControl>
            </Grid>

            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Qualification"
                name="qualification"
                value={formData.qualification}
                onChange={handleChange}
                error={!!errors.qualification}
                helperText={errors.qualification}
                multiline
                rows={2}
                placeholder="Degrees, certifications, etc."
              />
            </Grid>

            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                label="Experience (Years)"
                name="experience_years"
                type="number"
                value={formData.experience_years}
                onChange={handleChange}
                error={!!errors.experience_years}
                helperText={errors.experience_years}
                inputProps={{ min: 0, step: 1 }}
              />
            </Grid>

            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                label="Join Date"
                name="join_date"
                type="date"
                value={formData.join_date}
                onChange={handleChange}
                error={!!errors.join_date}
                helperText={errors.join_date}
                InputLabelProps={{ shrink: true }}
                required
              />
            </Grid>

            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                label="Salary"
                name="salary"
                type="number"
                value={formData.salary}
                onChange={handleChange}
                error={!!errors.salary}
                helperText={errors.salary}
                InputProps={{ startAdornment: <span>$</span> }}
                inputProps={{ min: 0, step: 1000 }}
              />
            </Grid>

            <Grid item xs={12}>
              <FormControl fullWidth error={!!errors.status}>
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
                {errors.status && <FormHelperText>{errors.status}</FormHelperText>}
              </FormControl>
            </Grid>
          </Grid>
        </Paper>

        <Box sx={{ display: 'flex', gap: 2, justifyContent: 'flex-end' }}>
          <Button variant="outlined" onClick={() => navigate('/staff')}>
            Cancel
          </Button>
          <Button type="submit" variant="contained" disabled={loading}>
            {loading ? <CircularProgress size={24} /> : (isEditMode ? 'Update Staff' : 'Create Staff')}
          </Button>
        </Box>
      </form>
    </Box>
  );
}