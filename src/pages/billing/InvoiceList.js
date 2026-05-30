import React, { useState } from 'react';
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
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Receipt as ReceiptIcon,
  Print as PrintIcon,
  Visibility as ViewIcon,
} from '@mui/icons-material';
import { billingService } from '../../services/api';
import { toast } from 'react-toastify';
import useDataFetch from '../../hooks/useDataFetch';

// Sample invoice data
const sampleInvoices = [
  { id: 1, invoice_number: 'INV-001', patient_name: 'John Doe', amount: 250, status: 'paid', date: '2024-05-01', type: 'Consultation' },
  { id: 2, invoice_number: 'INV-002', patient_name: 'Jane Smith', amount: 450, status: 'pending', date: '2024-05-01', type: 'Lab Tests' },
  { id: 3, invoice_number: 'INV-003', patient_name: 'Mike Johnson', amount: 150, status: 'pending', date: '2024-04-30', type: 'Pharmacy' },
  { id: 4, invoice_number: 'INV-004', patient_name: 'Sarah Williams', amount: 800, status: 'paid', date: '2024-04-29', type: 'Surgery' },
  { id: 5, invoice_number: 'INV-005', patient_name: 'Robert Brown', amount: 95, status: 'overdue', date: '2024-04-28', type: 'Consultation' },
];

const InvoiceList = () => {
  const { data: invoices, setData: setInvoices, loading, error, refetch } = useDataFetch(
    () => billingService.getAll(),
    sampleInvoices,
    'invoices'
  );
  
  const [openDialog, setOpenDialog] = useState(false);
  const [editingInvoice, setEditingInvoice] = useState(null);
  const [formData, setFormData] = useState({
    patient_name: '',
    amount: '',
    type: 'Consultation',
    status: 'pending',
    date: new Date().toISOString().split('T')[0],
  });

  const handleOpenDialog = (invoice = null) => {
    if (invoice) {
      setEditingInvoice(invoice);
      setFormData({
        patient_name: invoice.patient_name,
        amount: invoice.amount,
        type: invoice.type,
        status: invoice.status,
        date: invoice.date,
      });
    } else {
      setEditingInvoice(null);
      setFormData({
        patient_name: '',
        amount: '',
        type: 'Consultation',
        status: 'pending',
        date: new Date().toISOString().split('T')[0],
      });
    }
    setOpenDialog(true);
  };

  const handleSubmit = () => {
    if (!formData.patient_name || !formData.amount) {
      toast.error('Please fill in required fields');
      return;
    }

    if (editingInvoice) {
      const updatedInvoices = invoices.map(inv => 
        inv.id === editingInvoice.id 
          ? { ...inv, ...formData }
          : inv
      );
      setInvoices(updatedInvoices);
      toast.success('Invoice updated successfully');
    } else {
      const newInvoice = {
        id: invoices.length + 1,
        invoice_number: `INV-${String(invoices.length + 1).padStart(3, '0')}`,
        ...formData,
      };
      setInvoices([newInvoice, ...invoices]);
      toast.success('Invoice created successfully');
    }
    setOpenDialog(false);
  };

  const handleDelete = (id, patientName) => {
    if (window.confirm(`Delete invoice for ${patientName}?`)) {
      setInvoices(invoices.filter(inv => inv.id !== id));
      toast.success('Invoice deleted');
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'paid': return '#4caf50';
      case 'pending': return '#ff9800';
      case 'overdue': return '#f44336';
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
          <Typography variant="h4" sx={{ fontWeight: 700, mb: 1 }}>💰 Billing & Invoices</Typography>
          <Typography variant="body1" color="text.secondary">Manage patient invoices and payments</Typography>
        </Box>
        <Button variant="contained" startIcon={<AddIcon />} onClick={() => handleOpenDialog()}>
          New Invoice
        </Button>
      </Box>

      {error && <Alert severity="warning" sx={{ mb: 3 }}>{error}</Alert>}

      <Card sx={{ borderRadius: 3 }}>
        <CardContent>
          <TableContainer component={Paper} variant="outlined">
            <Table>
              <TableHead sx={{ bgcolor: '#f8f9fa' }}>
                <TableRow>
                  <TableCell><strong>Invoice #</strong></TableCell>
                  <TableCell><strong>Patient</strong></TableCell>
                  <TableCell><strong>Type</strong></TableCell>
                  <TableCell><strong>Amount</strong></TableCell>
                  <TableCell><strong>Date</strong></TableCell>
                  <TableCell><strong>Status</strong></TableCell>
                  <TableCell><strong>Actions</strong></TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {invoices.length === 0 ? (
                  <TableRow><TableCell colSpan={7} align="center">No invoices found</TableCell></TableRow>
                ) : (
                  invoices.map((inv) => (
                    <TableRow key={inv.id} hover>
                      <TableCell>{inv.invoice_number}</TableCell>
                      <TableCell>{inv.patient_name}</TableCell>
                      <TableCell>{inv.type}</TableCell>
                      <TableCell>${inv.amount}</TableCell>
                      <TableCell>{inv.date}</TableCell>
                      <TableCell>
                        <Chip label={inv.status} size="small" sx={{ bgcolor: `${getStatusColor(inv.status)}20`, color: getStatusColor(inv.status) }} />
                      </TableCell>
                      <TableCell>
                        <IconButton size="small" color="primary" onClick={() => handleOpenDialog(inv)}><EditIcon /></IconButton>
                        <IconButton size="small" color="error" onClick={() => handleDelete(inv.id, inv.patient_name)}><DeleteIcon /></IconButton>
                        <IconButton size="small" color="secondary"><PrintIcon /></IconButton>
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
        <DialogTitle>{editingInvoice ? 'Edit Invoice' : 'New Invoice'}</DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 2 }}>
            <TextField fullWidth label="Patient Name" value={formData.patient_name} onChange={(e) => setFormData({ ...formData, patient_name: e.target.value })} required />
            <TextField fullWidth type="number" label="Amount ($)" value={formData.amount} onChange={(e) => setFormData({ ...formData, amount: e.target.value })} required />
            <FormControl fullWidth>
              <InputLabel>Service Type</InputLabel>
              <Select value={formData.type} label="Service Type" onChange={(e) => setFormData({ ...formData, type: e.target.value })}>
                <MenuItem value="Consultation">Consultation</MenuItem>
                <MenuItem value="Lab Tests">Lab Tests</MenuItem>
                <MenuItem value="Pharmacy">Pharmacy</MenuItem>
                <MenuItem value="Surgery">Surgery</MenuItem>
                <MenuItem value="Admission">Admission</MenuItem>
              </Select>
            </FormControl>
            <FormControl fullWidth>
              <InputLabel>Status</InputLabel>
              <Select value={formData.status} label="Status" onChange={(e) => setFormData({ ...formData, status: e.target.value })}>
                <MenuItem value="pending">Pending</MenuItem>
                <MenuItem value="paid">Paid</MenuItem>
                <MenuItem value="overdue">Overdue</MenuItem>
              </Select>
            </FormControl>
            <TextField fullWidth type="date" label="Date" value={formData.date} onChange={(e) => setFormData({ ...formData, date: e.target.value })} InputLabelProps={{ shrink: true }} />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDialog(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleSubmit}>{editingInvoice ? 'Update' : 'Create'}</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default InvoiceList;