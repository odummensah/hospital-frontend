import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom'; // ADD THIS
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
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Tooltip,
  Grid,
  Card,
  CardContent,
  LinearProgress,
  Snackbar,
  Alert,
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Search as SearchIcon,
  Refresh as RefreshIcon,
  Bed as BedIcon,
  LocalHospital as WardIcon,
  CheckCircle as CheckCircleIcon,
  Cancel as CancelIcon,
  Build as BuildIcon,
  EventAvailable as AvailableIcon,
  ArrowBack as ArrowBackIcon,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { bedService, wardService } from '../../services/api';
import { toast } from 'react-toastify';

const statusColors = {
  available: '#4caf50',
  occupied: '#f44336',
  maintenance: '#ff9800',
  reserved: '#2196f3',
};

const statusLabels = {
  available: 'Available',
  occupied: 'Occupied',
  maintenance: 'Maintenance',
  reserved: 'Reserved',
};

const bedTypeLabels = {
  regular: 'Regular',
  icu: 'ICU',
  ventilator: 'Ventilator',
  oxygen: 'Oxygen',
};

export default function BedList() {
  const navigate = useNavigate();
  const location = useLocation(); // ADD THIS
  const [beds, setBeds] = useState([]);
  const [wards, setWards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [wardFilter, setWardFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedBed, setSelectedBed] = useState(null);
  const [stats, setStats] = useState(null);
  const [wardInfo, setWardInfo] = useState(null);

  useEffect(() => {
    // Check if we came from a ward view
    if (location.state?.wardId) {
      setWardFilter(location.state.wardId.toString());
      setWardInfo({
        id: location.state.wardId,
        name: location.state.wardName,
      });
      toast.info(`Showing beds for ward: ${location.state.wardName}`);
    }
  }, [location.state]);

  useEffect(() => {
    fetchWards();
    fetchBeds();
    fetchStats();
  }, [page, rowsPerPage, search, wardFilter, statusFilter]);

  const fetchWards = async () => {
    try {
      const response = await wardService.getAll();
      setWards(response.data.data);
    } catch (error) {
      console.error('Failed to fetch wards:', error);
    }
  };

  const fetchBeds = async () => {
    setLoading(true);
    try {
      const response = await bedService.getAll();
      let data = response.data.data;
      
      // Apply search filter
      if (search) {
        data = data.filter(bed =>
          bed.bed_number?.toLowerCase().includes(search.toLowerCase()) ||
          bed.ward?.ward_name?.toLowerCase().includes(search.toLowerCase())
        );
      }
      
      // Apply ward filter
      if (wardFilter !== 'all') {
        data = data.filter(bed => bed.ward_id === parseInt(wardFilter));
      }
      
      // Apply status filter
      if (statusFilter !== 'all') {
        data = data.filter(bed => bed.status === statusFilter);
      }
      
      // Paginate
      const start = page * rowsPerPage;
      const paginatedData = data.slice(start, start + rowsPerPage);
      
      setBeds(paginatedData);
      setTotal(data.length);
    } catch (error) {
      console.error('Failed to fetch beds:', error);
      toast.error('Failed to load beds');
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await bedService.getStats();
      setStats(response.data.data);
    } catch (error) {
      console.error('Failed to fetch stats:', error);
    }
  };

  const handleDelete = async () => {
    if (!selectedBed) return;
    try {
      await bedService.delete(selectedBed.bed_id);
      toast.success('Bed deleted successfully');
      fetchBeds();
      fetchStats();
      setDeleteDialogOpen(false);
      setSelectedBed(null);
    } catch (error) {
      console.error('Failed to delete bed:', error);
      toast.error(error.response?.data?.message || 'Failed to delete bed');
    }
  };

  const clearWardFilter = () => {
    setWardFilter('all');
    setWardInfo(null);
    setPage(0);
  };

  const getStatusChip = (status) => {
    return (
      <Chip
        label={statusLabels[status] || status}
        size="small"
        sx={{ bgcolor: `${statusColors[status]}20`, color: statusColors[status], fontWeight: 500 }}
      />
    );
  };

  return (
    <Box>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          {wardInfo && (
            <Tooltip title="Back to all beds">
              <IconButton onClick={clearWardFilter} color="primary">
                <ArrowBackIcon />
              </IconButton>
            </Tooltip>
          )}
          <Typography variant="h4" fontWeight="600">
            {wardInfo ? `Beds in ${wardInfo.name}` : 'Bed Management'}
          </Typography>
        </Box>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => navigate('/beds/new')}
        >
          Add Bed
        </Button>
      </Box>

      {/* Stats Cards - only show when not filtered by ward */}
      {!wardInfo && stats && (
        <Grid container spacing={3} sx={{ mb: 3 }}>
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent sx={{ textAlign: 'center' }}>
                <BedIcon sx={{ fontSize: 40, color: '#1976d2', mb: 1 }} />
                <Typography variant="h4" fontWeight="600">{stats.totals?.total || 0}</Typography>
                <Typography variant="body2" color="text.secondary">Total Beds</Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent sx={{ textAlign: 'center' }}>
                <AvailableIcon sx={{ fontSize: 40, color: '#4caf50', mb: 1 }} />
                <Typography variant="h4" fontWeight="600">{stats.totals?.available || 0}</Typography>
                <Typography variant="body2" color="text.secondary">Available</Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent sx={{ textAlign: 'center' }}>
                <CancelIcon sx={{ fontSize: 40, color: '#f44336', mb: 1 }} />
                <Typography variant="h4" fontWeight="600">{stats.totals?.occupied || 0}</Typography>
                <Typography variant="body2" color="text.secondary">Occupied</Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent sx={{ textAlign: 'center' }}>
                <BuildIcon sx={{ fontSize: 40, color: '#ff9800', mb: 1 }} />
                <Typography variant="h4" fontWeight="600">{stats.totals?.maintenance || 0}</Typography>
                <Typography variant="body2" color="text.secondary">Maintenance</Typography>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      )}

      {/* Ward Filter Banner */}
      {wardInfo && (
        <Paper sx={{ p: 2, mb: 3, bgcolor: '#e3f2fd' }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Box>
              <Typography variant="body2" color="primary">
                Filtered by ward
              </Typography>
              <Typography variant="h6" fontWeight="600">
                {wardInfo.name}
              </Typography>
            </Box>
            <Button size="small" onClick={clearWardFilter} variant="outlined">
              Clear Filter
            </Button>
          </Box>
        </Paper>
      )}

      {/* Filters */}
      <Paper sx={{ p: 2, mb: 3 }}>
        <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
          <TextField
            placeholder="Search by bed number"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            size="small"
            sx={{ flexGrow: 1, minWidth: 200 }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon />
                </InputAdornment>
              ),
            }}
          />
          {!wardInfo && (
            <FormControl size="small" sx={{ minWidth: 150 }}>
              <InputLabel>Ward</InputLabel>
              <Select
                value={wardFilter}
                onChange={(e) => setWardFilter(e.target.value)}
                label="Ward"
              >
                <MenuItem value="all">All Wards</MenuItem>
                {wards.map(ward => (
                  <MenuItem key={ward.ward_id} value={ward.ward_id}>
                    {ward.ward_name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          )}
          <FormControl size="small" sx={{ minWidth: 120 }}>
            <InputLabel>Status</InputLabel>
            <Select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              label="Status"
            >
              <MenuItem value="all">All Status</MenuItem>
              <MenuItem value="available">Available</MenuItem>
              <MenuItem value="occupied">Occupied</MenuItem>
              <MenuItem value="maintenance">Maintenance</MenuItem>
              <MenuItem value="reserved">Reserved</MenuItem>
            </Select>
          </FormControl>
          <Button variant="outline" onClick={fetchBeds} startIcon={<RefreshIcon />}>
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
              <TableCell>Bed Number</TableCell>
              <TableCell>Ward</TableCell>
              <TableCell>Bed Type</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Charge/Day</TableCell>
              <TableCell align="center">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={7} align="center">
                  <LinearProgress />
                </TableCell>
              </TableRow>
            ) : beds.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} align="center">No beds found</TableCell>
              </TableRow>
            ) : (
              beds.map((bed) => (
                <TableRow key={bed.bed_id} hover>
                  <TableCell>{bed.bed_id}</TableCell>
                  <TableCell>
                    <Typography variant="body2" fontWeight={500}>
                      {bed.bed_number}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <WardIcon sx={{ fontSize: 16, color: '#666' }} />
                      <Typography variant="body2">
                        {bed.ward?.ward_name || 'N/A'}
                      </Typography>
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={bedTypeLabels[bed.bed_type] || bed.bed_type}
                      size="small"
                      variant="outlined"
                    />
                  </TableCell>
                  <TableCell>{getStatusChip(bed.status)}</TableCell>
                  <TableCell>
                    {bed.charge_per_day ? `$${parseFloat(bed.charge_per_day).toFixed(2)}` : '-'}
                  </TableCell>
                  <TableCell align="center">
                    <Tooltip title="Edit">
                      <IconButton
                        size="small"
                        color="primary"
                        onClick={() => navigate(`/beds/${bed.bed_id}/edit`)}
                      >
                        <EditIcon />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Delete">
                      <IconButton
                        size="small"
                        color="error"
                        onClick={() => {
                          setSelectedBed(bed);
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
            Are you sure you want to delete bed "{selectedBed?.bed_number}"?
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