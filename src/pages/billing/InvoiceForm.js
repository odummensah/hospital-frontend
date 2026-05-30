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
  Divider,
  Card,
  CardContent,
  Alert,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  IconButton,
} from '@mui/material';
import {
  Add as AddIcon,
  Delete as DeleteIcon,
} from '@mui/icons-material';
import { useNavigate, useParams } from 'react-router-dom';
import { billingService, patientService } from '../../services/api';
import { toast } from 'react-toastify';
import { format } from 'date-fns';

const statusOptions = [
  { value: 'pending', label: 'Pending' },
  { value: 'partial', label: 'Partial' },
  { value: 'paid', label: 'Paid' },
  { value: 'cancelled', label: 'Cancelled' },
];

export default function InvoiceForm() {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditMode = !!id;
  
  const [formData, setFormData] = useState({
    patient_id: '',
    invoice_date: format(new Date(), 'yyyy-MM-dd'),
    due_date: format(new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), 'yyyy-MM-dd'),
    total_amount: 0,
    discount_amount: 0,
    tax_amount: 0,
    paid_amount: 0,
    status: 'pending',
    notes: '',
    items: [],
  });
  
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(isEditMode);
  const [errors, setErrors] = useState({});
  const [newItem, setNewItem] = useState({
    description: '',
    quantity: 1,
    unit_price: 0,
  });

  useEffect(() => {
    fetchPatients();
    if (isEditMode) {
      fetchInvoice();
    }
  }, [id]);

  const fetchPatients = async () => {
    try {
      const response = await patientService.getAll({ limit: 100 });
      setPatients(response.data.data);
    } catch (error) {
      console.error('Failed to fetch patients:', error);
    }
  };

  const fetchInvoice = async () => {
    try {
      const response = await billingService.getInvoiceById(id);
      const invoice = response.data.data;
      setFormData({
        patient_id: invoice.patient_id || '',
        invoice_date: invoice.invoice_date || format(new Date(), 'yyyy-MM-dd'),
        due_date: invoice.due_date || '',
        total_amount: invoice.total_amount || 0,
        discount_amount: invoice.discount_amount || 0,
        tax_amount: invoice.tax_amount || 0,
        paid_amount: invoice.paid_amount || 0,
        status: invoice.status || 'pending',
        notes: invoice.notes || '',
        items: invoice.items || [],
      });
    } catch (error) {
      console.error('Failed to fetch invoice:', error);
      toast.error('Failed to load invoice data');
      navigate('/invoices');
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

  const handleItemChange = (e) => {
    const { name, value } = e.target;
    setNewItem(prev => ({ ...prev, [name]: value }));
  };

  const addItem = () => {
    if (!newItem.description) {
      toast.error('Please enter item description');
      return;
    }
    if (!newItem.unit_price || newItem.unit_price <= 0) {
      toast.error('Please enter a valid unit price');
      return;
    }
    
    const totalPrice = newItem.quantity * newItem.unit_price;
    
    setFormData(prev => ({
      ...prev,
      items: [...prev.items, {
        ...newItem,
        total_price: totalPrice,
      }],
      total_amount: prev.total_amount + totalPrice,
    }));
    
    setNewItem({
      description: '',
      quantity: 1,
      unit_price: 0,
    });
  };

  const removeItem = (index) => {
    const removedItem = formData.items[index];
    setFormData(prev => ({
      ...prev,
      items: prev.items.filter((_, i) => i !== index),
      total_amount: prev.total_amount - removedItem.total_price,
    }));
  };

  const calculateBalance = () => {
    const total = parseFloat(formData.total_amount) || 0;
    const discount = parseFloat(formData.discount_amount) || 0;
    const tax = parseFloat(formData.tax_amount) || 0;
    const paid = parseFloat(formData.paid_amount) || 0;
    const subtotal = total - discount;
    const withTax = subtotal + tax;
    const balance = withTax - paid;
    return balance;
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.patient_id) newErrors.patient_id = 'Patient is required';
    if (!formData.due_date) newErrors.due_date = 'Due date is required';
    if (formData.items.length === 0) newErrors.items = 'At least one item is required';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setLoading(true);
    try {
      const balance = calculateBalance();
      const submitData = {
        patient_id: formData.patient_id,
        invoice_date: formData.invoice_date,
        due_date: formData.due_date,
        total_amount: parseFloat(formData.total_amount) || 0,
        discount_amount: parseFloat(formData.discount_amount) || 0,
        tax_amount: parseFloat(formData.tax_amount) || 0,
        paid_amount: parseFloat(formData.paid_amount) || 0,
        status: balance <= 0 ? 'paid' : formData.status,
        notes: formData.notes,
        items: formData.items.map(item => ({
          description: item.description,
          quantity: item.quantity,
          unit_price: item.unit_price,
          total_price: item.total_price,
        })),
      };
      
      if (isEditMode) {
        await billingService.updateInvoice(id, submitData);
        toast.success('Invoice updated successfully');
      } else {
        await billingService.createInvoice(submitData);
        toast.success('Invoice created successfully');
      }
      navigate('/invoices');
    } catch (error) {
      console.error('Failed to save invoice:', error);
      const message = error.response?.data?.message || 'Failed to save invoice';
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  const balance = calculateBalance();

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
        {isEditMode ? 'Edit Invoice' : 'Create New Invoice'}
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        {isEditMode ? 'Update invoice details' : 'Create a new invoice for a patient'}
      </Typography>

      <form onSubmit={handleSubmit}>
        <Paper sx={{ p: 3, mb: 3 }}>
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <FormControl fullWidth required error={!!errors.patient_id}>
                <InputLabel>Patient</InputLabel>
                <Select
                  name="patient_id"
                  value={formData.patient_id}
                  onChange={handleChange}
                  label="Patient"
                >
                  {patients.map(patient => (
                    <MenuItem key={patient.patient_id} value={patient.patient_id}>
                      {patient.first_name} {patient.last_name} - {patient.phone}
                    </MenuItem>
                  ))}
                </Select>
                {errors.patient_id && <FormHelperText>{errors.patient_id}</FormHelperText>}
              </FormControl>
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Invoice Date"
                name="invoice_date"
                type="date"
                value={formData.invoice_date}
                onChange={handleChange}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Due Date"
                name="due_date"
                type="date"
                value={formData.due_date}
                onChange={handleChange}
                InputLabelProps={{ shrink: true }}
                required
                error={!!errors.due_date}
                helperText={errors.due_date}
              />
            </Grid>

            <Grid item xs={12} md={6}>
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
                placeholder="Additional notes or payment terms"
              />
            </Grid>
          </Grid>
        </Paper>

        {/* Invoice Items Section */}
        <Paper sx={{ p: 3, mb: 3 }}>
          <Typography variant="h6" fontWeight="600" sx={{ mb: 2 }}>
            Invoice Items
          </Typography>
          
          {errors.items && (
            <Alert severity="error" sx={{ mb: 2 }}>{errors.items}</Alert>
          )}
          
          {/* Add Item Form */}
          <Grid container spacing={2} sx={{ mb: 3 }} alignItems="center">
            <Grid item xs={12} md={5}>
              <TextField
                fullWidth
                size="small"
                label="Description"
                name="description"
                value={newItem.description}
                onChange={handleItemChange}
                placeholder="Item description"
              />
            </Grid>
            <Grid item xs={12} md={2}>
              <TextField
                fullWidth
                size="small"
                label="Quantity"
                name="quantity"
                type="number"
                value={newItem.quantity}
                onChange={handleItemChange}
              />
            </Grid>
            <Grid item xs={12} md={3}>
              <TextField
                fullWidth
                size="small"
                label="Unit Price"
                name="unit_price"
                type="number"
                value={newItem.unit_price}
                onChange={handleItemChange}
                InputProps={{ startAdornment: <span>$</span> }}
              />
            </Grid>
            <Grid item xs={12} md={2}>
              <Button
                fullWidth
                variant="contained"
                onClick={addItem}
                sx={{ height: '100%' }}
              >
                <AddIcon /> Add Item
              </Button>
            </Grid>
          </Grid>

          {/* Items List Table */}
          {formData.items.length > 0 ? (
            <TableContainer component={Card} variant="outlined">
              <Table size="small">
                <TableHead>
                  <TableRow sx={{ bgcolor: '#f5f5f5' }}>
                    <TableCell>Description</TableCell>
                    <TableCell align="center">Quantity</TableCell>
                    <TableCell align="right">Unit Price</TableCell>
                    <TableCell align="right">Total</TableCell>
                    <TableCell align="center">Action</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {formData.items.map((item, index) => (
                    <TableRow key={index}>
                      <TableCell>{item.description}</TableCell>
                      <TableCell align="center">{item.quantity}</TableCell>
                      <TableCell align="right">${parseFloat(item.unit_price).toFixed(2)}</TableCell>
                      <TableCell align="right">${parseFloat(item.total_price).toFixed(2)}</TableCell>
                      <TableCell align="center">
                        <IconButton size="small" color="error" onClick={() => removeItem(index)}>
                          <DeleteIcon />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          ) : (
            <Alert severity="info">No items added yet. Add items to the invoice.</Alert>
          )}
        </Paper>

        {/* Financial Summary */}
        <Paper sx={{ p: 3, mb: 3 }}>
          <Typography variant="h6" fontWeight="600" sx={{ mb: 2 }}>
            Financial Summary
          </Typography>
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Subtotal"
                value={`$${(parseFloat(formData.total_amount) || 0).toFixed(2)}`}
                disabled
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Discount"
                name="discount_amount"
                type="number"
                value={formData.discount_amount}
                onChange={handleChange}
                InputProps={{ startAdornment: <span>$</span> }}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Tax"
                name="tax_amount"
                type="number"
                value={formData.tax_amount}
                onChange={handleChange}
                InputProps={{ startAdornment: <span>$</span> }}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Amount Paid"
                name="paid_amount"
                type="number"
                value={formData.paid_amount}
                onChange={handleChange}
                InputProps={{ startAdornment: <span>$</span> }}
              />
            </Grid>
            <Grid item xs={12}>
              <Divider />
            </Grid>
            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                label="Total"
                value={`$${(parseFloat(formData.total_amount) || 0).toFixed(2)}`}
                disabled
              />
            </Grid>
            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                label="Total After Discount & Tax"
                value={`$${(parseFloat(formData.total_amount) - parseFloat(formData.discount_amount) + parseFloat(formData.tax_amount)).toFixed(2)}`}
                disabled
              />
            </Grid>
            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                label="Balance Due"
                value={`$${balance.toFixed(2)}`}
                disabled
                sx={{
                  '& .MuiInputBase-root': {
                    bgcolor: balance > 0 ? '#ffebee' : '#e8f5e9',
                  },
                }}
              />
            </Grid>
          </Grid>
        </Paper>

        <Box sx={{ display: 'flex', gap: 2, justifyContent: 'flex-end' }}>
          <Button variant="outlined" onClick={() => navigate('/invoices')}>
            Cancel
          </Button>
          <Button type="submit" variant="contained" disabled={loading}>
            {loading ? <CircularProgress size={24} /> : (isEditMode ? 'Update Invoice' : 'Create Invoice')}
          </Button>
        </Box>
      </form>
    </Box>
  );
}