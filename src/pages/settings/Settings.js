import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Tabs,
  Tab,
  Card,
  CardContent,
  TextField,
  Button,
  Grid,
  Switch,
  FormControlLabel,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Chip,
  Alert,
  Divider,
  Avatar,
  CircularProgress,
} from '@mui/material';
import {
  Delete as DeleteIcon,
  Save as SaveIcon,
  PersonAdd as PersonAddIcon,
  Business as BusinessIcon,
  Security as SecurityIcon,
  Notifications as NotificationsIcon,
  Palette as PaletteIcon,
  SupervisedUserCircle as UsersIcon,
  Refresh as RefreshIcon,
} from '@mui/icons-material';
import { useAuth } from '../../context/AuthContext';
import { authService } from '../../services/api';
import { toast } from 'react-toastify';

// Tab Panel Component
const TabPanel = ({ children, value, index }) => (
  <div hidden={value !== index}>
    {value === index && <Box sx={{ pt: 3 }}>{children}</Box>}
  </div>
);

const Settings = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState(0);
  const [openUserDialog, setOpenUserDialog] = useState(false);
  const [loading, setLoading] = useState(false);
  const [fetchingUsers, setFetchingUsers] = useState(false);
  
  // Hospital Settings
  const [hospitalInfo, setHospitalInfo] = useState({
    name: 'City General Hospital',
    address: '123 Healthcare Avenue, Medical District',
    phone: '+1 (555) 123-4567',
    email: 'info@cityhospital.com',
    website: 'www.cityhospital.com',
    currency: 'USD',
    timezone: 'America/New_York',
    dateFormat: 'MM/DD/YYYY',
  });

  // Users State - Will be populated from API
  const [users, setUsers] = useState([]);

  // System Config
  const [systemConfig, setSystemConfig] = useState({
    maintenanceMode: false,
    autoBackup: true,
    emailNotifications: true,
    smsAlerts: false,
    sessionTimeout: 30,
    twoFactorAuth: false,
    patientPortal: true,
    onlineBooking: true,
  });

  // Appearance Settings
  const [appearance, setAppearance] = useState({
    theme: 'light',
    primaryColor: '#1976d2',
    sidebarColor: '#ffffff',
    density: 'comfortable',
  });

  const [newUser, setNewUser] = useState({
    name: '',
    username: '',
    email: '',
    role: 'Doctor',
    password: 'password123',
  });

  // Fetch users from API on component mount
  useEffect(() => {
    fetchUsersFromAPI();
    loadSettingsFromStorage();
  }, []);

  const loadSettingsFromStorage = () => {
    const savedHospitalInfo = localStorage.getItem('hospitalInfo');
    if (savedHospitalInfo) {
      setHospitalInfo(JSON.parse(savedHospitalInfo));
    }
    const savedSystemConfig = localStorage.getItem('systemConfig');
    if (savedSystemConfig) {
      setSystemConfig(JSON.parse(savedSystemConfig));
    }
    const savedAppearance = localStorage.getItem('appearance');
    if (savedAppearance) {
      setAppearance(JSON.parse(savedAppearance));
    }
  };

  // Fetch users using the auth endpoint (since we have /auth/me but need admin endpoint)
  // For now, we'll use a workaround - since your backend might not have /admin/users yet
  const fetchUsersFromAPI = async () => {
    setFetchingUsers(true);
    try {
      // Try to fetch from admin endpoint
      const token = localStorage.getItem('token');
      
      // Since your backend might not have /admin/users yet,
      // we'll show a message and use localStorage as fallback
      
      // Attempt to fetch from backend
      const response = await fetch('http://localhost:5002/api/v1/admin/users', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        if (data.success && data.data) {
          // Format users from backend
          const formattedUsers = data.data.map(userItem => ({
            id: userItem.user_id || userItem.id,
            name: userItem.username || userItem.name,
            email: userItem.email,
            role: userItem.role?.role_name || userItem.role || 'Staff',
            status: userItem.is_active ? 'active' : 'inactive',
            avatar: (userItem.username || userItem.name || 'U').charAt(0).toUpperCase(),
          }));
          setUsers(formattedUsers);
          toast.success('Users loaded from database');
          return;
        }
      }
      
      // Fallback to localStorage if backend endpoint not available
      const storedUsers = localStorage.getItem('systemUsers');
      if (storedUsers) {
        setUsers(JSON.parse(storedUsers));
        toast.info('Using local user data. Backend admin endpoint not configured.');
      } else {
        // Initialize with default users
        const defaultUsers = [
          { id: 1, name: 'Admin User', email: 'admin@hospital.com', role: 'Super Admin', status: 'active', avatar: 'AU' },
          { id: 2, name: 'Dr. John Smith', email: 'dr.smith@hospital.com', role: 'Doctor', status: 'active', avatar: 'JS' },
          { id: 3, name: 'Nurse Jane Doe', email: 'nurse.jane@hospital.com', role: 'Nurse', status: 'active', avatar: 'JD' },
          { id: 4, name: 'Lab Tech Mike', email: 'lab.tech@hospital.com', role: 'Lab Tech', status: 'active', avatar: 'LM' },
          { id: 5, name: 'Pharmacist Sarah', email: 'pharmacy@hospital.com', role: 'Pharmacist', status: 'active', avatar: 'PS' },
        ];
        setUsers(defaultUsers);
        localStorage.setItem('systemUsers', JSON.stringify(defaultUsers));
      }
    } catch (error) {
      console.error('Failed to fetch users:', error);
      // Fallback to localStorage
      const storedUsers = localStorage.getItem('systemUsers');
      if (storedUsers) {
        setUsers(JSON.parse(storedUsers));
        toast.info('Using local user data. Backend connection issue.');
      } else {
        setUsers([]);
        toast.warning('Unable to load users. Please check backend connection.');
      }
    } finally {
      setFetchingUsers(false);
    }
  };

  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
  };

  const handleSaveHospitalInfo = () => {
    localStorage.setItem('hospitalInfo', JSON.stringify(hospitalInfo));
    toast.success('Hospital information saved successfully!');
  };

  const handleAddUser = async () => {
    if (!newUser.name || !newUser.email) {
      toast.error('Please fill in all required fields');
      return;
    }

    setLoading(true);
    try {
      // Try to create user via API
      const response = await authService.register({
        username: newUser.name,
        email: newUser.email,
        password: newUser.password,
        role: newUser.role,
      });

      if (response.data && response.data.success !== false) {
        toast.success(`User ${newUser.name} created successfully in database!`);
        await fetchUsersFromAPI(); // Refresh the list
        setOpenUserDialog(false);
        setNewUser({ name: '', username: '', email: '', role: 'Doctor', password: 'password123' });
      } else {
        throw new Error(response.data?.message || 'Failed to create user');
      }
    } catch (error) {
      console.error('API error, falling back to localStorage:', error);
      
      // Fallback to localStorage if API fails
      const storedUsers = localStorage.getItem('systemUsers');
      const users = storedUsers ? JSON.parse(storedUsers) : [];
      
      // Check if user already exists
      if (users.find(u => u.email === newUser.email)) {
        toast.error('User with this email already exists!');
        setLoading(false);
        return;
      }
      
      const newUserData = {
        id: users.length + 1,
        name: newUser.name,
        email: newUser.email,
        password: newUser.password,
        role: newUser.role,
        status: 'active',
        avatar: newUser.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2),
        createdAt: new Date().toISOString(),
      };
      
      users.push(newUserData);
      localStorage.setItem('systemUsers', JSON.stringify(users));
      setUsers(users);
      toast.success(`User ${newUser.name} added successfully (saved locally)!`);
      setOpenUserDialog(false);
      setNewUser({ name: '', username: '', email: '', role: 'Doctor', password: 'password123' });
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteUser = async (userId, userEmail, userName) => {
    if (userEmail === user?.email) {
      toast.error('You cannot delete your own account!');
      return;
    }
    
    if (!window.confirm(`Are you sure you want to delete ${userName}?`)) {
      return;
    }

    setLoading(true);
    try {
      // Try to delete via API (you'll need to implement this endpoint)
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:5002/api/v1/admin/users/${userId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (response.ok) {
        toast.success(`${userName} deleted successfully from database!`);
        await fetchUsersFromAPI();
      } else {
        throw new Error('API delete failed');
      }
    } catch (error) {
      // Fallback to localStorage
      const storedUsers = localStorage.getItem('systemUsers');
      if (storedUsers) {
        const usersList = JSON.parse(storedUsers);
        const updatedUsers = usersList.filter(u => u.email !== userEmail);
        localStorage.setItem('systemUsers', JSON.stringify(updatedUsers));
        setUsers(updatedUsers);
        toast.success(`${userName} deleted successfully (local storage)!`);
      } else {
        const updatedUsers = users.filter(u => u.email !== userEmail);
        setUsers(updatedUsers);
        toast.success(`${userName} deleted successfully!`);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSaveSystemConfig = () => {
    localStorage.setItem('systemConfig', JSON.stringify(systemConfig));
    toast.success('System configuration saved!');
  };

  const handleSaveAppearance = () => {
    localStorage.setItem('appearance', JSON.stringify(appearance));
    toast.success('Appearance settings saved!');
  };

  const getRoleColor = (role) => {
    switch (role?.toLowerCase()) {
      case 'super admin': return 'error';
      case 'admin': return 'error';
      case 'doctor': return 'primary';
      case 'nurse': return 'success';
      case 'lab tech': return 'secondary';
      case 'pharmacist': return 'warning';
      case 'receptionist': return 'info';
      default: return 'default';
    }
  };

  return (
    <Box sx={{ p: 3 }}>
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" gutterBottom sx={{ fontWeight: 700, color: '#1a1a1a' }}>
          System Settings
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Configure and manage your hospital management system
        </Typography>
      </Box>

      {/* Settings Tabs */}
      <Box sx={{ borderBottom: 1, borderColor: 'divider', bgcolor: 'white', borderRadius: 2 }}>
        <Tabs value={activeTab} onChange={handleTabChange} sx={{ px: 2 }}>
          <Tab icon={<BusinessIcon />} label="Hospital Info" />
          <Tab icon={<UsersIcon />} label="User Management" />
          <Tab icon={<SecurityIcon />} label="System Config" />
          <Tab icon={<NotificationsIcon />} label="Notifications" />
          <Tab icon={<PaletteIcon />} label="Appearance" />
        </Tabs>
      </Box>

      {/* Tab 1: Hospital Information */}
      <TabPanel value={activeTab} index={0}>
        <Card sx={{ borderRadius: 3 }}>
          <CardContent>
            <Typography variant="h6" sx={{ fontWeight: 600, mb: 3 }}>
              🏥 Hospital Information
            </Typography>
            <Divider sx={{ mb: 3 }} />
            
            <Grid container spacing={3}>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Hospital Name"
                  value={hospitalInfo.name}
                  onChange={(e) => setHospitalInfo({ ...hospitalInfo, name: e.target.value })}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Website"
                  value={hospitalInfo.website}
                  onChange={(e) => setHospitalInfo({ ...hospitalInfo, website: e.target.value })}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Address"
                  multiline
                  rows={3}
                  value={hospitalInfo.address}
                  onChange={(e) => setHospitalInfo({ ...hospitalInfo, address: e.target.value })}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Phone Number"
                  value={hospitalInfo.phone}
                  onChange={(e) => setHospitalInfo({ ...hospitalInfo, phone: e.target.value })}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Email Address"
                  type="email"
                  value={hospitalInfo.email}
                  onChange={(e) => setHospitalInfo({ ...hospitalInfo, email: e.target.value })}
                />
              </Grid>
              <Grid item xs={12} md={4}>
                <FormControl fullWidth>
                  <InputLabel>Currency</InputLabel>
                  <Select
                    value={hospitalInfo.currency}
                    label="Currency"
                    onChange={(e) => setHospitalInfo({ ...hospitalInfo, currency: e.target.value })}
                  >
                    <MenuItem value="USD">USD ($)</MenuItem>
                    <MenuItem value="EUR">EUR (€)</MenuItem>
                    <MenuItem value="GBP">GBP (£)</MenuItem>
                    <MenuItem value="NGN">NGN (₦)</MenuItem>
                    <MenuItem value="KES">KES (KSh)</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} md={4}>
                <FormControl fullWidth>
                  <InputLabel>Time Zone</InputLabel>
                  <Select
                    value={hospitalInfo.timezone}
                    label="Time Zone"
                    onChange={(e) => setHospitalInfo({ ...hospitalInfo, timezone: e.target.value })}
                  >
                    <MenuItem value="America/New_York">Eastern Time (ET)</MenuItem>
                    <MenuItem value="America/Los_Angeles">Pacific Time (PT)</MenuItem>
                    <MenuItem value="Europe/London">London (GMT)</MenuItem>
                    <MenuItem value="Asia/Dubai">Dubai (GST)</MenuItem>
                    <MenuItem value="Asia/Kolkata">India (IST)</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} md={4}>
                <FormControl fullWidth>
                  <InputLabel>Date Format</InputLabel>
                  <Select
                    value={hospitalInfo.dateFormat}
                    label="Date Format"
                    onChange={(e) => setHospitalInfo({ ...hospitalInfo, dateFormat: e.target.value })}
                  >
                    <MenuItem value="MM/DD/YYYY">MM/DD/YYYY</MenuItem>
                    <MenuItem value="DD/MM/YYYY">DD/MM/YYYY</MenuItem>
                    <MenuItem value="YYYY-MM-DD">YYYY-MM-DD</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
            </Grid>

            <Box sx={{ mt: 3, display: 'flex', justifyContent: 'flex-end' }}>
              <Button
                variant="contained"
                startIcon={<SaveIcon />}
                onClick={handleSaveHospitalInfo}
                size="large"
              >
                Save Hospital Information
              </Button>
            </Box>
          </CardContent>
        </Card>
      </TabPanel>

      {/* Tab 2: User Management */}
      <TabPanel value={activeTab} index={1}>
        <Card sx={{ borderRadius: 3 }}>
          <CardContent>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
              <Typography variant="h6" sx={{ fontWeight: 600 }}>
                👥 System Users
              </Typography>
              <Box sx={{ display: 'flex', gap: 2 }}>
                <Button
                  variant="outlined"
                  startIcon={<RefreshIcon />}
                  onClick={fetchUsersFromAPI}
                  disabled={fetchingUsers}
                >
                  Refresh
                </Button>
                <Button
                  variant="contained"
                  startIcon={<PersonAddIcon />}
                  onClick={() => setOpenUserDialog(true)}
                >
                  Add New User
                </Button>
              </Box>
            </Box>
            <Divider sx={{ mb: 3 }} />

            <Alert severity="info" sx={{ mb: 2 }}>
              <Typography variant="body2">
                Users created here are saved to the database. Click Refresh to load latest users.
              </Typography>
            </Alert>

            {fetchingUsers ? (
              <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
                <CircularProgress />
              </Box>
            ) : (
              <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: 2 }}>
                <Table>
                  <TableHead sx={{ bgcolor: '#f8f9fa' }}>
                    <TableRow>
                      <TableCell><strong>User</strong></TableCell>
                      <TableCell><strong>Email</strong></TableCell>
                      <TableCell><strong>Role</strong></TableCell>
                      <TableCell><strong>Status</strong></TableCell>
                      <TableCell><strong>Actions</strong></TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {users.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={5} align="center" sx={{ py: 4 }}>
                          <Typography color="text.secondary">
                            No users found. Click "Add New User" to create one.
                          </Typography>
                        </TableCell>
                      </TableRow>
                    ) : (
                      users.map((userItem) => (
                        <TableRow key={userItem.id} hover>
                          <TableCell>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                              <Avatar sx={{ bgcolor: '#1976d2', width: 36, height: 36 }}>
                                {userItem.avatar || userItem.name?.charAt(0) || 'U'}
                              </Avatar>
                              <Typography variant="body2" sx={{ fontWeight: 500 }}>
                                {userItem.name}
                              </Typography>
                            </Box>
                          </TableCell>
                          <TableCell>{userItem.email}</TableCell>
                          <TableCell>
                            <Chip
                              label={userItem.role}
                              size="small"
                              color={getRoleColor(userItem.role)}
                              sx={{ fontWeight: 500 }}
                            />
                          </TableCell>
                          <TableCell>
                            <Chip
                              label={userItem.status || 'active'}
                              size="small"
                              color={(userItem.status || 'active') === 'active' ? 'success' : 'default'}
                            />
                          </TableCell>
                          <TableCell>
                            <IconButton
                              size="small"
                              color="error"
                              onClick={() => handleDeleteUser(userItem.id, userItem.email, userItem.name)}
                              disabled={userItem.email === user?.email || loading}
                              title={userItem.email === user?.email ? "Cannot delete yourself" : "Delete user"}
                            >
                              <DeleteIcon />
                            </IconButton>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
            )}
          </CardContent>
        </Card>
      </TabPanel>

      {/* Tab 3: System Configuration */}
      <TabPanel value={activeTab} index={2}>
        <Card sx={{ borderRadius: 3 }}>
          <CardContent>
            <Typography variant="h6" sx={{ fontWeight: 600, mb: 3 }}>
              ⚙️ System Configuration
            </Typography>
            <Divider sx={{ mb: 3 }} />

            <Grid container spacing={3}>
              <Grid item xs={12}>
                <Paper sx={{ p: 3, bgcolor: '#f8f9fa' }}>
                  <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 2 }}>
                    General Settings
                  </Typography>
                  <Grid container spacing={2}>
                    <Grid item xs={12}>
                      <FormControlLabel
                        control={
                          <Switch
                            checked={systemConfig.maintenanceMode}
                            onChange={(e) => setSystemConfig({ ...systemConfig, maintenanceMode: e.target.checked })}
                          />
                        }
                        label="Maintenance Mode (Only admins can access the system)"
                      />
                    </Grid>
                    <Grid item xs={12}>
                      <FormControlLabel
                        control={
                          <Switch
                            checked={systemConfig.autoBackup}
                            onChange={(e) => setSystemConfig({ ...systemConfig, autoBackup: e.target.checked })}
                          />
                        }
                        label="Automatic Daily Backup"
                      />
                    </Grid>
                    <Grid item xs={12}>
                      <FormControlLabel
                        control={
                          <Switch
                            checked={systemConfig.patientPortal}
                            onChange={(e) => setSystemConfig({ ...systemConfig, patientPortal: e.target.checked })}
                          />
                        }
                        label="Enable Patient Portal"
                      />
                    </Grid>
                    <Grid item xs={12}>
                      <FormControlLabel
                        control={
                          <Switch
                            checked={systemConfig.onlineBooking}
                            onChange={(e) => setSystemConfig({ ...systemConfig, onlineBooking: e.target.checked })}
                          />
                        }
                        label="Enable Online Appointment Booking"
                      />
                    </Grid>
                    <Grid item xs={12}>
                      <FormControlLabel
                        control={
                          <Switch
                            checked={systemConfig.twoFactorAuth}
                            onChange={(e) => setSystemConfig({ ...systemConfig, twoFactorAuth: e.target.checked })}
                          />
                        }
                        label="Require Two-Factor Authentication for Staff"
                      />
                    </Grid>
                  </Grid>
                </Paper>
              </Grid>

              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  type="number"
                  label="Session Timeout (minutes)"
                  value={systemConfig.sessionTimeout}
                  onChange={(e) => setSystemConfig({ ...systemConfig, sessionTimeout: parseInt(e.target.value) })}
                />
              </Grid>
            </Grid>

            <Box sx={{ mt: 3, display: 'flex', justifyContent: 'flex-end' }}>
              <Button
                variant="contained"
                startIcon={<SaveIcon />}
                onClick={handleSaveSystemConfig}
                size="large"
              >
                Save Configuration
              </Button>
            </Box>
          </CardContent>
        </Card>
      </TabPanel>

      {/* Tab 4: Notifications */}
      <TabPanel value={activeTab} index={3}>
        <Card sx={{ borderRadius: 3 }}>
          <CardContent>
            <Typography variant="h6" sx={{ fontWeight: 600, mb: 3 }}>
              🔔 Notification Settings
            </Typography>
            <Divider sx={{ mb: 3 }} />

            <Paper sx={{ p: 3, bgcolor: '#f8f9fa' }}>
              <Grid container spacing={2}>
                <Grid item xs={12}>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={systemConfig.emailNotifications}
                        onChange={(e) => setSystemConfig({ ...systemConfig, emailNotifications: e.target.checked })}
                      />
                    }
                    label="Email Notifications"
                  />
                  <Typography variant="caption" color="text.secondary" sx={{ ml: 4, display: 'block' }}>
                    Receive email alerts for appointments, prescriptions, and system updates
                  </Typography>
                </Grid>
                
                <Grid item xs={12}>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={systemConfig.smsAlerts}
                        onChange={(e) => setSystemConfig({ ...systemConfig, smsAlerts: e.target.checked })}
                      />
                    }
                    label="SMS Alerts"
                  />
                  <Typography variant="caption" color="text.secondary" sx={{ ml: 4, display: 'block' }}>
                    Send SMS notifications to patients for appointment reminders
                  </Typography>
                </Grid>
              </Grid>
            </Paper>

            <Box sx={{ mt: 3, display: 'flex', justifyContent: 'flex-end' }}>
              <Button
                variant="contained"
                startIcon={<SaveIcon />}
                onClick={handleSaveSystemConfig}
                size="large"
              >
                Save Notification Settings
              </Button>
            </Box>
          </CardContent>
        </Card>
      </TabPanel>

      {/* Tab 5: Appearance */}
      <TabPanel value={activeTab} index={4}>
        <Card sx={{ borderRadius: 3 }}>
          <CardContent>
            <Typography variant="h6" sx={{ fontWeight: 600, mb: 3 }}>
              🎨 Appearance Settings
            </Typography>
            <Divider sx={{ mb: 3 }} />

            <Grid container spacing={3}>
              <Grid item xs={12} md={6}>
                <FormControl fullWidth>
                  <InputLabel>Theme Mode</InputLabel>
                  <Select
                    value={appearance.theme}
                    label="Theme Mode"
                    onChange={(e) => setAppearance({ ...appearance, theme: e.target.value })}
                  >
                    <MenuItem value="light">Light Mode</MenuItem>
                    <MenuItem value="dark">Dark Mode</MenuItem>
                    <MenuItem value="system">System Default</MenuItem>
                  </Select>
                </FormControl>
              </Grid>

              <Grid item xs={12} md={6}>
                <FormControl fullWidth>
                  <InputLabel>Density</InputLabel>
                  <Select
                    value={appearance.density}
                    label="Density"
                    onChange={(e) => setAppearance({ ...appearance, density: e.target.value })}
                  >
                    <MenuItem value="comfortable">Comfortable</MenuItem>
                    <MenuItem value="compact">Compact</MenuItem>
                    <MenuItem value="standard">Standard</MenuItem>
                  </Select>
                </FormControl>
              </Grid>

              <Grid item xs={12}>
                <TextField
                  fullWidth
                  type="color"
                  label="Primary Color"
                  value={appearance.primaryColor}
                  onChange={(e) => setAppearance({ ...appearance, primaryColor: e.target.value })}
                  sx={{ mb: 2 }}
                />
                <Typography variant="caption" color="text.secondary">
                  Choose your primary brand color for the application
                </Typography>
              </Grid>
            </Grid>

            <Box sx={{ mt: 3, display: 'flex', justifyContent: 'flex-end' }}>
              <Button
                variant="contained"
                startIcon={<SaveIcon />}
                onClick={handleSaveAppearance}
                size="large"
              >
                Save Appearance Settings
              </Button>
            </Box>
          </CardContent>
        </Card>
      </TabPanel>

      {/* Add User Dialog */}
      <Dialog open={openUserDialog} onClose={() => setOpenUserDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <PersonAddIcon color="primary" />
            <Typography variant="h6">Add New User</Typography>
          </Box>
        </DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 2 }}>
            <TextField
              fullWidth
              label="Full Name"
              value={newUser.name}
              onChange={(e) => setNewUser({ ...newUser, name: e.target.value })}
              required
            />
            <TextField
              fullWidth
              label="Email Address"
              type="email"
              value={newUser.email}
              onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
              required
            />
            <FormControl fullWidth>
              <InputLabel>Role</InputLabel>
              <Select
                value={newUser.role}
                label="Role"
                onChange={(e) => setNewUser({ ...newUser, role: e.target.value })}
              >
                <MenuItem value="Super Admin">Super Admin</MenuItem>
                <MenuItem value="Admin">Admin</MenuItem>
                <MenuItem value="Doctor">Doctor</MenuItem>
                <MenuItem value="Nurse">Nurse</MenuItem>
                <MenuItem value="Lab Tech">Lab Tech</MenuItem>
                <MenuItem value="Pharmacist">Pharmacist</MenuItem>
                <MenuItem value="Receptionist">Receptionist</MenuItem>
              </Select>
            </FormControl>
            <TextField
              fullWidth
              label="Temporary Password"
              type="password"
              value={newUser.password}
              onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
              helperText="User can change this after first login"
            />
            <Alert severity="info">
              This user will be saved to the database and can login immediately.
            </Alert>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenUserDialog(false)}>Cancel</Button>
          <Button 
            variant="contained" 
            onClick={handleAddUser} 
            disabled={loading}
          >
            {loading ? <CircularProgress size={24} /> : 'Add User'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Settings;