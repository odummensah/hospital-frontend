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
import { pharmacyService, medicineService } from '../../services/api';
import { toast } from 'react-toastify';
import { format } from 'date-fns';

const locations = ['Shelf A1', 'Shelf A2', 'Shelf B1', 'Shelf B2', 'Cold Storage', 'Warehouse'];

export default function PharmacyStockForm() {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditMode = !!id;
  
  const [formData, setFormData] = useState({
    medicine_id: '',
    batch_number: '',
    expiry_date: '',
    quantity: '',
    purchase_price: '',
    selling_price: '',
    location: '',
    status: 'available',
  });
  
  const [medicines, setMedicines] = useState([]);
  const [loading, setLoading] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(isEditMode);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    fetchMedicines();
    if (isEditMode) {
      fetchStock();
    }
  }, [id]);

  const fetchMedicines = async () => {
    try {
      const response = await medicineService.getAll();
      setMedicines(response.data.data);
    } catch (error) {
      console.error('Failed to fetch medicines:', error);
    }
  };

  const fetchStock = async () => {
    try {
      const response = await pharmacyService.getStockById(id);
      const stock = response.data.data;
      setFormData({
        medicine_id: stock.medicine_id || '',
        batch_number: stock.batch_number || '',
        expiry_date: stock.expiry_date || '',
        quantity: stock.quantity || '',
        purchase_price: stock.purchase_price || '',
        selling_price: stock.selling_price || '',
        location: stock.location || '',
        status: stock.status || 'available',
      });
    } catch (error) {
      console.error('Failed to fetch stock:', error);
      toast.error('Failed to load stock data');
      navigate('/pharmacy/stock');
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
    if (!formData.medicine_id) newErrors.medicine_id = 'Medicine is required';
    if (!formData.batch_number) newErrors.batch_number = 'Batch number is required';
    if (!formData.expiry_date) newErrors.expiry_date = 'Expiry date is required';
    if (!formData.quantity) newErrors.quantity = 'Quantity is required';
    if (formData.quantity && parseInt(formData.quantity) < 0) {
      newErrors.quantity = 'Quantity cannot be negative';
    }
    if (formData.purchase_price && parseFloat(formData.purchase_price) < 0) {
      newErrors.purchase_price = 'Purchase price cannot be negative';
    }
    if (formData.selling_price && parseFloat(formData.selling_price) < 0) {
      newErrors.selling_price = 'Selling price cannot be negative';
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
        await pharmacyService.updateStock(id, formData);
        toast.success('Stock updated successfully');
      } else {
        await pharmacyService.createStock(formData);
        toast.success('Stock added successfully');
      }
      navigate('/pharmacy/stock');
    } catch (error) {
      console.error('Failed to save stock:', error);
      const message = error.response?.data?.message || 'Failed to save stock';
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
        {isEditMode ? 'Edit Stock Item' : 'Add New Stock Item'}
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        {isEditMode ? 'Update stock information' : 'Add new medicine stock to inventory'}
      </Typography>

      <form onSubmit={handleSubmit}>
        <Paper sx={{ p: 3, mb: 3 }}>
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <FormControl fullWidth required error={!!errors.medicine_id}>
                <InputLabel>Medicine</InputLabel>
                <Select
                  name="medicine_id"
                  value={formData.medicine_id}
                  onChange={handleChange}
                  label="Medicine"
                >
                  {medicines.map(medicine => (
                    <MenuItem key={medicine.medicine_id} value={medicine.medicine_id}>
                      {medicine.medicine_name} - {medicine.generic_name || ''}
                    </MenuItem>
                  ))}
                </Select>
                {errors.medicine_id && <FormHelperText>{errors.medicine_id}</FormHelperText>}
              </FormControl>
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Batch Number"
                name="batch_number"
                value={formData.batch_number}
                onChange={handleChange}
                error={!!errors.batch_number}
                helperText={errors.batch_number}
                required
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Expiry Date"
                name="expiry_date"
                type="date"
                value={formData.expiry_date}
                onChange={handleChange}
                error={!!errors.expiry_date}
                helperText={errors.expiry_date}
                InputLabelProps={{ shrink: true }}
                required
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Quantity"
                name="quantity"
                type="number"
                value={formData.quantity}
                onChange={handleChange}
                error={!!errors.quantity}
                helperText={errors.quantity}
                required
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Purchase Price"
                name="purchase_price"
                type="number"
                value={formData.purchase_price}
                onChange={handleChange}
                error={!!errors.purchase_price}
                helperText={errors.purchase_price}
                InputProps={{ startAdornment: <span>$</span> }}
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Selling Price"
                name="selling_price"
                type="number"
                value={formData.selling_price}
                onChange={handleChange}
                error={!!errors.selling_price}
                helperText={errors.selling_price}
                InputProps={{ startAdornment: <span>$</span> }}
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <FormControl fullWidth>
                <InputLabel>Location</InputLabel>
                <Select
                  name="location"
                  value={formData.location}
                  onChange={handleChange}
                  label="Location"
                >
                  <MenuItem value="">None</MenuItem>
                  {locations.map(loc => (
                    <MenuItem key={loc} value={loc}>{loc}</MenuItem>
                  ))}
                </Select>
              </FormControl>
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
                  <MenuItem value="available">Available</MenuItem>
                  <MenuItem value="low_stock">Low Stock</MenuItem>
                  <MenuItem value="expired">Expired</MenuItem>
                  <MenuItem value="sold_out">Sold Out</MenuItem>
                </Select>
              </FormControl>
            </Grid>
          </Grid>
        </Paper>

        <Box sx={{ display: 'flex', gap: 2, justifyContent: 'flex-end' }}>
          <Button variant="outlined" onClick={() => navigate('/pharmacy/stock')}>
            Cancel
          </Button>
          <Button type="submit" variant="contained" disabled={loading}>
            {loading ? <CircularProgress size={24} /> : (isEditMode ? 'Update Stock' : 'Add Stock')}
          </Button>
        </Box>
      </form>
    </Box>
  );
}