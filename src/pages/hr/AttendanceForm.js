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
import { format } from 'date-fns';

const statusOptions = [
  { value: 'present', label: 'Present' },
  { value: 'absent', label: 'Absent' },
  { value: 'late', label: 'Late' },
  { value: 'half_day', label: 'Half Day' },
  { value: 'leave', label: 'On Leave' },
];

export default function AttendanceForm() {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditMode = !!id;
  
  const [formData, setFormData] = useState({
    staff_id: '',
    attendance_date: format(new Date(), 'yyyy-MM-dd'),
    check_in_time: '',
    check_out_time: '',
    status: 'present',
    notes: '',
  });
  
  const [staff, setStaff] = useState([]);
  const [loading, setLoading] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(isEditMode);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    fetchStaff();
    if (isEditMode) {
      fetchAttendance();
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

  const fetchAttendance = async () => {
    try {
      const response = await hrService.getAttendanceById(id);
      const record = response.data.data;
      setFormData({
        staff_id: record.staff_id || '',
        attendance_date: record.attendance_date || '',
        check_in_time: record.check_in_time || '',
        check_out_time: record.check_out_time || '',
        status: record.status || 'present',
        notes: record.notes || '',
      });
    } catch (error) {
      console.error('Failed to fetch attendance:', error);
      toast.error('Failed to load attendance data');
      navigate('/attendance');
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
    if (!formData.staff_id) newErrors.staff_id = 'Staff member is required';
    if (!formData.attendance_date) newErrors.attendance_date = 'Attendance date is required';
    
    // Validate time format
    if (formData.check_in_time && !/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/.test(formData.check_in_time)) {
      newErrors.check_in_time = 'Invalid time format (HH:MM)';
    }
    if (formData.check_out_time && !/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/.test(formData.check_out_time)) {
      newErrors.check_out_time = 'Invalid time format (HH:MM)';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const calculateWorkHours = () => {
    if (formData.check_in_time && formData.check_out_time) {
      const [inHour, inMin] = formData.check_in_time.split(':').map(Number);
      const [outHour, outMin] = formData.check_out_time.split(':').map(Number);
      let hours = outHour - inHour;
      let minutes = outMin - inMin;
      if (minutes < 0) {
        hours--;
        minutes += 60;
      }
      return hours + (minutes / 60);
    }
    return 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setLoading(true);
    try {
      const submitData = {
        ...formData,
        work_hours: calculateWorkHours(),
      };
      
      if (isEditMode) {
        await hrService.updateAttendance(id, submitData);
        toast.success('Attendance record updated successfully');
      } else {
        await hrService.markAttendance(submitData);
        toast.success('Attendance marked successfully');
      }
      navigate('/attendance');
    } catch (error) {
      console.error('Failed to save attendance:', error);
      const message = error.response?.data?.message || 'Failed to save attendance';
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  const workHours = calculateWorkHours();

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
        {isEditMode ? 'Edit Attendance' : 'Mark Attendance'}
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        {isEditMode ? 'Update attendance record' : 'Record staff attendance for the day'}
      </Typography>

      {workHours > 0 && (
        <Alert severity="info" sx={{ mb: 3 }}>
          Calculated Work Hours: <strong>{workHours.toFixed(2)} hours</strong>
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
              <TextField
                fullWidth
                label="Attendance Date"
                name="attendance_date"
                type="date"
                value={formData.attendance_date}
                onChange={handleChange}
                error={!!errors.attendance_date}
                helperText={errors.attendance_date}
                InputLabelProps={{ shrink: true }}
                required
              />
            </Grid>

            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                label="Check In Time"
                name="check_in_time"
                type="time"
                value={formData.check_in_time}
                onChange={handleChange}
                error={!!errors.check_in_time}
                helperText={errors.check_in_time || 'Format: HH:MM (24-hour)'}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>

            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                label="Check Out Time"
                name="check_out_time"
                type="time"
                value={formData.check_out_time}
                onChange={handleChange}
                error={!!errors.check_out_time}
                helperText={errors.check_out_time || 'Format: HH:MM (24-hour)'}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>

            <Grid item xs={12} md={4}>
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
                label="Notes"
                name="notes"
                value={formData.notes}
                onChange={handleChange}
                multiline
                rows={2}
                placeholder="Additional notes or remarks"
              />
            </Grid>
          </Grid>
        </Paper>

        <Box sx={{ display: 'flex', gap: 2, justifyContent: 'flex-end' }}>
          <Button variant="outlined" onClick={() => navigate('/attendance')}>
            Cancel
          </Button>
          <Button type="submit" variant="contained" disabled={loading}>
            {loading ? <CircularProgress size={24} /> : (isEditMode ? 'Update Record' : 'Mark Attendance')}
          </Button>
        </Box>
      </form>
    </Box>
  );
}