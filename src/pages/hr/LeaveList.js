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
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Tooltip,
  Grid,
  Card,
  CardContent,
  LinearProgress,
  Alert,
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Search as SearchIcon,
  Refresh as RefreshIcon,
  CheckCircle as CheckCircleIcon,
  Cancel as CancelIcon,
  Pending as PendingIcon,
  BeachAccess as LeaveIcon,
  EventAvailable as EventIcon,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { hrService } from '../../services/api';
import { toast } from 'react-toastify';
import { format } from 'date-fns';

const statusColors = {
  pending: '#ff9800',
  approved: '#4caf50',
  rejected: '#f44336',
  cancelled: '#9e9e9e',
};

const statusLabels = {
  pending: 'Pending',
  approved: 'Approved',
  rejected: 'Rejected',
  cancelled: 'Cancelled',
};

const leaveTypeLabels = {
  sick: 'Sick Leave',
  casual: 'Casual Leave',
  annual: 'Annual Leave',
  maternity: 'Maternity Leave',
  paternity: 'Paternity Leave',
  unpaid: 'Unpaid Leave',
};

export default function LeaveList() {
  const navigate = useNavigate();
  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [selectedLeave, setSelectedLeave] = useState(null);
  const [actionDialogOpen, setActionDialogOpen] = useState(false);
  const [actionType, setActionType] = useState('');
  const [rejectReason, setRejectReason] = useState('');
  const [stats, setStats] = useState(null);

  useEffect(() => {
    fetchLeaves();
    fetchStats();
  }, [page, rowsPerPage, search, statusFilter, typeFilter]);

  const fetchLeaves = async () => {
    setLoading(true);
    try {
      const params = {
        page: page + 1,
        limit: rowsPerPage,
        status: statusFilter !== 'all' ? statusFilter : undefined,
        leaveType: typeFilter !== 'all' ? typeFilter : undefined,
      };
      
      const response = await hrService.getLeaves(params);
      let data = response.data.data;
      
      // Apply search filter
      if (search) {
        data = data.filter(leave =>
          leave.staff?.user?.username?.toLowerCase().includes(search.toLowerCase()) ||
          leave.staff?.employee_id?.toLowerCase().includes(search.toLowerCase())
        );
      }
      
      setLeaves(data);
      setTotal(response.data.count);
    } catch (error) {
      console.error('Failed to fetch leaves:', error);
      toast.error('Failed to load leave requests');
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await hrService.getLeaveStats();
      setStats(response.data.data);
    } catch (error) {
      console.error('Failed to fetch stats:', error);
    }
  };

  const handleAction = async () => {
    if (!selectedLeave) return;
    
    try {
      if (actionType === 'approve') {
        await hrService.approveLeave(selectedLeave.leave_id);
        toast.success('Leave request approved');
      } else if (actionType === 'reject') {
        await hrService.rejectLeave(selectedLeave.leave_id, { reason: rejectReason });
        toast.success('Leave request rejected');
      } else if (actionType === 'cancel') {
        await hrService.cancelLeave(selectedLeave.leave_id);
        toast.success('Leave request cancelled');
      }
      
      fetchLeaves();
      fetchStats();
      setActionDialogOpen(false);
      setSelectedLeave(null);
      setRejectReason('');
    } catch (error) {
      console.error('Failed to process leave request:', error);
      toast.error('Failed to process leave request');
    }
  };

  const openActionDialog = (leave, action) => {
    setSelectedLeave(leave);
    setActionType(action);
    setActionDialogOpen(true);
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

  const getLeaveTypeChip = (type) => {
    const colors = {
      sick: '#4caf50',
      casual: '#2196f3',
      annual: '#9c27b0',
      maternity: '#e91e63',
      paternity: '#00bcd4',
      unpaid: '#ff9800',
    };
    return (
      <Chip
        label={leaveTypeLabels[type] || type}
        size="small"
        sx={{ bgcolor: `${colors[type]}20`, color: colors[type] }}
      />
    );
  };

  return (
    <Box>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" fontWeight="600">
          Leave Management
        </Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => navigate('/leaves/new')}
        >
          Apply for Leave
        </Button>
      </Box>

      {/* Stats Cards */}
      {stats && (
        <Grid container spacing={3} sx={{ mb: 3 }}>
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent sx={{ textAlign: 'center' }}>
                <LeaveIcon sx={{ fontSize: 40, color: '#1976d2', mb: 1 }} />
                <Typography variant="h4" fontWeight="600">{stats.totals?.total || 0}</Typography>
                <Typography variant="body2" color="text.secondary">Total Requests</Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent sx={{ textAlign: 'center' }}>
                <PendingIcon sx={{ fontSize: 40, color: '#ff9800', mb: 1 }} />
                <Typography variant="h4" fontWeight="600">{stats.totals?.pending || 0}</Typography>
                <Typography variant="body2" color="text.secondary">Pending</Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent sx={{ textAlign: 'center' }}>
                <CheckCircleIcon sx={{ fontSize: 40, color: '#4caf50', mb: 1 }} />
                <Typography variant="h4" fontWeight="600">{stats.totals?.approved || 0}</Typography>
                <Typography variant="body2" color="text.secondary">Approved</Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent sx={{ textAlign: 'center' }}>
                <EventIcon sx={{ fontSize: 40, color: '#9c27b0', mb: 1 }} />
                <Typography variant="h4" fontWeight="600">{stats.total_days_approved || 0}</Typography>
                <Typography variant="body2" color="text.secondary">Total Days Taken</Typography>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      )}

      {/* Filters */}
      <Paper sx={{ p: 2, mb: 3 }}>
        <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
          <TextField
            placeholder="Search by employee name"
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
          <FormControl size="small" sx={{ minWidth: 130 }}>
            <InputLabel>Leave Type</InputLabel>
            <Select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              label="Leave Type"
            >
              <MenuItem value="all">All Types</MenuItem>
              <MenuItem value="sick">Sick Leave</MenuItem>
              <MenuItem value="casual">Casual Leave</MenuItem>
              <MenuItem value="annual">Annual Leave</MenuItem>
              <MenuItem value="maternity">Maternity Leave</MenuItem>
              <MenuItem value="paternity">Paternity Leave</MenuItem>
              <MenuItem value="unpaid">Unpaid Leave</MenuItem>
            </Select>
          </FormControl>
          <FormControl size="small" sx={{ minWidth: 120 }}>
            <InputLabel>Status</InputLabel>
            <Select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              label="Status"
            >
              <MenuItem value="all">All Status</MenuItem>
              <MenuItem value="pending">Pending</MenuItem>
              <MenuItem value="approved">Approved</MenuItem>
              <MenuItem value="rejected">Rejected</MenuItem>
            </Select>
          </FormControl>
          <Button variant="outline" onClick={fetchLeaves} startIcon={<RefreshIcon />}>
            Refresh
          </Button>
        </Box>
      </Paper>

      {/* Table */}
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow sx={{ bgcolor: '#f5f5f5' }}>
              <TableCell>Employee</TableCell>
              <TableCell>Leave Type</TableCell>
              <TableCell>Period</TableCell>
              <TableCell>Days</TableCell>
              <TableCell>Reason</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Applied On</TableCell>
              <TableCell align="center">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={8} align="center">
                  <LinearProgress />
                </TableCell>
              </TableRow>
            ) : leaves.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} align="center">No leave requests found</TableCell>
              </TableRow>
            ) : (
              leaves.map((leave) => (
                <TableRow key={leave.leave_id} hover>
                  <TableCell>
                    <Typography variant="body2" fontWeight={500}>
                      {leave.staff?.user?.username || leave.staff?.employee_id}
                    </Typography>
                  </TableCell>
                  <TableCell>{getLeaveTypeChip(leave.leave_type)}</TableCell>
                  <TableCell>
                    <Typography variant="body2">
                      {format(new Date(leave.start_date), 'MMM dd')} - {format(new Date(leave.end_date), 'MMM dd, yyyy')}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2" fontWeight={500}>
                      {leave.total_days} days
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2" sx={{ maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {leave.reason || '-'}
                    </Typography>
                  </TableCell>
                  <TableCell>{getStatusChip(leave.status)}</TableCell>
                  <TableCell>
                    {format(new Date(leave.applied_date), 'MMM dd, yyyy')}
                  </TableCell>
                  <TableCell align="center">
                    {leave.status === 'pending' && (
                      <>
                        <Tooltip title="Approve">
                          <IconButton
                            size="small"
                            color="success"
                            onClick={() => openActionDialog(leave, 'approve')}
                          >
                            <CheckCircleIcon />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Reject">
                          <IconButton
                            size="small"
                            color="error"
                            onClick={() => openActionDialog(leave, 'reject')}
                          >
                            <CancelIcon />
                          </IconButton>
                        </Tooltip>
                      </>
                    )}
                    {leave.status === 'approved' && (
                      <Tooltip title="Cancel">
                        <IconButton
                          size="small"
                          color="warning"
                          onClick={() => openActionDialog(leave, 'cancel')}
                        >
                          <CancelIcon />
                        </IconButton>
                      </Tooltip>
                    )}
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

      {/* Action Dialog */}
      <Dialog open={actionDialogOpen} onClose={() => setActionDialogOpen(false)}>
        <DialogTitle>
          {actionType === 'approve' && 'Approve Leave Request'}
          {actionType === 'reject' && 'Reject Leave Request'}
          {actionType === 'cancel' && 'Cancel Leave Request'}
        </DialogTitle>
        <DialogContent>
          {actionType === 'reject' && (
            <TextField
              autoFocus
              margin="dense"
              label="Rejection Reason"
              fullWidth
              multiline
              rows={3}
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder="Please provide a reason for rejection"
            />
          )}
          {actionType !== 'reject' && (
            <DialogContentText>
              Are you sure you want to {actionType} this leave request?
            </DialogContentText>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setActionDialogOpen(false)}>Cancel</Button>
          <Button onClick={handleAction} variant="contained" color="primary">
            Confirm
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}