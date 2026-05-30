import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Box,
  Paper,
  Typography,
  Button,
  IconButton,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  Tooltip,
  Card,
  CardContent,
  Grid,
  LinearProgress,
} from '@mui/material';
import {
  ArrowBack as ArrowBackIcon,
  Bed as BedIcon,
  Edit as EditIcon,
  LocalHospital as WardIcon,
  Refresh as RefreshIcon,
  Add as AddIcon,
} from '@mui/icons-material';
import { wardService, bedService } from '../../services/api';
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

export default function WardBeds() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [ward, setWard] = useState(null);
  const [beds, setBeds] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchWardAndBeds();
  }, [id]);

  const fetchWardAndBeds = async () => {
    setLoading(true);
    try {
      const [wardRes, bedsRes] = await Promise.all([
        wardService.getById(id),
        bedService.getByWard(id),
      ]);
      setWard(wardRes.data.data);
      setBeds(bedsRes.data.data || []);
    } catch (error) {
      console.error('Failed to fetch ward data:', error);
      toast.error('Failed to load ward data');
      navigate('/wards');
    } finally {
      setLoading(false);
    }
  };

  const getOccupancyRate = () => {
    if (!ward || !ward.total_beds || ward.total_beds === 0) return 0;
    const occupied = ward.total_beds - ward.available_beds;
    return ((occupied / ward.total_beds) * 100).toFixed(1);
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

  if (loading) {
    return (
      <Box sx={{ width: '100%' }}>
        <LinearProgress />
      </Box>
    );
  }

  if (!ward) {
    return (
      <Box sx={{ textAlign: 'center', py: 4 }}>
        <Typography variant="h6">Ward not found</Typography>
        <Button onClick={() => navigate('/wards')} sx={{ mt: 2 }}>
          Back to Wards
        </Button>
      </Box>
    );
  }

  return (
    <Box>
      {/* Header with Back Button */}
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 3, gap: 2, flexWrap: 'wrap' }}>
        <IconButton onClick={() => navigate('/wards')}>
          <ArrowBackIcon />
        </IconButton>
        <Typography variant="h4" fontWeight="600" sx={{ flexGrow: 1 }}>
          Beds in {ward.ward_name}
        </Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => navigate('/beds/new', { state: { wardId: ward.ward_id, wardName: ward.ward_name } })}
        >
          Add Bed
        </Button>
      </Box>

      {/* Ward Summary Cards */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent sx={{ textAlign: 'center' }}>
              <WardIcon sx={{ fontSize: 40, color: '#1976d2', mb: 1 }} />
              <Typography variant="h4" fontWeight="600">{ward.ward_name}</Typography>
              <Typography variant="body2" color="text.secondary">#{ward.ward_number}</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent sx={{ textAlign: 'center' }}>
              <BedIcon sx={{ fontSize: 40, color: '#4caf50', mb: 1 }} />
              <Typography variant="h4" fontWeight="600">{ward.total_beds || 0}</Typography>
              <Typography variant="body2" color="text.secondary">Total Beds</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent sx={{ textAlign: 'center' }}>
              <BedIcon sx={{ fontSize: 40, color: '#ff9800', mb: 1 }} />
              <Typography variant="h4" fontWeight="600">{ward.available_beds || 0}</Typography>
              <Typography variant="body2" color="text.secondary">Available Beds</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent sx={{ textAlign: 'center' }}>
              <BedIcon sx={{ fontSize: 40, color: '#f44336', mb: 1 }} />
              <Typography variant="h4" fontWeight="600">
                {(ward.total_beds || 0) - (ward.available_beds || 0)}
              </Typography>
              <Typography variant="body2" color="text.secondary">Occupied Beds</Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Beds Table */}
      <Paper sx={{ width: '100%', overflow: 'hidden' }}>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow sx={{ bgcolor: '#f5f5f5' }}>
                <TableCell>ID</TableCell>
                <TableCell>Bed Number</TableCell>
                <TableCell>Bed Type</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Charge/Day</TableCell>
                <TableCell>Features</TableCell>
                <TableCell align="center">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {beds.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} align="center">
                    <Typography variant="body1" sx={{ py: 4 }}>
                      No beds found in this ward. Click "Add Bed" to add a bed.
                    </Typography>
                  </TableCell>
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
                    <TableCell>
                      {bed.features && bed.features.length > 0 ? (
                        <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
                          {bed.features.slice(0, 2).map((feature, idx) => (
                            <Chip key={idx} label={feature} size="small" variant="outlined" />
                          ))}
                          {bed.features.length > 2 && (
                            <Chip label={`+${bed.features.length - 2}`} size="small" />
                          )}
                        </Box>
                      ) : (
                        '-'
                      )}
                    </TableCell>
                    <TableCell align="center">
                      <Tooltip title="Edit Bed">
                        <IconButton
                          size="small"
                          color="primary"
                          onClick={() => navigate(`/beds/${bed.bed_id}/edit`)}
                        >
                          <EditIcon />
                        </IconButton>
                      </Tooltip>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>

      {/* Refresh Button */}
      <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 2 }}>
        <Button
          variant="outlined"
          startIcon={<RefreshIcon />}
          onClick={fetchWardAndBeds}
        >
          Refresh
        </Button>
      </Box>
    </Box>
  );
}