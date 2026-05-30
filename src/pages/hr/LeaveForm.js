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
import { hrService } from '../../services/api';
import { toast } from 'react-toastify';
import { format, differenceInDays } from 'date-fns';

const leaveTypes = [
  { value: 'sick', label: 'Sick Leave' },
  { value: 'casual', label: 'Casual Leave' },
  { value: 'annual', label: 'Annual Leave' },
  { value: 'maternity', label: 'Maternity Leave' },
  { value: 'paternity', label: 'Paternity Leave' },
  { value: 'unpaid', label: 'Unpaid Leave' },
];

export default function LeaveForm() {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditMode = !!id;
  
  const [formData, setFormData] = useState({
    staff_id: '',
    leave_type: 'casual',
    start_date: '',
    end_date: '',
    reason: '',
  });
  
  const [staff, setStaff] = useState([]);
  const [loading, setLoading] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(isEditMode);
  const [errors, setErrors] = useState({});
  const [calculatedDays, setCalculatedDays] = useState(0);

  useEffect(() => {
    fetchStaff();
    if (isEditMode) {
      fetchLeave();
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

  const fetchLeave = async () => {
    try {
      const response = await hrService.getLeaveById(id);
      const leave = response.data.data;
      setFormData({
        staff_id: leave.staff_id || '',
        leave_type: leave.leave_type || 'casual',
        start_date: leave.start_date || '',
        end_date: leave.end_date || '',
        reason: leave.reason || '',
      });
      if (leave.start_date && leave.end_date) {
        const days = differenceInDays(new Date(leave.end_date), new Date(leave.start_date)) + 1;
        setCalculatedDays(days);
      }
    } catch (error) {
      console.error('Failed to fetch leave:', error);
      toast.error('Failed to load leave data');
      navigate('/leaves');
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
    
    // Calculate days when dates change
    if (name === 'start_date' || name === 'end_date') {
      if (formData.start_date && formData.end_date) {
        const start = name === 'start_date' ? value : formData.start_date;
        const end = name === 'end_date' ? value : formData.end_date;
        if (start && end) {
          const days = differenceInDays(new Date(end), new Date(start)) + 1;
          setCalculatedDays(days > 0 ? days : 0);
        }
      }
    }
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.staff_id) newErrors.staff_id = 'Staff member is required';
    if (!formData.start_date) newErrors.start_date = 'Start date is required';
    if (!formData.end_date) newErrors.end_date = 'End date is required';
    
    if (formData.start_date && formData.end_date) {
      const start = new Date(formData.start_date);
      const end = new Date(formData.end_date);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      
      if (start < today) {
        newErrors.start_date = 'Start date cannot be in the past';
      }
      if (end < start) {
        newErrors.end_date = 'End date must be after start date';
      }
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
        await hrService.updateLeave(id, formData);
        toast.success('Leave request updated successfully');
      } else {
        await hrService.applyLeave(formData);
        toast.success('Leave request submitted successfully');
      }
      navigate('/leaves');
    } catch (error) {
      console.error('Failed to submit leave request:', error);
      const message = error.response?.data?.message || 'Failed to submit leave request';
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
        {isEditMode ? 'Edit Leave Request' : 'Apply for Leave'}
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        {isEditMode ? 'Update leave request details' : 'Submit a new leave request'}
      </Typography>

      {calculatedDays > 0 && (
        <Alert severity="info" sx={{ mb: 3 }}>
          Total leave days: <strong>{calculatedDays} day{calculatedDays !== 1 ? 's' : ''}</strong>
        </Alert>
      )}

      <form onSubmit={handleSubmit}>
        <Paper sx={{ p: 3, mb: 3 }}>
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <FormControl fullWidth required error={!!errors.staff_id}>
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
              <FormControl fullWidth>
                <InputLabel>Leave Type</InputLabel>
                <Select
                  name="leave_type"
                  value={formData.leave_type}
                  onChange={handleChange}
                  label="Leave Type"
                >
                  {leaveTypes.map(type => (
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
                label="Start Date"
                name="start_date"
                type="date"
                value={formData.start_date}
                onChange={handleChange}
                error={!!errors.start_date}
                helperText={errors.start_date}
                InputLabelProps={{ shrink: true }}
                required
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="End Date"
                name="end_date"
                type="date"
                value={formData.end_date}
                onChange={handleChange}
                error={!!errors.end_date}
                helperText={errors.end_date}
                InputLabelProps={{ shrink: true }}
                required
              />
            </Grid>

            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Reason for Leave"
                name="reason"
                value={formData.reason}
                onChange={handleChange}
                multiline
                rows={3}
                placeholder="Please provide a reason for your leave request"
              />
            </Grid>
          </Grid>
        </Paper>

        <Box sx={{ display: 'flex', gap: 2, justifyContent: 'flex-end' }}>
          <Button variant="outlined" onClick={() => navigate('/leaves')}>
            Cancel
          </Button>
          <Button type="submit" variant="contained" disabled={loading}>
            {loading ? <CircularProgress size={24} /> : (isEditMode ? 'Update Request' : 'Submit Request')}
          </Button>
        </Box>
      </form>
    </Box>
  );
}