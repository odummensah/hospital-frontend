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
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
} from '@mui/icons-material';
import { pharmacyService } from '../../services/api';
import { toast } from 'react-toastify';

const PharmacyStockList = () => {
  const [stock, setStock] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [openDialog, setOpenDialog] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    category: '',
    stock: '',
    unit: 'tablets',
    expiry_date: '',
    price: '',
  });

  // Fetch stock from API
  const fetchStock = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await pharmacyService.getAll();
      console.log('Pharmacy API response:', response.data);
      
      if (response.data && response.data.data) {
        setStock(response.data.data);
      } else if (response.data && Array.isArray(response.data)) {
        setStock(response.data);
      } else {
        setStock([]);
      }
    } catch (err) {
      console.error('Failed to fetch pharmacy stock:', err);
      setError(err.response?.data?.message || 'Failed to connect to server');
      setStock([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStock();
  }, []);

  const handleOpenDialog = (item = null) => {
    if (item) {
      setEditingItem(item);
      setFormData({
        name: item.name,
        category: item.category,
        stock: item.stock,
        unit: item.unit,
        expiry_date: item.expiry_date?.split('T')[0] || '',
        price: item.price,
      });
    } else {
      setEditingItem(null);
      setFormData({
        name: '',
        category: '',
        stock: '',
        unit: 'tablets',
        expiry_date: '',
        price: '',
      });
    }
    setOpenDialog(true);
  };

  const handleSubmit = async () => {
    if (!formData.name || !formData.stock) {
      toast.error('Please fill in required fields');
      return;
    }

    try {
      if (editingItem) {
        await pharmacyService.update(editingItem.id, formData);
        toast.success('Medicine updated successfully');
      } else {
        await pharmacyService.create(formData);
        toast.success('Medicine added successfully');
      }
      fetchStock(); // Refresh the list
      setOpenDialog(false);
    } catch (err) {
      console.error('Failed to save:', err);
      toast.error(err.response?.data?.message || 'Failed to save');
    }
  };

  const handleDelete = async (id, name) => {
    if (window.confirm(`Delete ${name} from stock?`)) {
      try {
        await pharmacyService.delete(id);
        toast.success('Item deleted');
        fetchStock();
      } catch (err) {
        console.error('Failed to delete:', err);
        toast.error(err.response?.data?.message || 'Failed to delete');
      }
    }
  };

  const getStockStatus = (stockLevel) => {
    if (stockLevel < 30) return { label: 'Critical', color: '#f44336' };
    if (stockLevel < 100) return { label: 'Low', color: '#ff9800' };
    return { label: 'Adequate', color: '#4caf50' };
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
          <Typography variant="h4" sx={{ fontWeight: 700, mb: 1 }}>💊 Pharmacy Stock</Typography>
          <Typography variant="body1" color="text.secondary">Manage medication inventory</Typography>
        </Box>
        <Button variant="contained" startIcon={<AddIcon />} onClick={() => handleOpenDialog()}>
          Add Medicine
        </Button>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      <Card sx={{ borderRadius: 3 }}>
        <CardContent>
          {stock.length === 0 && !error ? (
            <Box sx={{ textAlign: 'center', py: 4 }}>
              <Typography color="text.secondary">No stock items found. Click "Add Medicine" to add.</Typography>
            </Box>
          ) : (
            <TableContainer component={Paper} variant="outlined">
              <Table>
                <TableHead sx={{ bgcolor: '#f8f9fa' }}>
                  <TableRow>
                    <TableCell><strong>Medicine</strong></TableCell>
                    <TableCell><strong>Category</strong></TableCell>
                    <TableCell><strong>Stock</strong></TableCell>
                    <TableCell><strong>Unit</strong></TableCell>
                    <TableCell><strong>Expiry</strong></TableCell>
                    <TableCell><strong>Price</strong></TableCell>
                    <TableCell><strong>Status</strong></TableCell>
                    <TableCell><strong>Actions</strong></TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {stock.map((item) => {
                    const status = getStockStatus(item.stock);
                    return (
                      <TableRow key={item.id} hover>
                        <TableCell>{item.name}</TableCell>
                        <TableCell>{item.category}</TableCell>
                        <TableCell sx={{ color: status.color, fontWeight: item.stock < 30 ? 700 : 400 }}>
                          {item.stock}
                        </TableCell>
                        <TableCell>{item.unit}</TableCell>
                        <TableCell>{item.expiry_date?.split('T')[0] || item.expiry_date}</TableCell>
                        <TableCell>${item.price}</TableCell>
                        <TableCell>
                          <Chip label={status.label} size="small" sx={{ bgcolor: `${status.color}20`, color: status.color }} />
                        </TableCell>
                        <TableCell>
                          <IconButton size="small" color="primary" onClick={() => handleOpenDialog(item)}>
                            <EditIcon />
                          </IconButton>
                          <IconButton size="small" color="error" onClick={() => handleDelete(item.id, item.name)}>
                            <DeleteIcon />
                          </IconButton>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </CardContent>
      </Card>

      {/* Add/Edit Dialog */}
      <Dialog open={openDialog} onClose={() => setOpenDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>{editingItem ? 'Edit Medicine' : 'Add New Medicine'}</DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 2 }}>
            <TextField
              fullWidth
              label="Medicine Name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
            />
            <TextField
              fullWidth
              label="Category"
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value })}
            />
            <Grid container spacing={2}>
              <Grid item xs={6}>
                <TextField
                  fullWidth
                  type="number"
                  label="Stock Quantity"
                  value={formData.stock}
                  onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
                  required
                />
              </Grid>
              <Grid item xs={6}>
                <FormControl fullWidth>
                  <InputLabel>Unit</InputLabel>
                  <Select
                    value={formData.unit}
                    label="Unit"
                    onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
                  >
                    <MenuItem value="tablets">Tablets</MenuItem>
                    <MenuItem value="capsules">Capsules</MenuItem>
                    <MenuItem value="vials">Vials</MenuItem>
                    <MenuItem value="ml">ml</MenuItem>
                    <MenuItem value="mg">mg</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
            </Grid>
            <Grid container spacing={2}>
              <Grid item xs={6}>
                <TextField
                  fullWidth
                  type="date"
                  label="Expiry Date"
                  value={formData.expiry_date}
                  onChange={(e) => setFormData({ ...formData, expiry_date: e.target.value })}
                  InputLabelProps={{ shrink: true }}
                />
              </Grid>
              <Grid item xs={6}>
                <TextField
                  fullWidth
                  type="number"
                  label="Price ($)"
                  value={formData.price}
                  onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                />
              </Grid>
            </Grid>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDialog(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleSubmit}>
            {editingItem ? 'Update' : 'Add'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default PharmacyStockList;