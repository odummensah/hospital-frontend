import React, { useState, useEffect } from 'react';
import {
  Grid,
  Typography,
  Box,
  Card,
  CardContent,
  LinearProgress,
  Avatar,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  Alert,
  IconButton,
} from '@mui/material';
import {
  People as PatientsIcon,
  MedicalServices as DoctorsIcon,
  Event as AppointmentsIcon,
  AttachMoney as RevenueIcon,
  TrendingUp as TrendingUpIcon,
  TrendingDown as TrendingDownIcon,
  CheckCircle as CheckCircleIcon,
  Pending as PendingIcon,
  Cancel as CancelIcon,
  Visibility as ViewIcon,
} from '@mui/icons-material';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { useAuth } from '../../context/AuthContext';
import { patientService, appointmentService, billingService } from '../../services/api';

// Professional color palette
const colors = {
  primary: '#1976d2',
  secondary: '#2e7d32',
  warning: '#ed6c02',
  error: '#d32f2f',
  purple: '#9c27b0',
  orange: '#ff9800',
  red: '#f44336',
  green: '#4caf50',
  grey: '#9e9e9e',
};

const appointmentData = [
  { name: 'Mon', appointments: 12 },
  { name: 'Tue', appointments: 19 },
  { name: 'Wed', appointments: 15 },
  { name: 'Thu', appointments: 22 },
  { name: 'Fri', appointments: 28 },
  { name: 'Sat', appointments: 18 },
  { name: 'Sun', appointments: 10 },
];

const revenueData = [
  { name: 'Jan', revenue: 4000 },
  { name: 'Feb', revenue: 3000 },
  { name: 'Mar', revenue: 5000 },
  { name: 'Apr', revenue: 4500 },
  { name: 'May', revenue: 6000 },
  { name: 'Jun', revenue: 5500 },
  { name: 'Jul', revenue: 7000 },
  { name: 'Aug', revenue: 6500 },
  { name: 'Sep', revenue: 8000 },
  { name: 'Oct', revenue: 7500 },
  { name: 'Nov', revenue: 9000 },
  { name: 'Dec', revenue: 8500 },
];

const triageData = [
  { name: 'Critical', value: 5, color: colors.red },
  { name: 'Urgent', value: 12, color: colors.orange },
  { name: 'Stable', value: 25, color: colors.green },
  { name: 'Deceased', value: 1, color: colors.grey },
];

const statusData = [
  { name: 'Completed', value: 45, color: colors.green },
  { name: 'Pending', value: 30, color: colors.warning },
  { name: 'Cancelled', value: 15, color: colors.error },
];

