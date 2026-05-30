import React, { useState, useEffect } from 'react';
import {
  Box,
  Paper,
  Typography,
  Button,
  TextField,
  IconButton,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  InputAdornment,
  Tooltip,
  Grid,
  Card,
  CardContent,
  LinearProgress,
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Search as SearchIcon,
  Refresh as RefreshIcon,
  MeetingRoom as WardIcon,
  Bed as BedIcon,
  People as PeopleIcon,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { wardService } from '../../services/api';
import { toast } from 'react-toastify';

const statusColors = {
  active: '#4caf50',
  maintenance: '#ff9800',
  closed: '#f44336',
};

const statusLabels = {
  active: 'Active',
  maintenance: 'Maintenance',
  closed: 'Closed',
};

const wardTypeLabels = {
  general: 'General',
  icu: 'ICU',
  emergency: 'Emergency',
  maternity: 'Maternity',
  pediatric: 'Pediatric',
  surgical: 'Surgical',
  private: 'Private',
};

export default function WardList() {
  const navigate = useNavigate();
  const [wards, setWards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedWard, setSelectedWard] = useState(null);
  const [stats, setStats] = useState(null);

  useEffect(() => {
    fetchWards();
    fetchStats();
  }, [page, rowsPerPage, search]);

  const fetchWards = async () => {
    setLoading(true);
    try {
      const response = await wardService.getAll();
      let data = response.data.data;
      
      // Apply search filter
      if (search) {
        data = data.filter(ward =>
          ward.ward_name?.toLowerCase().includes(search.toLowerCase()) ||
          ward.ward_number?.toLowerCase().includes(search.toLowerCase())
        );
      }
      
      // Paginate
      const start = page * rowsPerPage;
      const paginatedData = data.slice(start, start + rowsPerPage);
      
      setWards(paginatedData);
      setTotal(data.length);
    } catch (error) {
      console.error('Failed to fetch wards:', error);
      toast.error('Failed to load wards');
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await wardService.getStats();
      setStats(response.data.data);
    } catch (error) {
      console.error('Failed to fetch stats:', error);
    }
  };

  const handleDelete = async () => {
    if (!selectedWard) return;
    try {
      await wardService.delete(selectedWard.ward_id);
      toast.success('Ward deleted successfully');
      fetchWards();
      fetchStats();
      setDeleteDialogOpen(false);
      setSelectedWard(null);
    } catch (error) {
      console.error('Failed to delete ward:', error);
      toast.error(error.response?.data?.message || 'Failed to delete ward');
    }
  };

  const getOccupancyRate = (ward) => {
    if (!ward.total_beds || ward.total_beds === 0) return 0;
    const occupied = ward.total_beds - ward.available_beds;
    return ((occupied / ward.total_beds) * 100).toFixed(1);
  };

  return (
    <Box>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" fontWeight="600">
          Ward Management
        </Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => navigate('/wards/new')}
        >
          Add Ward
        </Button>
      </Box>

      {/* Stats Cards */}
      {stats && (
        <Grid container spacing={3} sx={{ mb: 3 }}>
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent sx={{ textAlign: 'center' }}>
                <WardIcon sx={{ fontSize: 40, color: '#1976d2', mb: 1 }} />
                <Typography variant="h4" fontWeight="600">{stats.total_wards || 0}</Typography>
                <Typography variant="body2" color="text.secondary">Total Wards</Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent sx={{ textAlign: 'center' }}>
                <BedIcon sx={{ fontSize: 40, color: '#4caf50', mb: 1 }} />
                <Typography variant="h4" fontWeight="600">{stats.total_beds || 0}</Typography>
                <Typography variant="body2" color="text.secondary">Total Beds</Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent sx={{ textAlign: 'center' }}>
                <BedIcon sx={{ fontSize: 40, color: '#ff9800', mb: 1 }} />
                <Typography variant="h4" fontWeight="600">{stats.available_beds || 0}</Typography>
                <Typography variant="body2" color="text.secondary">Available Beds</Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent sx={{ textAlign: 'center' }}>
                <PeopleIcon sx={{ fontSize: 40, color: '#f44336', mb: 1 }} />
                <Typography variant="h4" fontWeight="600">{stats.occupied_beds || 0}</Typography>
                <Typography variant="body2" color="text.secondary">Occupied Beds</Typography>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      )}

      {/* Filters */}
      <Paper sx={{ p: 2, mb: 3 }}>
        <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
          <TextField
            placeholder="Search by ward name or number"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            size="small"
            sx={{ flexGrow: 1, minWidth: 250 }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon />
                </InputAdornment>
              ),
            }}
          />
          <Button variant="outline" onClick={fetchWards} startIcon={<RefreshIcon />}>
            Refresh
          </Button>
        </Box>
      </Paper>

      {/* Table */}
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow sx={{ bgcolor: '#f5f5f5' }}>
              <TableCell>ID</TableCell>
              <TableCell>Ward Name</TableCell>
              <TableCell>Type</TableCell>
              <TableCell>Total Beds</TableCell>
              <TableCell>Available</TableCell>
              <TableCell>Occupied</TableCell>
              <TableCell>Occupancy</TableCell>
              <TableCell>Status</TableCell>
              <TableCell align="center">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={9} align="center">
                  <LinearProgress />
                </TableCell>
              </TableRow>
            ) : wards.length === 0 ? (
              <TableRow>
                <TableCell colSpan={9} align="center">No wards found</TableCell>
              </TableRow>
            ) : (
              wards.map((ward) => (
                <TableRow key={ward.ward_id} hover>
                  <TableCell>{ward.ward_id}</TableCell>
                  <TableCell>
                    <Typography variant="body2" fontWeight={500}>
                      {ward.ward_name}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      #{ward.ward_number}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={wardTypeLabels[ward.ward_type] || ward.ward_type}
                      size="small"
                      variant="outlined"
                    />
                  </TableCell>
                  <TableCell>{ward.total_beds || 0}</TableCell>
                  <TableCell>
                    <Typography
                      variant="body2"
                      sx={{ color: ward.available_beds > 0 ? '#4caf50' : '#f44336' }}
                    >
                      {ward.available_beds || 0}
                    </Typography>
                  </TableCell>
                  <TableCell>{ward.total_beds - ward.available_beds}</TableCell>
                  <TableCell>
                    <Chip
                      label={`${getOccupancyRate(ward)}%`}
                      size="small"
                      sx={{
                        bgcolor: getOccupancyRate(ward) > 80 ? '#f4433620' : '#4caf5020',
                        color: getOccupancyRate(ward) > 80 ? '#f44336' : '#4caf50',
                      }}
                    />
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={statusLabels[ward.status] || ward.status}
                      size="small"
                      sx={{
                        bgcolor: `${statusColors[ward.status]}20`,
                        color: statusColors[ward.status],
                      }}
                    />
                  </TableCell>
                  <TableCell align="center">
                    <Tooltip title="View Beds">
                      <IconButton
                        size="small"
                        color="info"
                        onClick={() => navigate(`/wards/${ward.ward_id}/beds`)}
                      >
                        <BedIcon />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Edit">
                      <IconButton
                        size="small"
                        color="primary"
                        onClick={() => navigate(`/wards/${ward.ward_id}/edit`)}
                      >
                        <EditIcon />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Delete">
                      <IconButton
                        size="small"
                        color="error"
                        onClick={() => {
                          setSelectedWard(ward);
                          setDeleteDialogOpen(true);
                        }}
                      >
                        <DeleteIcon />
                      </IconButton>
                    </Tooltip>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
        <TablePagination
          rowsPerPageOptions={[5, 10, 25]}
          component="div"
          count={total}
          rowsPerPage={rowsPerPage}
          page={page}
          onPageChange={(e, newPage) => setPage(newPage)}
          onRowsPerPageChange={(e) => {
            setRowsPerPage(parseInt(e.target.value, 10));
            setPage(0);
          }}
        />
      </TableContainer>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialogOpen} onClose={() => setDeleteDialogOpen(false)}>
        <DialogTitle>Confirm Delete</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Are you sure you want to delete ward "{selectedWard?.ward_name}"?
            This action cannot be undone.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialogOpen(false)}>Cancel</Button>
          <Button onClick={handleDelete} color="error" variant="contained">
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}