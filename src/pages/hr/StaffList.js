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
  Avatar,
  Grid,
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  PersonAdd as PersonAddIcon,
  Refresh as RefreshIcon,
} from '@mui/icons-material';
import { hrService } from '../../services/api';
import { toast } from 'react-toastify';

const StaffList = () => {
  const [staff, setStaff] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [openDialog, setOpenDialog] = useState(false);
  const [editingStaff, setEditingStaff] = useState(null);
  const [formData, setFormData] = useState({
    employee_id: '',
    department_id: '',
    specialization: '',
    qualification: '',
    experience_years: '',
    join_date: '',
    salary: '',
    status: 'active',
  });

  const fetchStaff = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await hrService.getStaff();
      console.log('Staff API Response:', response);
      
      let staffData = [];
      if (response.data && response.data.data) {
        staffData = response.data.data;
      } else if (response.data && Array.isArray(response.data)) {
        staffData = response.data;
      }
      
      setStaff(staffData);
      
      if (staffData.length === 0) {
        setError('No staff members found. Click "Add Staff" to create one.');
      }
    } catch (err) {
      console.error('Failed to fetch staff:', err);
      setError(err.response?.data?.message || 'Failed to load staff data');
      // Sample fallback data
      const sampleStaff = [
        { id: 1, employee_id: 'EMP001', name: 'Dr. John Smith', department: 'Cardiology', specialization: 'Cardiologist', experience_years: 10, join_date: '2020-01-15', salary: 120000, status: 'active' },
        { id: 2, employee_id: 'EMP002', name: 'Dr. Jane Doe', department: 'Pediatrics', specialization: 'Pediatrician', experience_years: 8, join_date: '2021-03-20', salary: 110000, status: 'active' },
      ];
      setStaff(sampleStaff);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStaff();
  }, []);

  const handleOpenDialog = (item = null) => {
    if (item) {
      setEditingStaff(item);
      setFormData({
        employee_id: item.employee_id || '',
        department_id: item.department_id || '',
        specialization: item.specialization || '',
        qualification: item.qualification || '',
        experience_years: item.experience_years || '',
        join_date: item.join_date || '',
        salary: item.salary || '',
        status: item.status || 'active',
      });
    } else {
      setEditingStaff(null);
      setFormData({
        employee_id: '',
        department_id: '',
        specialization: '',
        qualification: '',
        experience_years: '',
        join_date: new Date().toISOString().split('T')[0],
        salary: '',
        status: 'active',
      });
    }
    setOpenDialog(true);
  };

  const handleSubmit = async () => {
    if (!formData.employee_id) {
      toast.error('Employee ID is required');
      return;
    }

    try {
      if (editingStaff) {
        await hrService.updateStaff(editingStaff.id, formData);
        toast.success('Staff updated successfully');
      } else {
        await hrService.createStaff(formData);
        toast.success('Staff added successfully');
      }
      fetchStaff();
      setOpenDialog(false);
    } catch (err) {
      console.error('Failed to save:', err);
      toast.error(err.response?.data?.message || 'Failed to save');
    }
  };

  const handleDelete = async (id, employeeId) => {
    if (window.confirm(`Delete staff member ${employeeId}?`)) {
      try {
        await hrService.deleteStaff(id);
        toast.success('Staff deleted');
        fetchStaff();
      } catch (err) {
        console.error('Failed to delete:', err);
        toast.error(err.response?.data?.message || 'Failed to delete');
      }
    }
  };

  // Helper function to safely get department name
  const getDepartmentName = (department) => {
    if (!department) return 'N/A';
    if (typeof department === 'string') return department;
    if (typeof department === 'object') {
      return department.dept_name || department.name || 'N/A';
    }
    return 'N/A';
  };

  // Helper function to safely get name
  const getStaffName = (staffItem) => {
    if (staffItem.name) return staffItem.name;
    if (staffItem.user) {
      return staffItem.user.username || staffItem.user.name || 'N/A';
    }
    return staffItem.employee_id || 'N/A';
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'active': return '#4caf50';
      case 'inactive': return '#f44336';
      case 'on_leave': return '#ff9800';
      default: return '#9e9e9e';
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 700, mb: 1 }}>👥 Staff Management</Typography>
          <Typography variant="body1" color="text.secondary">Manage hospital staff and employees</Typography>
        </Box>
        <Box sx={{ display: 'flex', gap: 2 }}>
          <Button variant="outlined" startIcon={<RefreshIcon />} onClick={fetchStaff}>
            Refresh
          </Button>
          <Button variant="contained" startIcon={<PersonAddIcon />} onClick={() => handleOpenDialog()}>
            Add Staff
          </Button>
        </Box>
      </Box>

      {error && (
        <Alert severity="warning" sx={{ mb: 3 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      <Card sx={{ borderRadius: 3 }}>
        <CardContent>
          <TableContainer component={Paper} variant="outlined">
            <Table>
              <TableHead sx={{ bgcolor: '#f8f9fa' }}>
                <TableRow>
                  <TableCell><strong>Employee ID</strong></TableCell>
                  <TableCell><strong>Name</strong></TableCell>
                  <TableCell><strong>Department</strong></TableCell>
                  <TableCell><strong>Specialization</strong></TableCell>
                  <TableCell><strong>Experience</strong></TableCell>
                  <TableCell><strong>Join Date</strong></TableCell>
                  <TableCell><strong>Salary</strong></TableCell>
                  <TableCell><strong>Status</strong></TableCell>
                  <TableCell><strong>Actions</strong></TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {staff.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={9} align="center" sx={{ py: 4 }}>
                      <Typography color="text.secondary">No staff members found</Typography>
                    </TableCell>
                  </TableRow>
                ) : (
                  staff.map((item) => (
                    <TableRow key={item.id || item.staff_id} hover>
                      <TableCell>
                        <Typography variant="body2" sx={{ fontWeight: 500 }}>
                          {item.employee_id}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                          <Avatar sx={{ bgcolor: '#1976d2', width: 32, height: 32 }}>
                            {getStaffName(item).charAt(0).toUpperCase()}
                          </Avatar>
                          <Typography variant="body2">{getStaffName(item)}</Typography>
                        </Box>
                      </TableCell>
                      <TableCell>{getDepartmentName(item.department)}</TableCell>
                      <TableCell>{item.specialization || 'N/A'}</TableCell>
                      <TableCell>{item.experience_years ? `${item.experience_years} yrs` : 'N/A'}</TableCell>
                      <TableCell>{item.join_date || 'N/A'}</TableCell>
                      <TableCell>${item.salary ? Number(item.salary).toLocaleString() : 'N/A'}</TableCell>
                      <TableCell>
                        <Chip
                          label={item.status?.replace('_', ' ') || 'active'}
                          size="small"
                          sx={{ bgcolor: `${getStatusColor(item.status)}20`, color: getStatusColor(item.status) }}
                        />
                      </TableCell>
                      <TableCell>
                        <IconButton size="small" color="primary" onClick={() => handleOpenDialog(item)}>
                          <EditIcon />
                        </IconButton>
                        <IconButton size="small" color="error" onClick={() => handleDelete(item.id || item.staff_id, item.employee_id)}>
                          <DeleteIcon />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>

      {/* Add/Edit Dialog */}
      <Dialog open={openDialog} onClose={() => setOpenDialog(false)} maxWidth="md" fullWidth>
        <DialogTitle>{editingStaff ? 'Edit Staff' : 'Add New Staff'}</DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 2 }}>
            <Grid container spacing={2}>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Employee ID"
                  value={formData.employee_id}
                  onChange={(e) => setFormData({ ...formData, employee_id: e.target.value })}
                  required
                  helperText="Unique employee identifier"
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Department ID"
                  type="number"
                  value={formData.department_id}
                  onChange={(e) => setFormData({ ...formData, department_id: e.target.value })}
                  helperText="Department ID (1=Cardiology, 2=Pediatrics, etc.)"
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Specialization"
                  value={formData.specialization}
                  onChange={(e) => setFormData({ ...formData, specialization: e.target.value })}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Qualification"
                  value={formData.qualification}
                  onChange={(e) => setFormData({ ...formData, qualification: e.target.value })}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  type="number"
                  label="Experience (Years)"
                  value={formData.experience_years}
                  onChange={(e) => setFormData({ ...formData, experience_years: e.target.value })}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  type="date"
                  label="Join Date"
                  value={formData.join_date}
                  onChange={(e) => setFormData({ ...formData, join_date: e.target.value })}
                  InputLabelProps={{ shrink: true }}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  type="number"
                  label="Salary ($)"
                  value={formData.salary}
                  onChange={(e) => setFormData({ ...formData, salary: e.target.value })}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <FormControl fullWidth>
                  <InputLabel>Status</InputLabel>
                  <Select
                    value={formData.status}
                    label="Status"
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                  >
                    <MenuItem value="active">Active</MenuItem>
                    <MenuItem value="inactive">Inactive</MenuItem>
                    <MenuItem value="on_leave">On Leave</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
            </Grid>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDialog(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleSubmit}>
            {editingStaff ? 'Update' : 'Add'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default StaffList;