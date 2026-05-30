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
  Grid,
  Alert,
  CircularProgress,
  Tab,
  Tabs,
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Science as LabIcon,
  CheckCircle as CheckCircleIcon,
  Pending as PendingIcon,
} from '@mui/icons-material';
import { labService } from '../../services/api';
import { toast } from 'react-toastify';

const LabTestList = () => {
  const [tests, setTests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [openDialog, setOpenDialog] = useState(false);
  const [editingTest, setEditingTest] = useState(null);
  const [tabValue, setTabValue] = useState(0);
  const [formData, setFormData] = useState({
    patient_name: '',
    test_name: '',
    test_type: 'Blood Test',
    requested_by: '',
    priority: 'normal',
    notes: '',
  });

  // Fetch all tests from API
  const fetchTests = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await labService.getAll();
      console.log('Lab API response:', response.data);
      
      if (response.data && response.data.data) {
        setTests(response.data.data);
      } else if (response.data && Array.isArray(response.data)) {
        setTests(response.data);
      } else {
        setTests([]);
      }
    } catch (err) {
      console.error('Failed to fetch lab tests:', err);
      setError(err.response?.data?.message || 'Failed to connect to server');
      setTests([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTests();
  }, []);

  const handleOpenDialog = (test = null) => {
    if (test) {
      setEditingTest(test);
      setFormData({
        patient_name: test.patient_name,
        test_name: test.test_name,
        test_type: test.test_type,
        requested_by: test.requested_by,
        priority: test.priority,
        notes: test.notes || '',
      });
    } else {
      setEditingTest(null);
      setFormData({
        patient_name: '',
        test_name: '',
        test_type: 'Blood Test',
        requested_by: '',
        priority: 'normal',
        notes: '',
      });
    }
    setOpenDialog(true);
  };

  const handleSubmit = async () => {
    if (!formData.patient_name || !formData.test_name) {
      toast.error('Please fill in required fields');
      return;
    }

    try {
      if (editingTest) {
        await labService.update(editingTest.id, formData);
        toast.success('Lab test updated successfully');
      } else {
        await labService.create(formData);
        toast.success('Lab test requested successfully');
      }
      fetchTests();
      setOpenDialog(false);
    } catch (err) {
      console.error('Failed to save:', err);
      toast.error(err.response?.data?.message || 'Failed to save');
    }
  };

  const handleDelete = async (id, patientName) => {
    if (window.confirm(`Delete lab test for ${patientName}?`)) {
      try {
        await labService.delete(id);
        toast.success('Lab test deleted');
        fetchTests();
      } catch (err) {
        console.error('Failed to delete:', err);
        toast.error(err.response?.data?.message || 'Failed to delete');
      }
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed': return '#4caf50';
      case 'in-progress': return '#ff9800';
      default: return '#2196f3';
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'stat': return '#f44336';
      case 'urgent': return '#ff9800';
      default: return '#4caf50';
    }
  };

  const pendingTests = tests.filter(t => t.status !== 'completed');
  const completedTests = tests.filter(t => t.status === 'completed');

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
          <Typography variant="h4" sx={{ fontWeight: 700, mb: 1 }}>🔬 Laboratory Tests</Typography>
          <Typography variant="body1" color="text.secondary">Manage patient lab tests and results</Typography>
        </Box>
        <Button variant="contained" startIcon={<AddIcon />} onClick={() => handleOpenDialog()}>
          Request Lab Test
        </Button>
      </Box>

      {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}

      <Card sx={{ borderRadius: 3 }}>
        <CardContent>
          <Tabs value={tabValue} onChange={(e, v) => setTabValue(v)} sx={{ mb: 3 }}>
            <Tab label={`Pending (${pendingTests.length})`} />
            <Tab label={`Completed (${completedTests.length})`} />
          </Tabs>

          <TableContainer component={Paper} variant="outlined">
            <Table>
              <TableHead sx={{ bgcolor: '#f8f9fa' }}>
                <TableRow>
                  <TableCell><strong>Patient</strong></TableCell>
                  <TableCell><strong>Test Name</strong></TableCell>
                  <TableCell><strong>Type</strong></TableCell>
                  <TableCell><strong>Requested By</strong></TableCell>
                  <TableCell><strong>Priority</strong></TableCell>
                  <TableCell><strong>Status</strong></TableCell>
                  <TableCell><strong>Date</strong></TableCell>
                  <TableCell><strong>Actions</strong></TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {(tabValue === 0 ? pendingTests : completedTests).length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={8} align="center" sx={{ py: 4 }}>
                      <Typography color="text.secondary">No lab tests found</Typography>
                    </TableCell>
                  </TableRow>
                ) : (
                  (tabValue === 0 ? pendingTests : completedTests).map((test) => (
                    <TableRow key={test.id} hover>
                      <TableCell>{test.patient_name}</TableCell>
                      <TableCell>{test.test_name}</TableCell>
                      <TableCell>{test.test_type}</TableCell>
                      <TableCell>{test.requested_by}</TableCell>
                      <TableCell>
                        <Chip
                          label={test.priority}
                          size="small"
                          sx={{ bgcolor: `${getPriorityColor(test.priority)}20`, color: getPriorityColor(test.priority) }}
                        />
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={test.status || 'pending'}
                          size="small"
                          sx={{ bgcolor: `${getStatusColor(test.status)}20`, color: getStatusColor(test.status) }}
                          icon={test.status === 'completed' ? <CheckCircleIcon /> : <PendingIcon />}
                        />
                      </TableCell>
                      <TableCell>{test.requested_date?.split('T')[0] || test.created_at?.split('T')[0]}</TableCell>
                      <TableCell>
                        <IconButton size="small" color="primary" onClick={() => handleOpenDialog(test)}>
                          <EditIcon />
                        </IconButton>
                        <IconButton size="small" color="error" onClick={() => handleDelete(test.id, test.patient_name)}>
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
      <Dialog open={openDialog} onClose={() => setOpenDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>{editingTest ? 'Edit Lab Test' : 'Request Lab Test'}</DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 2 }}>
            <TextField
              fullWidth
              label="Patient Name"
              value={formData.patient_name}
              onChange={(e) => setFormData({ ...formData, patient_name: e.target.value })}
              required
            />
            <TextField
              fullWidth
              label="Test Name"
              value={formData.test_name}
              onChange={(e) => setFormData({ ...formData, test_name: e.target.value })}
              required
            />
            <FormControl fullWidth>
              <InputLabel>Test Type</InputLabel>
              <Select
                value={formData.test_type}
                label="Test Type"
                onChange={(e) => setFormData({ ...formData, test_type: e.target.value })}
              >
                <MenuItem value="Blood Test">Blood Test</MenuItem>
                <MenuItem value="Urinalysis">Urinalysis</MenuItem>
                <MenuItem value="X-Ray">X-Ray</MenuItem>
                <MenuItem value="CT Scan">CT Scan</MenuItem>
                <MenuItem value="MRI">MRI</MenuItem>
                <MenuItem value="COVID-19">COVID-19</MenuItem>
              </Select>
            </FormControl>
            <TextField
              fullWidth
              label="Requested By (Doctor Name)"
              value={formData.requested_by}
              onChange={(e) => setFormData({ ...formData, requested_by: e.target.value })}
            />
            <FormControl fullWidth>
              <InputLabel>Priority</InputLabel>
              <Select
                value={formData.priority}
                label="Priority"
                onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
              >
                <MenuItem value="normal">Normal</MenuItem>
                <MenuItem value="urgent">Urgent</MenuItem>
                <MenuItem value="stat">STAT (Immediate)</MenuItem>
              </Select>
            </FormControl>
            <TextField
              fullWidth
              label="Clinical Notes"
              multiline
              rows={3}
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDialog(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleSubmit}>
            {editingTest ? 'Update' : 'Request'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default LabTestList;