export default function AdminDashboard() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [recentAppointments, setRecentAppointments] = useState([]);
  const [recentPatients, setRecentPatients] = useState([]);
  const [stats, setStats] = useState({
    patients: { value: 9, change: '+12%', trend: 'up' },
    doctors: { value: 25, change: '+5%', trend: 'up' },
    appointments: { value: 142, change: '+8%', trend: 'up' },
    revenue: { value: 78500, change: '+15%', trend: 'up' },
  });

  const getUserName = () => {
    if (!user) return 'Admin';
    if (typeof user === 'object') {
      return user.name || user.username || user.email?.split('@')[0] || 'Admin';
    }
    return user;
  };

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      
      // Fetch real data from your API
      try {
        const patientsRes = await patientService.getAll({ limit: 5 });
        setRecentPatients(patientsRes?.data?.data || []);
        const patientCount = patientsRes?.data?.data?.length || 9;
        setStats(prev => ({
          ...prev,
          patients: { ...prev.patients, value: patientCount }
        }));
      } catch (err) {
        console.warn('Using sample patient data');
      }
      
      try {
        const appointmentsRes = await appointmentService.getAll({ limit: 5 });
        setRecentAppointments(appointmentsRes?.data?.data || []);
      } catch (err) {
        console.warn('Using sample appointment data');
      }
      
      setError(null);
    } catch (err) {
      setError('Unable to load latest data. Showing sample data.');
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    const statusMap = {
      completed: colors.green,
      confirmed: colors.primary,
      pending: colors.warning,
      cancelled: colors.error,
      scheduled: colors.primary,
    };
    return statusMap[status?.toLowerCase()] || colors.grey;
  };

  const StatCard = ({ title, value, icon, color, change, trend }) => (
    <Card sx={{ height: '100%', borderRadius: 3, boxShadow: '0 2px 8px rgba(0,0,0,0.08)' }}>
      <CardContent>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <Box>
            <Typography color="text.secondary" variant="caption" sx={{ fontWeight: 500, letterSpacing: '0.5px' }}>
              {title}
            </Typography>
            <Typography variant="h3" sx={{ fontWeight: 700, color: color, mt: 1, mb: 1 }}>
              {title === 'Revenue' ? `$${value.toLocaleString()}` : value.toLocaleString()}
            </Typography>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
              {trend === 'up' ? (
                <TrendingUpIcon sx={{ fontSize: 14, color: colors.green }} />
              ) : (
                <TrendingDownIcon sx={{ fontSize: 14, color: colors.error }} />
              )}
              <Typography variant="caption" color={trend === 'up' ? 'success.main' : 'error.main'} sx={{ fontWeight: 600 }}>
                {change}
              </Typography>
              <Typography variant="caption" color="text.secondary">vs last month</Typography>
            </Box>
          </Box>
          <Avatar sx={{ bgcolor: `${color}15`, color: color, width: 48, height: 48 }}>
            {icon}
          </Avatar>
        </Box>
      </CardContent>
    </Card>
  );

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}>
        <Box sx={{ width: '100%', maxWidth: 400 }}>
          <LinearProgress />
          <Typography sx={{ mt: 2, textAlign: 'center', color: 'text.secondary' }}>
            Loading dashboard...
          </Typography>
        </Box>
      </Box>
    );
  }

  return (
    <Box>
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" sx={{ fontWeight: 700, color: '#1a1a1a', mb: 1 }}>
          Welcome back, {getUserName()} 👋
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Here's an overview of your hospital performance
        </Typography>
      </Box>

      {error && (
        <Alert severity="warning" sx={{ mb: 3, borderRadius: 2 }}>
          {error}
        </Alert>
      )}

      {/* Stats Cards - 4 in a row */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Total Patients"
            value={stats.patients.value}
            icon={<PatientsIcon />}
            color={colors.primary}
            change={stats.patients.change}
            trend={stats.patients.trend}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Total Doctors"
            value={stats.doctors.value}
            icon={<DoctorsIcon />}
            color={colors.secondary}
            change={stats.doctors.change}
            trend={stats.doctors.trend}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Appointments"
            value={stats.appointments.value}
            icon={<AppointmentsIcon />}
            color={colors.warning}
            change={stats.appointments.change}
            trend={stats.appointments.trend}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Revenue"
            value={stats.revenue.value}
            icon={<RevenueIcon />}
            color={colors.purple}
            change={stats.revenue.change}
            trend={stats.revenue.trend}
          />
        </Grid>
      </Grid>

      {/* Charts Section */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        {/* Weekly Appointments Bar Chart */}
        <Grid item xs={12} md={6}>
          <Card sx={{ borderRadius: 3, boxShadow: '0 2px 8px rgba(0,0,0,0.08)', height: '100%' }}>
            <CardContent>
              <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
                📊 Weekly Appointments
              </Typography>
              <Box sx={{ width: '100%', height: 320 }}>
                <ResponsiveContainer>
                  <BarChart data={appointmentData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
                    <XAxis dataKey="name" tick={{ fill: '#666' }} />
                    <YAxis tick={{ fill: '#666' }} />
                    <Tooltip contentStyle={{ borderRadius: 8, border: 'none', boxShadow: '0 2px 8px rgba(0,0,0,0.15)' }} />
                    <Legend />
                    <Bar dataKey="appointments" fill={colors.primary} radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Monthly Revenue Line Chart */}
        <Grid item xs={12} md={6}>
          <Card sx={{ borderRadius: 3, boxShadow: '0 2px 8px rgba(0,0,0,0.08)', height: '100%' }}>
            <CardContent>
              <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
                💰 Monthly Revenue Trend
              </Typography>
              <Box sx={{ width: '100%', height: 320 }}>
                <ResponsiveContainer>
                  <LineChart data={revenueData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
                    <XAxis dataKey="name" tick={{ fill: '#666' }} />
                    <YAxis tick={{ fill: '#666' }} tickFormatter={(value) => `$${value}`} />
                    <Tooltip 
                      formatter={(value) => [`$${value}`, 'Revenue']}
                      contentStyle={{ borderRadius: 8, border: 'none', boxShadow: '0 2px 8px rgba(0,0,0,0.15)' }}
                    />
                    <Legend />
                    <Line type="monotone" dataKey="revenue" stroke={colors.secondary} strokeWidth={3} dot={{ r: 6, fill: colors.secondary }} />
                  </LineChart>
                </ResponsiveContainer>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Emergency Triage Pie Chart */}
        <Grid item xs={12} md={6}>
          <Card sx={{ borderRadius: 3, boxShadow: '0 2px 8px rgba(0,0,0,0.08)', height: '100%' }}>
            <CardContent>
              <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
                🚨 Emergency Triage
              </Typography>
              <Box sx={{ width: '100%', height: 320 }}>
                <ResponsiveContainer>
                  <PieChart>
                    <Pie
                      data={triageData}
                      cx="50%"
                      cy="50%"
                      labelLine={true}
                      label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                      outerRadius={100}
                      dataKey="value"
                    >
                      {triageData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={{ borderRadius: 8, border: 'none', boxShadow: '0 2px 8px rgba(0,0,0,0.15)' }} />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Appointment Status Pie Chart */}
        <Grid item xs={12} md={6}>
          <Card sx={{ borderRadius: 3, boxShadow: '0 2px 8px rgba(0,0,0,0.08)', height: '100%' }}>
            <CardContent>
              <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
                📋 Appointment Status
              </Typography>
              <Box sx={{ width: '100%', height: 320 }}>
                <ResponsiveContainer>
                  <PieChart>
                    <Pie
                      data={statusData}
                      cx="50%"
                      cy="50%"
                      labelLine={true}
                      label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                      outerRadius={100}
                      dataKey="value"
                    >
                      {statusData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={{ borderRadius: 8, border: 'none', boxShadow: '0 2px 8px rgba(0,0,0,0.15)' }} />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Recent Data Tables */}
      <Grid container spacing={3}>
        {/* Recent Appointments Table */}
        <Grid item xs={12} md={6}>
          <Card sx={{ borderRadius: 3, boxShadow: '0 2px 8px rgba(0,0,0,0.08)' }}>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Typography variant="h6" sx={{ fontWeight: 600 }}>
                  📅 Recent Appointments
                </Typography>
                <IconButton size="small" color="primary">
                  <ViewIcon />
                </IconButton>
              </Box>
              <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: 2 }}>
                <Table size="small">
                  <TableHead sx={{ bgcolor: '#f8f9fa' }}>
                    <TableRow>
                      <TableCell><strong>Patient</strong></TableCell>
                      <TableCell><strong>Doctor</strong></TableCell>
                      <TableCell><strong>Date</strong></TableCell>
                      <TableCell><strong>Status</strong></TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {recentAppointments.length > 0 ? (
                      recentAppointments.slice(0, 4).map((apt, idx) => (
                        <TableRow key={idx} hover>
                          <TableCell>
                            {apt.patient?.first_name || 'N/A'} {apt.patient?.last_name || ''}
                          </TableCell>
                          <TableCell>
                            Dr. {apt.doctor?.first_name || 'N/A'} {apt.doctor?.last_name || ''}
                          </TableCell>
                          <TableCell>{apt.appointment_date || 'N/A'}</TableCell>
                          <TableCell>
                            <Chip
                              label={apt.status || 'Pending'}
                              size="small"
                              sx={{
                                bgcolor: `${getStatusColor(apt.status)}20`,
                                color: getStatusColor(apt.status),
                                fontWeight: 500,
                              }}
                            />
                          </TableCell>
                        </TableRow>
                      ))
                    ) : (
                      <TableRow>
                        <TableCell colSpan={4} align="center">No appointments found</TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
            </CardContent>
          </Card>
        </Grid>

        {/* Recent Patients Table */}
        <Grid item xs={12} md={6}>
          <Card sx={{ borderRadius: 3, boxShadow: '0 2px 8px rgba(0,0,0,0.08)' }}>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Typography variant="h6" sx={{ fontWeight: 600 }}>
                  👥 Recent Patients
                </Typography>
                <IconButton size="small" color="primary">
                  <ViewIcon />
                </IconButton>
              </Box>
              <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: 2 }}>
                <Table size="small">
                  <TableHead sx={{ bgcolor: '#f8f9fa' }}>
                    <TableRow>
                      <TableCell><strong>Name</strong></TableCell>
                      <TableCell><strong>Phone</strong></TableCell>
                      <TableCell><strong>Status</strong></TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {recentPatients.length > 0 ? (
                      recentPatients.slice(0, 4).map((patient, idx) => (
                        <TableRow key={idx} hover>
                          <TableCell>
                            {patient.first_name || ''} {patient.last_name || ''}
                          </TableCell>
                          <TableCell>{patient.phone || 'N/A'}</TableCell>
                          <TableCell>
                            <Chip
                              label={patient.is_active ? 'Active' : 'Inactive'}
                              size="small"
                              sx={{
                                bgcolor: patient.is_active ? '#4caf5015' : '#f4433615',
                                color: patient.is_active ? '#4caf50' : '#f44336',
                                fontWeight: 500,
                              }}
                            />
                          </TableCell>
                        </TableRow>
                      ))
                    ) : (
                      <TableRow>
                        <TableCell colSpan={3} align="center">No patients found</TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
}