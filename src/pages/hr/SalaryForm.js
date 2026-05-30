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
  Divider,
} from '@mui/material';
import { useNavigate, useParams } from 'react-router-dom';
import { hrService } from '../../services/api';
import { toast } from 'react-toastify';
import { format } from 'date-fns';

export default function SalaryForm() {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditMode = !!id;
  const isViewMode = window.location.pathname.includes('/view');
  
  const [formData, setFormData] = useState({
    staff_id: '',
    basic_salary: '',
    hra: '',
    da: '',
    medical_allowance: '',
    travel_allowance: '',
    other_allowances: '',
    pf_deduction: '',
    tax_deduction: '',
    other_deductions: '',
    effective_from: format(new Date(), 'yyyy-MM-dd'),
    notes: '',
    is_active: true,
  });
  
  const [staff, setStaff] = useState([]);
  const [loading, setLoading] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(isEditMode || isViewMode);
  const [errors, setErrors] = useState({});
  const [calculatedNetSalary, setCalculatedNetSalary] = useState(0);

  useEffect(() => {
    fetchStaff();
    if (isEditMode || isViewMode) {
      fetchSalary();
    }
  }, [id]);

  const fetchStaff = async () => {
    try {
      const response = await hrService.getStaff();
      setStaff(response.data.data);
    } catch (error) {
      console.error('Failed to fetch staff:', error);
    }
  };

  const fetchSalary = async () => {
    try {
      const response = await hrService.getSalaryById(id);
      const salary = response.data.data;
      setFormData({
        staff_id: salary.staff_id || '',
        basic_salary: salary.basic_salary || '',
        hra: salary.hra || '',
        da: salary.da || '',
        medical_allowance: salary.medical_allowance || '',
        travel_allowance: salary.travel_allowance || '',
        other_allowances: salary.other_allowances || '',
        pf_deduction: salary.pf_deduction || '',
        tax_deduction: salary.tax_deduction || '',
        other_deductions: salary.other_deductions || '',
        effective_from: salary.effective_from || '',
        notes: salary.notes || '',
        is_active: salary.is_active !== undefined ? salary.is_active : true,
      });
      calculateNetSalary(salary);
    } catch (error) {
      console.error('Failed to fetch salary:', error);
      toast.error('Failed to load salary data');
      navigate('/salaries');
    } finally {
      setFetchLoading(false);
    }
  };

  const calculateNetSalary = (data = formData) => {
    const basic = parseFloat(data.basic_salary) || 0;
    const hra = parseFloat(data.hra) || 0;
    const da = parseFloat(data.da) || 0;
    const medical = parseFloat(data.medical_allowance) || 0;
    const travel = parseFloat(data.travel_allowance) || 0;
    const otherAllow = parseFloat(data.other_allowances) || 0;
    const pf = parseFloat(data.pf_deduction) || 0;
    const tax = parseFloat(data.tax_deduction) || 0;
    const otherDed = parseFloat(data.other_deductions) || 0;
    
    const totalAllowances = hra + da + medical + travel + otherAllow;
    const totalDeductions = pf + tax + otherDed;
    const netSalary = basic + totalAllowances - totalDeductions;
    
    setCalculatedNetSalary(netSalary);
    return netSalary;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    const newFormData = { ...formData, [name]: value };
    setFormData(newFormData);
    calculateNetSalary(newFormData);
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.staff_id) newErrors.staff_id = 'Staff member is required';
    if (!formData.basic_salary) newErrors.basic_salary = 'Basic salary is required';
    if (formData.basic_salary && parseFloat(formData.basic_salary) < 0) {
      newErrors.basic_salary = 'Basic salary cannot be negative';
    }
    if (!formData.effective_from) newErrors.effective_from = 'Effective date is required';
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
        basic_salary: parseFloat(formData.basic_salary) || 0,
        hra: parseFloat(formData.hra) || 0,
        da: parseFloat(formData.da) || 0,
        medical_allowance: parseFloat(formData.medical_allowance) || 0,
        travel_allowance: parseFloat(formData.travel_allowance) || 0,
        other_allowances: parseFloat(formData.other_allowances) || 0,
        pf_deduction: parseFloat(formData.pf_deduction) || 0,
        tax_deduction: parseFloat(formData.tax_deduction) || 0,
        other_deductions: parseFloat(formData.other_deductions) || 0,
      };
      
      if (isEditMode) {
        await hrService.updateSalary(id, submitData);
        toast.success('Salary record updated successfully');
      } else {
        await hrService.createSalary(submitData);
        toast.success('Salary record created successfully');
      }
      navigate('/salaries');
    } catch (error) {
      console.error('Failed to save salary:', error);
      const message = error.response?.data?.message || 'Failed to save salary';
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  const totalAllowances = (parseFloat(formData.hra) || 0) + (parseFloat(formData.da) || 0) + 
                          (parseFloat(formData.medical_allowance) || 0) + (parseFloat(formData.travel_allowance) || 0) + 
                          (parseFloat(formData.other_allowances) || 0);
  const totalDeductions = (parseFloat(formData.pf_deduction) || 0) + (parseFloat(formData.tax_deduction) || 0) + 
                          (parseFloat(formData.other_deductions) || 0);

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
        {isViewMode ? 'Salary Details' : (isEditMode ? 'Edit Salary' : 'Add New Salary')}
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        {isViewMode ? 'View salary information' : (isEditMode ? 'Update salary details' : 'Create a new salary record')}
      </Typography>

      <form onSubmit={handleSubmit}>
        <Paper sx={{ p: 3, mb: 3 }}>
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <FormControl fullWidth required error={!!errors.staff_id} disabled={isViewMode}>
                <InputLabel>Staff Member</InputLabel>
                <Select
                  name="staff_id"
                  value={formData.staff_id}
                  onChange={handleChange}
                  label="Staff Member"
                >
                  {staff.map(member => (
                    <MenuItem key={member.staff_id} value={member.staff_id}>
                      {member.user?.username || member.employee_id} - {member.specialization || 'General'}
                    </MenuItem>
                  ))}
                </Select>
                {errors.staff_id && <FormHelperText>{errors.staff_id}</FormHelperText>}
              </FormControl>
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Effective From"
                name="effective_from"
                type="date"
                value={formData.effective_from}
                onChange={handleChange}
                error={!!errors.effective_from}
                helperText={errors.effective_from}
                InputLabelProps={{ shrink: true }}
                required
                disabled={isViewMode}
              />
            </Grid>
          </Grid>
        </Paper>

        <Paper sx={{ p: 3, mb: 3 }}>
          <Typography variant="h6" fontWeight="600" sx={{ mb: 2 }}>
            Salary Components
          </Typography>
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Basic Salary"
                name="basic_salary"
                type="number"
                value={formData.basic_salary}
                onChange={handleChange}
                error={!!errors.basic_salary}
                helperText={errors.basic_salary}
                InputProps={{ startAdornment: <span>$</span> }}
                required
                disabled={isViewMode}
              />
            </Grid>
          </Grid>

          <Typography variant="subtitle1" fontWeight="600" sx={{ mt: 3, mb: 2 }}>
            Allowances
          </Typography>
          <Grid container spacing={3}>
            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                label="HRA"
                name="hra"
                type="number"
                value={formData.hra}
                onChange={handleChange}
                InputProps={{ startAdornment: <span>$</span> }}
                disabled={isViewMode}
              />
            </Grid>
            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                label="DA"
                name="da"
                type="number"
                value={formData.da}
                onChange={handleChange}
                InputProps={{ startAdornment: <span>$</span> }}
                disabled={isViewMode}
              />
            </Grid>
            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                label="Medical Allowance"
                name="medical_allowance"
                type="number"
                value={formData.medical_allowance}
                onChange={handleChange}
                InputProps={{ startAdornment: <span>$</span> }}
                disabled={isViewMode}
              />
            </Grid>
            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                label="Travel Allowance"
                name="travel_allowance"
                type="number"
                value={formData.travel_allowance}
                onChange={handleChange}
                InputProps={{ startAdornment: <span>$</span> }}
                disabled={isViewMode}
              />
            </Grid>
            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                label="Other Allowances"
                name="other_allowances"
                type="number"
                value={formData.other_allowances}
                onChange={handleChange}
                InputProps={{ startAdornment: <span>$</span> }}
                disabled={isViewMode}
              />
            </Grid>
          </Grid>

          <Typography variant="subtitle1" fontWeight="600" sx={{ mt: 3, mb: 2 }}>
            Deductions
          </Typography>
          <Grid container spacing={3}>
            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                label="PF Deduction"
                name="pf_deduction"
                type="number"
                value={formData.pf_deduction}
                onChange={handleChange}
                InputProps={{ startAdornment: <span>$</span> }}
                disabled={isViewMode}
              />
            </Grid>
            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                label="Tax Deduction"
                name="tax_deduction"
                type="number"
                value={formData.tax_deduction}
                onChange={handleChange}
                InputProps={{ startAdornment: <span>$</span> }}
                disabled={isViewMode}
              />
            </Grid>
            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                label="Other Deductions"
                name="other_deductions"
                type="number"
                value={formData.other_deductions}
                onChange={handleChange}
                InputProps={{ startAdornment: <span>$</span> }}
                disabled={isViewMode}
              />
            </Grid>
          </Grid>

          <Divider sx={{ my: 3 }} />

          <Grid container spacing={3}>
            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                label="Total Allowances"
                value={`$${totalAllowances.toFixed(2)}`}
                disabled
                sx={{ '& .MuiInputBase-root': { bgcolor: '#e8f5e9' } }}
              />
            </Grid>
            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                label="Total Deductions"
                value={`$${totalDeductions.toFixed(2)}`}
                disabled
                sx={{ '& .MuiInputBase-root': { bgcolor: '#ffebee' } }}
              />
            </Grid>
            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                label="Net Salary"
                value={`$${calculatedNetSalary.toFixed(2)}`}
                disabled
                sx={{ '& .MuiInputBase-root': { bgcolor: '#e3f2fd', fontWeight: 'bold' } }}
              />
            </Grid>
          </Grid>

          <Grid item xs={12} sx={{ mt: 3 }}>
            <TextField
              fullWidth
              label="Notes"
              name="notes"
              value={formData.notes}
              onChange={handleChange}
              multiline
              rows={2}
              placeholder="Additional notes about this salary structure"
              disabled={isViewMode}
            />
          </Grid>

          {!isViewMode && (
            <Grid item xs={12} sx={{ mt: 2 }}>
              <FormControl fullWidth>
                <InputLabel>Status</InputLabel>
                <Select
                  name="is_active"
                  value={formData.is_active}
                  onChange={handleChange}
                  label="Status"
                >
                  <MenuItem value={true}>Active</MenuItem>
                  <MenuItem value={false}>Inactive</MenuItem>
                </Select>
              </FormControl>
            </Grid>
          )}
        </Paper>

        {!isViewMode && (
          <Box sx={{ display: 'flex', gap: 2, justifyContent: 'flex-end' }}>
            <Button variant="outlined" onClick={() => navigate('/salaries')}>
              Cancel
            </Button>
            <Button type="submit" variant="contained" disabled={loading}>
              {loading ? <CircularProgress size={24} /> : (isEditMode ? 'Update Salary' : 'Create Salary')}
            </Button>
          </Box>
        )}
        
        {isViewMode && (
          <Box sx={{ display: 'flex', gap: 2, justifyContent: 'flex-end' }}>
            <Button variant="outlined" onClick={() => navigate('/salaries')}>
              Back
            </Button>
            <Button
              variant="contained"
              onClick={() => navigate(`/salaries/${id}/edit`)}
            >
              Edit Salary
            </Button>
          </Box>
        )}
      </form>
    </Box>
  );
}