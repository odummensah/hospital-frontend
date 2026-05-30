import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  MenuItem,
  FormControl,
  InputLabel,
  Select,
  Alert,
  CircularProgress,
  Grid,
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  EventNote as EventIcon,
} from '@mui/icons-material';
import { hrService } from '../../services/api';
import { toast } from 'react-toastify';

const AttendanceList = () => {
  const [attendance, setAttendance] = useState([]);
  const [staff, setStaff] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [openDialog, setOpenDialog] = useState(false);
  const [editingRecord, setEditingRecord] = useState(null);
  const [formData, setFormData] = useState({
    staff_id: '',
    staff_name: '',
    date: new Date().toISOString().split('T')[0],
    status: 'present',
    check_in: '09:00',
    check_out: '17:00',
    notes: '',
  });

  const fetchAttendance = async () => {
    setLoading(true);
    try {
      const response = await hrService.getAttendance();
      if (response.data && response.data.data) {
        setAttendance(response.data.data);
      } else {
        setAttendance([]);
      }
    } catch (err) {
      console.error('Failed to fetch attendance:', err);
      setError(err.response?.data?.message || 'Failed to load');
    } finally {
      setLoading(false);
    }
  };

  const fetchStaff = async () => {
    try {
      const response = await hrService.getStaff();
      if (response.data && response.data.data) {
        setStaff(response.data.data);
      }
    } catch (err) {
      console.error('Failed to fetch staff:', err);
    }
  };

  useEffect(() => {
    fetchAttendance();
    fetchStaff();
  }, []);

  const handleOpenDialog = (record = null) => {
    if (record) {
      setEditingRecord(record);
      setFormData({
        staff_id: record.staff_id,
        staff_name: record.staff_name,
        date: record.date?.split('T')[0],
        status: record.status,
        check_in: record.check_in,
        check_out: record.check_out,
        notes: record.notes || '',
      });
    } else {
      setEditingRecord(null);
      setFormData({
        staff_id: '',
        staff_name: '',
        date: new Date().toISOString().split('T')[0],
        status: 'present',
        check_in: '09:00',
        check_out: '17:00',
        notes: '',
      });
    }
    setOpenDialog(true);
  };

  const handleSubmit = async () => {
    if (!formData.staff_name) {
      toast.error('Please select a staff member');
      return;
    }

    try {
      if (editingRecord) {
        await hrService.updateAttendance(editingRecord.id, formData);
        toast.success('Attendance updated');
      } else {
        await hrService.createAttendance(formData);
        toast.success('Attendance recorded');
      }
      fetchAttendance();
      setOpenDialog(false);
    } catch (err) {
      toast.error('Failed to save');
    }
  };

  const handleDelete = async (id, staffName) => {
    if (window.confirm(`Delete attendance record for ${staffName}?`)) {
      try {
        await hrService.deleteAttendance(id);
        toast.success('Record deleted');
        fetchAttendance();
      } catch (err) {
        toast.error('Failed to delete');
      }
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'present': return '#4caf50';
      case 'absent': return '#f44336';
      case 'late': return '#ff9800';
      case 'half-day': return '#2196f3';
      default: return '#9e9e9e';
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', p: 5 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 700, mb: 1 }}>📅 Attendance</Typography>
          <Typography variant="body1" color="text.secondary">Track staff attendance</Typography>
        </Box>
        <Button variant="contained" startIcon={<EventIcon />} onClick={() => handleOpenDialog()}>
          Mark Attendance
        </Button>
      </Box>

      {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}

      <Card sx={{ borderRadius: 3 }}>
        <CardContent>
          <TableContainer component={Paper} variant="outlined">
            <Table>
              <TableHead sx={{ bgcolor: '#f8f9fa' }}>
                <TableRow>
                  <TableCell><strong>Staff Name</strong></TableCell>
                  <TableCell><strong>Date</strong></TableCell>
                  <TableCell><strong>Status</strong></TableCell>
                  <TableCell><strong>Check In</strong></TableCell>
                  <TableCell><strong>Check Out</strong></TableCell>
                  <TableCell><strong>Notes</strong></TableCell>
                  <TableCell><strong>Actions</strong></TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {attendance.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} align="center">No attendance records found</TableCell>
                  </TableRow>
                ) : (
                  attendance.map((record) => (
                    <TableRow key={record.id} hover>
                      <TableCell>{record.staff_name}</TableCell>
                      <TableCell>{record.date?.split('T')[0]}</TableCell>
                      <TableCell>
                        <Chip label={record.status} size="small" sx={{ bgcolor: `${getStatusColor(record.status)}20`, color: getStatusColor(record.status) }} />
                      </TableCell>
                      <TableCell>{record.check_in}</TableCell>
                      <TableCell>{record.check_out}</TableCell>
                      <TableCell>{record.notes}</TableCell>
                      <TableCell>
                        <IconButton size="small" color="primary" onClick={() => handleOpenDialog(record)}><EditIcon /></IconButton>
                        <IconButton size="small" color="error" onClick={() => handleDelete(record.id, record.staff_name)}><DeleteIcon /></IconButton>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>

      <Dialog open={openDialog} onClose={() => setOpenDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>{editingRecord ? 'Edit Attendance' : 'Mark Attendance'}</DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 2 }}>
            <FormControl fullWidth>
              <InputLabel>Staff</InputLabel>
              <Select
                value={formData.staff_name}
                label="Staff"
                onChange={(e) => setFormData({ ...formData, staff_name: e.target.value })}
              >
                {staff.map(s => (
                  <MenuItem key={s.id} value={s.name}>{s.name}</MenuItem>
                ))}
              </Select>
            </FormControl>
            <TextField fullWidth type="date" label="Date" value={formData.date} onChange={(e) => setFormData({ ...formData, date: e.target.value })} InputLabelProps={{ shrink: true }} />
            <FormControl fullWidth>
              <InputLabel>Status</InputLabel>
              <Select value={formData.status} label="Status" onChange={(e) => setFormData({ ...formData, status: e.target.value })}>
                <MenuItem value="present">Present</MenuItem>
                <MenuItem value="absent">Absent</MenuItem>
                <MenuItem value="late">Late</MenuItem>
                <MenuItem value="half-day">Half Day</MenuItem>
              </Select>
            </FormControl>
            <Grid container spacing={2}>
              <Grid item xs={6}><TextField fullWidth label="Check In Time" type="time" value={formData.check_in} onChange={(e) => setFormData({ ...formData, check_in: e.target.value })} InputLabelProps={{ shrink: true }} /></Grid>
              <Grid item xs={6}><TextField fullWidth label="Check Out Time" type="time" value={formData.check_out} onChange={(e) => setFormData({ ...formData, check_out: e.target.value })} InputLabelProps={{ shrink: true }} /></Grid>
            </Grid>
            <TextField fullWidth label="Notes" multiline rows={2} value={formData.notes} onChange={(e) => setFormData({ ...formData, notes: e.target.value })} />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDialog(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleSubmit}>{editingRecord ? 'Update' : 'Save'}</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default AttendanceList;