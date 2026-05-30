import React, { useState } from 'react';
import {
  Box,
  Grid,
  Typography,
  Card,
  CardContent,
  Avatar,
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
  Tabs,
  Tab,
  TextField,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  LinearProgress,
  Alert,
  Snackbar,
} from '@mui/material';
import {
  LocalPharmacy as PharmacyIcon,
  Inventory as InventoryIcon,
  Warning as AlertIcon,
  CheckCircle as CheckCircleIcon,
  Pending as PendingIcon,
  Add as AddIcon,
  Remove as RemoveIcon,
  History as HistoryIcon,
  Print as PrintIcon,
  Search as SearchIcon,
} from '@mui/icons-material';

const PharmacyDashboard = () => {
  const [loading, setLoading] = useState(false);
  const [tabValue, setTabValue] = useState(0);
  const [openDispenseDialog, setOpenDispenseDialog] = useState(false);
  const [selectedPrescription, setSelectedPrescription] = useState(null);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  
  // State for dashboard data
  const [stats, setStats] = useState({
    lowStock: 8,
    expiringSoon: 5,
    todayDispensed: 42,
    pendingOrders: 12,
  });
  
  const [inventory, setInventory] = useState([
    { id: 1, name: 'Amoxicillin', category: 'Antibiotic', stock: 50, reorderLevel: 100, unit: 'capsules', expiryDate: '2025-06-15', status: 'critical' },
    { id: 2, name: 'Paracetamol', category: 'Analgesic', stock: 80, reorderLevel: 100, unit: 'tablets', expiryDate: '2025-08-20', status: 'low' },
    { id: 3, name: 'Insulin', category: 'Hormone', stock: 30, reorderLevel: 50, unit: 'vials', expiryDate: '2024-12-10', status: 'critical' },
    { id: 4, name: 'Aspirin', category: 'Analgesic', stock: 45, reorderLevel: 60, unit: 'tablets', expiryDate: '2025-04-01', status: 'low' },
    { id: 5, name: 'Lisinopril', category: 'Antihypertensive', stock: 120, reorderLevel: 80, unit: 'tablets', expiryDate: '2025-10-30', status: 'adequate' },
    { id: 6, name: 'Metformin', category: 'Antidiabetic', stock: 200, reorderLevel: 100, unit: 'tablets', expiryDate: '2025-09-15', status: 'adequate' },
  ]);
  
  const [pendingPrescriptions, setPendingPrescriptions] = useState([
    { id: 1, patient: 'John Doe', medicine: 'Amoxicillin', quantity: 2, dosage: '500mg', doctor: 'Dr. Smith', prescribedDate: '2024-05-01', status: 'pending' },
    { id: 2, patient: 'Jane Smith', medicine: 'Lisinopril', quantity: 1, dosage: '10mg', doctor: 'Dr. Johnson', prescribedDate: '2024-05-01', status: 'pending' },
    { id: 3, patient: 'Mike Johnson', medicine: 'Metformin', quantity: 3, dosage: '850mg', doctor: 'Dr. Williams', prescribedDate: '2024-04-30', status: 'processing' },
    { id: 4, patient: 'Sarah Williams', medicine: 'Insulin', quantity: 2, dosage: '100 units/ml', doctor: 'Dr. Brown', prescribedDate: '2024-04-30', status: 'pending' },
    { id: 5, patient: 'Robert Brown', medicine: 'Paracetamol', quantity: 1, dosage: '500mg', doctor: 'Dr. Smith', prescribedDate: '2024-04-29', status: 'pending' },
  ]);
  
  const [dispensedHistory, setDispensedHistory] = useState([
    { id: 6, patient: 'Emily Davis', medicine: 'Aspirin', quantity: 1, dispensedBy: 'Pharmacist', dispensedDate: '2024-05-01', status: 'dispensed' },
    { id: 7, patient: 'David Wilson', medicine: 'Amoxicillin', quantity: 2, dispensedBy: 'Pharmacist', dispensedDate: '2024-05-01', status: 'dispensed' },
  ]);

  const getStatusColor = (status) => {
    switch (status) {
      case 'critical': return '#f44336';
      case 'low': return '#ff9800';
      case 'adequate': return '#4caf50';
      case 'pending': return '#ff9800';
      case 'processing': return '#2196f3';
      case 'dispensed': return '#4caf50';
      default: return '#9e9e9e';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'critical':
      case 'low':
        return <AlertIcon sx={{ fontSize: 16 }} />;
      case 'adequate':
      case 'dispensed':
        return <CheckCircleIcon sx={{ fontSize: 16 }} />;
      case 'pending':
      case 'processing':
        return <PendingIcon sx={{ fontSize: 16 }} />;
      default:
        return <PharmacyIcon sx={{ fontSize: 16 }} />;
    }
  };

  const handleOpenDispense = (prescription) => {
    setSelectedPrescription(prescription);
    setOpenDispenseDialog(true);
  };

  const handleDispense = () => {
    // Update inventory stock
    const updatedInventory = inventory.map(item => {
      if (item.name === selectedPrescription.medicine) {
        return { ...item, stock: item.stock - selectedPrescription.quantity };
      }
      return item;
    });
    setInventory(updatedInventory);
    
    // Move to dispensed history
    const newDispensed = {
      id: Date.now(),
      patient: selectedPrescription.patient,
      medicine: selectedPrescription.medicine,
      quantity: selectedPrescription.quantity,
      dispensedBy: 'Current Pharmacist',
      dispensedDate: new Date().toISOString().split('T')[0],
      status: 'dispensed',
    };
    setDispensedHistory([newDispensed, ...dispensedHistory]);
    
    // Remove from pending
    setPendingPrescriptions(pendingPrescriptions.filter(p => p.id !== selectedPrescription.id));
    
    // Update stats
    setStats({
      ...stats,
      todayDispensed: stats.todayDispensed + 1,
      pendingOrders: stats.pendingOrders - 1,
    });
    
    setOpenDispenseDialog(false);
    setSnackbar({ open: true, message: `Dispensed ${selectedPrescription.medicine} to ${selectedPrescription.patient}`, severity: 'success' });
  };

  const handleReorder = (medicine) => {
    setSnackbar({ open: true, message: `Reorder placed for ${medicine}`, severity: 'info' });
  };

  if (loading) {
    return (
      <Box sx={{ width: '100%' }}>
        <LinearProgress />
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3 }}>
      {/* Welcome Section */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" gutterBottom sx={{ fontWeight: 600 }}>
          Welcome to the Pharmacy! 💊
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Inventory management and prescription dispensing
        </Typography>
      </Box>

      {/* Statistics Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ height: '100%', bgcolor: '#fce4ec' }}>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Box>
                  <Typography color="#c62828" variant="body2" gutterBottom>
                    Low Stock Items
                  </Typography>
                  <Typography variant="h3" sx={{ fontWeight: 700, color: '#c62828' }}>
                    {stats.lowStock}
                  </Typography>
                </Box>
                <Avatar sx={{ bgcolor: '#c6282820', color: '#c62828', width: 56, height: 56 }}>
                  <AlertIcon sx={{ fontSize: 32 }} />
                </Avatar>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ height: '100%', bgcolor: '#fff3e0' }}>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Box>
                  <Typography color="#ed6c02" variant="body2" gutterBottom>
                    Expiring Soon
                  </Typography>
                  <Typography variant="h3" sx={{ fontWeight: 700, color: '#ed6c02' }}>
                    {stats.expiringSoon}
                  </Typography>
                </Box>
                <Avatar sx={{ bgcolor: '#ed6c0220', color: '#ed6c02', width: 56, height: 56 }}>
                  <HistoryIcon sx={{ fontSize: 32 }} />
                </Avatar>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ height: '100%', bgcolor: '#e8f5e9' }}>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Box>
                  <Typography color="#2e7d32" variant="body2" gutterBottom>
                    Today's Dispensed
                  </Typography>
                  <Typography variant="h3" sx={{ fontWeight: 700, color: '#2e7d32' }}>
                    {stats.todayDispensed}
                  </Typography>
                </Box>
                <Avatar sx={{ bgcolor: '#2e7d3220', color: '#2e7d32', width: 56, height: 56 }}>
                  <CheckCircleIcon sx={{ fontSize: 32 }} />
                </Avatar>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ height: '100%', bgcolor: '#e3f2fd' }}>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Box>
                  <Typography color="#1976d2" variant="body2" gutterBottom>
                    Pending Orders
                  </Typography>
                  <Typography variant="h3" sx={{ fontWeight: 700, color: '#1976d2' }}>
                    {stats.pendingOrders}
                  </Typography>
                </Box>
                <Avatar sx={{ bgcolor: '#1976d220', color: '#1976d2', width: 56, height: 56 }}>
                  <PendingIcon sx={{ fontSize: 32 }} />
                </Avatar>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Alerts Section for Low Stock */}
      {inventory.filter(i => i.status === 'critical').length > 0 && (
        <Alert severity="error" sx={{ mb: 3 }}>
          <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
            Critical Stock Alert!
          </Typography>
          <Typography variant="body2">
            {inventory.filter(i => i.status === 'critical').map(i => i.name).join(', ')} - Immediate reorder required!
          </Typography>
        </Alert>
      )}

      {/* Tabs Section */}
      <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
        <Tabs value={tabValue} onChange={(e, v) => setTabValue(v)}>
          <Tab label="💊 Pending Prescriptions" />
          <Tab label="📦 Inventory Management" />
          <Tab label="📜 Dispensing History" />
        </Tabs>
      </Box>

      {/* Tab 1: Pending Prescriptions */}
      {tabValue === 0 && (
        <Card>
          <CardContent>
            <Typography variant="h6" sx={{ fontWeight: 600, mb: 3 }}>
              Prescriptions Awaiting Dispensing
            </Typography>
            <TableContainer component={Paper} variant="outlined">
              <Table>
                <TableHead sx={{ bgcolor: '#f5f5f5' }}>
                  <TableRow>
                    <TableCell><strong>Patient</strong></TableCell>
                    <TableCell><strong>Medicine</strong></TableCell>
                    <TableCell><strong>Dosage</strong></TableCell>
                    <TableCell><strong>Quantity</strong></TableCell>
                    <TableCell><strong>Doctor</strong></TableCell>
                    <TableCell><strong>Prescribed Date</strong></TableCell>
                    <TableCell><strong>Status</strong></TableCell>
                    <TableCell><strong>Action</strong></TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {pendingPrescriptions.map((pres) => (
                    <TableRow key={pres.id} hover>
                      <TableCell>{pres.patient}</TableCell>
                      <TableCell>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <PharmacyIcon sx={{ fontSize: 18, color: '#1976d2' }} />
                          {pres.medicine}
                        </Box>
                      </TableCell>
                      <TableCell>{pres.dosage}</TableCell>
                      <TableCell>{pres.quantity}</TableCell>
                      <TableCell>{pres.doctor}</TableCell>
                      <TableCell>{pres.prescribedDate}</TableCell>
                      <TableCell>
                        <Chip
                          icon={getStatusIcon(pres.status)}
                          label={pres.status}
                          size="small"
                          sx={{
                            bgcolor: `${getStatusColor(pres.status)}20`,
                            color: getStatusColor(pres.status),
                          }}
                        />
                      </TableCell>
                      <TableCell>
                        <Button
                          size="small"
                          variant="contained"
                          startIcon={<CheckCircleIcon />}
                          onClick={() => handleOpenDispense(pres)}
                        >
                          Dispense
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </CardContent>
        </Card>
      )}

      {/* Tab 2: Inventory Management */}
      {tabValue === 1 && (
        <Card>
          <CardContent>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
              <Typography variant="h6" sx={{ fontWeight: 600 }}>
                Medicine Inventory
              </Typography>
              <Button variant="contained" startIcon={<AddIcon />} size="small">
                Add New Medicine
              </Button>
            </Box>
            <TableContainer component={Paper} variant="outlined">
              <Table>
                <TableHead sx={{ bgcolor: '#f5f5f5' }}>
                  <TableRow>
                    <TableCell><strong>Medicine</strong></TableCell>
                    <TableCell><strong>Category</strong></TableCell>
                    <TableCell><strong>Stock</strong></TableCell>
                    <TableCell><strong>Unit</strong></TableCell>
                    <TableCell><strong>Expiry Date</strong></TableCell>
                    <TableCell><strong>Status</strong></TableCell>
                    <TableCell><strong>Action</strong></TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {inventory.map((item) => (
                    <TableRow key={item.id} hover>
                      <TableCell>
                        <Typography variant="body2" sx={{ fontWeight: 500 }}>
                          {item.name}
                        </Typography>
                      </TableCell>
                      <TableCell>{item.category}</TableCell>
                      <TableCell>
                        <Typography
                          variant="body2"
                          sx={{
                            fontWeight: item.status === 'critical' ? 700 : 400,
                            color: item.status === 'critical' ? '#f44336' : item.status === 'low' ? '#ff9800' : 'inherit',
                          }}
                        >
                          {item.stock} {item.unit}
                        </Typography>
                      </TableCell>
                      <TableCell>{item.unit}</TableCell>
                      <TableCell>{item.expiryDate}</TableCell>
                      <TableCell>
                        <Chip
                          icon={getStatusIcon(item.status)}
                          label={item.status}
                          size="small"
                          sx={{
                            bgcolor: `${getStatusColor(item.status)}20`,
                            color: getStatusColor(item.status),
                          }}
                        />
                      </TableCell>
                      <TableCell>
                        {item.status !== 'adequate' && (
                          <Button
                            size="small"
                            variant="outlined"
                            onClick={() => handleReorder(item.name)}
                          >
                            Reorder
                          </Button>
                        )}
                        <IconButton size="small" color="primary">
                          <RemoveIcon />
                        </IconButton>
                        <IconButton size="small" color="primary">
                          <AddIcon />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </CardContent>
        </Card>
      )}

      {/* Tab 3: Dispensing History */}
      {tabValue === 2 && (
        <Card>
          <CardContent>
            <Typography variant="h6" sx={{ fontWeight: 600, mb: 3 }}>
              Recent Dispensing History
            </Typography>
            <TableContainer component={Paper} variant="outlined">
              <Table>
                <TableHead sx={{ bgcolor: '#f5f5f5' }}>
                  <TableRow>
                    <TableCell><strong>Patient</strong></TableCell>
                    <TableCell><strong>Medicine</strong></TableCell>
                    <TableCell><strong>Quantity</strong></TableCell>
                    <TableCell><strong>Dispensed By</strong></TableCell>
                    <TableCell><strong>Date</strong></TableCell>
                    <TableCell><strong>Status</strong></TableCell>
                    <TableCell><strong>Action</strong></TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {dispensedHistory.map((record) => (
                    <TableRow key={record.id} hover>
                      <TableCell>{record.patient}</TableCell>
                      <TableCell>{record.medicine}</TableCell>
                      <TableCell>{record.quantity}</TableCell>
                      <TableCell>{record.dispensedBy}</TableCell>
                      <TableCell>{record.dispensedDate}</TableCell>
                      <TableCell>
                        <Chip
                          icon={getStatusIcon(record.status)}
                          label={record.status}
                          size="small"
                          sx={{
                            bgcolor: `${getStatusColor(record.status)}20`,
                            color: getStatusColor(record.status),
                          }}
                        />
                      </TableCell>
                      <TableCell>
                        <IconButton size="small" color="primary">
                          <PrintIcon />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </CardContent>
        </Card>
      )}

      {/* Quick Actions */}
      <Box sx={{ mt: 4 }}>
        <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
          Quick Actions
        </Typography>
        <Grid container spacing={2}>
          <Grid item>
            <Button variant="contained" startIcon={<AddIcon />}>
              Add Stock
            </Button>
          </Grid>
          <Grid item>
            <Button variant="outlined" startIcon={<SearchIcon />}>
              Check Expiry
            </Button>
          </Grid>
          <Grid item>
            <Button variant="outlined" startIcon={<PrintIcon />}>
              Print Report
            </Button>
          </Grid>
          <Grid item>
            <Button variant="outlined" startIcon={<InventoryIcon />}>
              Stock Take
            </Button>
          </Grid>
        </Grid>
      </Box>

      {/* Dispense Confirmation Dialog */}
      <Dialog open={openDispenseDialog} onClose={() => setOpenDispenseDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <CheckCircleIcon color="success" />
            <Typography variant="h6">Confirm Dispensing</Typography>
          </Box>
        </DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 2 }}>
            <Paper sx={{ p: 2, bgcolor: '#f5f5f5' }}>
              <Grid container spacing={2}>
                <Grid item xs={12}>
                  <Typography variant="body2" color="text.secondary">Patient:</Typography>
                  <Typography variant="body1" sx={{ fontWeight: 500 }}>{selectedPrescription?.patient}</Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="body2" color="text.secondary">Medicine:</Typography>
                  <Typography variant="body1">{selectedPrescription?.medicine}</Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="body2" color="text.secondary">Quantity:</Typography>
                  <Typography variant="body1">{selectedPrescription?.quantity}</Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="body2" color="text.secondary">Dosage:</Typography>
                  <Typography variant="body1">{selectedPrescription?.dosage}</Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="body2" color="text.secondary">Doctor:</Typography>
                  <Typography variant="body1">{selectedPrescription?.doctor}</Typography>
                </Grid>
              </Grid>
            </Paper>
            
            <Alert severity="info">
              Please verify the patient identity before dispensing medication.
            </Alert>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDispenseDialog(false)}>Cancel</Button>
          <Button variant="contained" color="success" onClick={handleDispense}>
            Confirm Dispense
          </Button>
        </DialogActions>
      </Dialog>

      {/* Snackbar for notifications */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        <Alert severity={snackbar.severity} onClose={() => setSnackbar({ ...snackbar, open: false })}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default PharmacyDashboard;