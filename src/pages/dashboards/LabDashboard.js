import React, { useState } from 'react';
import {
  Box,
  Grid,
  Typography,
  Card,
  CardContent,
  Avatar,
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
  Tabs,
  Tab,
  TextField,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  MenuItem,
  LinearProgress,
  Stepper,
  Step,
  StepLabel,
} from '@mui/material';
import {
  Science as LabIcon,
  Pending as PendingIcon,
  CheckCircle as CheckCircleIcon,
  Schedule as ScheduleIcon,
  Print as PrintIcon,
  Visibility as ViewIcon,
  Add as AddIcon,
  Assessment as ReportIcon,
  Warning as AlertIcon,
  Timeline as TimelineIcon,
} from '@mui/icons-material';

const LabDashboard = () => {
  const [loading, setLoading] = useState(false);
  const [tabValue, setTabValue] = useState(0);
  const [openResultDialog, setOpenResultDialog] = useState(false);
  const [selectedTest, setSelectedTest] = useState(null);
  
  // State for dashboard data
  const [stats, setStats] = useState({
    pendingTests: 15,
    completedToday: 42,
    urgentTests: 5,
    equipmentActive: 8,
  });
  
  const [pendingTests, setPendingTests] = useState([
    { id: 1, patient: 'John Doe', test: 'Complete Blood Count', priority: 'normal', requestedBy: 'Dr. Smith', requestedDate: '2024-05-01', status: 'pending' },
    { id: 2, patient: 'Jane Smith', test: 'X-Ray Chest', priority: 'urgent', requestedBy: 'Dr. Johnson', requestedDate: '2024-05-01', status: 'in-progress' },
    { id: 3, patient: 'Mike Johnson', test: 'COVID-19 PCR', priority: 'urgent', requestedBy: 'Dr. Williams', requestedDate: '2024-04-30', status: 'pending' },
    { id: 4, patient: 'Sarah Williams', test: 'Urinalysis', priority: 'normal', requestedBy: 'Dr. Brown', requestedDate: '2024-04-30', status: 'pending' },
    { id: 5, patient: 'Robert Brown', test: 'Lipid Profile', priority: 'normal', requestedBy: 'Dr. Smith', requestedDate: '2024-04-29', status: 'pending' },
  ]);
  
  const [completedTests, setCompletedTests] = useState([
    { id: 6, patient: 'Emily Davis', test: 'Blood Glucose', completedBy: 'Lab Tech', completedDate: '2024-05-01', result: 'Normal' },
    { id: 7, patient: 'David Wilson', test: 'ECG', completedBy: 'Lab Tech', completedDate: '2024-05-01', result: 'Abnormal' },
    { id: 8, patient: 'Lisa Anderson', test: 'Thyroid Profile', completedBy: 'Lab Tech', completedDate: '2024-04-30', result: 'Normal' },
  ]);
  
  const [testResults, setTestResults] = useState({
    result: '',
    notes: '',
    referenceRange: '',
  });

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'urgent': return '#f44336';
      case 'normal': return '#4caf50';
      default: return '#ff9800';
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed': return '#4caf50';
      case 'in-progress': return '#ff9800';
      case 'pending': return '#e3f2fd';
      default: return '#9e9e9e';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'completed': return <CheckCircleIcon sx={{ fontSize: 16 }} />;
      case 'in-progress': return <ScheduleIcon sx={{ fontSize: 16 }} />;
      default: return <PendingIcon sx={{ fontSize: 16 }} />;
    }
  };

  const handleOpenResults = (test) => {
    setSelectedTest(test);
    setOpenResultDialog(true);
  };

  const handleSaveResults = () => {
    // Add to completed tests
    const newCompleted = {
      id: Date.now(),
      patient: selectedTest.patient,
      test: selectedTest.test,
      completedBy: 'Current Lab Tech',
      completedDate: new Date().toISOString().split('T')[0],
      result: testResults.result,
    };
    setCompletedTests([newCompleted, ...completedTests]);
    
    // Remove from pending
    setPendingTests(pendingTests.filter(t => t.id !== selectedTest.id));
    
    // Update stats
    setStats({
      ...stats,
      pendingTests: stats.pendingTests - 1,
      completedToday: stats.completedToday + 1,
    });
    
    setOpenResultDialog(false);
    setTestResults({ result: '', notes: '', referenceRange: '' });
  };

  if (loading) {
    return (
      <Box sx={{ width: '100%' }}>
        <LinearProgress />
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3 }}>
      {/* Welcome Section */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" gutterBottom sx={{ fontWeight: 600 }}>
          Welcome to the Laboratory! 🔬
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Test management and results processing
        </Typography>
      </Box>

      {/* Statistics Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ height: '100%', bgcolor: '#fff3e0' }}>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Box>
                  <Typography color="#ed6c02" variant="body2" gutterBottom>
                    Pending Tests
                  </Typography>
                  <Typography variant="h3" sx={{ fontWeight: 700, color: '#ed6c02' }}>
                    {stats.pendingTests}
                  </Typography>
                </Box>
                <Avatar sx={{ bgcolor: '#ed6c0220', color: '#ed6c02', width: 56, height: 56 }}>
                  <PendingIcon sx={{ fontSize: 32 }} />
                </Avatar>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ height: '100%', bgcolor: '#e8f5e9' }}>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Box>
                  <Typography color="#2e7d32" variant="body2" gutterBottom>
                    Completed Today
                  </Typography>
                  <Typography variant="h3" sx={{ fontWeight: 700, color: '#2e7d32' }}>
                    {stats.completedToday}
                  </Typography>
                </Box>
                <Avatar sx={{ bgcolor: '#2e7d3220', color: '#2e7d32', width: 56, height: 56 }}>
                  <CheckCircleIcon sx={{ fontSize: 32 }} />
                </Avatar>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ height: '100%', bgcolor: '#fce4ec' }}>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Box>
                  <Typography color="#c62828" variant="body2" gutterBottom>
                    Urgent Tests
                  </Typography>
                  <Typography variant="h3" sx={{ fontWeight: 700, color: '#c62828' }}>
                    {stats.urgentTests}
                  </Typography>
                </Box>
                <Avatar sx={{ bgcolor: '#c6282820', color: '#c62828', width: 56, height: 56 }}>
                  <AlertIcon sx={{ fontSize: 32 }} />
                </Avatar>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ height: '100%', bgcolor: '#e3f2fd' }}>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Box>
                  <Typography color="#1976d2" variant="body2" gutterBottom>
                    Equipment Active
                  </Typography>
                  <Typography variant="h3" sx={{ fontWeight: 700, color: '#1976d2' }}>
                    {stats.equipmentActive}
                  </Typography>
                </Box>
                <Avatar sx={{ bgcolor: '#1976d220', color: '#1976d2', width: 56, height: 56 }}>
                  <LabIcon sx={{ fontSize: 32 }} />
                </Avatar>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Tabs Section */}
      <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
        <Tabs value={tabValue} onChange={(e, v) => setTabValue(v)}>
          <Tab label="⏳ Pending Tests" />
          <Tab label="✅ Completed Tests" />
          <Tab label="📊 Test Statistics" />
        </Tabs>
      </Box>

      {/* Tab 1: Pending Tests */}
      {tabValue === 0 && (
        <Card>
          <CardContent>
            <Typography variant="h6" sx={{ fontWeight: 600, mb: 3 }}>
              Laboratory Test Requests
            </Typography>
            <TableContainer component={Paper} variant="outlined">
              <Table>
                <TableHead sx={{ bgcolor: '#f5f5f5' }}>
                  <TableRow>
                    <TableCell><strong>Patient</strong></TableCell>
                    <TableCell><strong>Test Type</strong></TableCell>
                    <TableCell><strong>Priority</strong></TableCell>
                    <TableCell><strong>Requested By</strong></TableCell>
                    <TableCell><strong>Requested Date</strong></TableCell>
                    <TableCell><strong>Status</strong></TableCell>
                    <TableCell><strong>Action</strong></TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {pendingTests.map((test) => (
                    <TableRow key={test.id} hover>
                      <TableCell>{test.patient}</TableCell>
                      <TableCell>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <LabIcon sx={{ fontSize: 18, color: '#1976d2' }} />
                          {test.test}
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={test.priority}
                          size="small"
                          sx={{
                            bgcolor: `${getPriorityColor(test.priority)}20`,
                            color: getPriorityColor(test.priority),
                            fontWeight: test.priority === 'urgent' ? 600 : 400,
                          }}
                        />
                      </TableCell>
                      <TableCell>{test.requestedBy}</TableCell>
                      <TableCell>{test.requestedDate}</TableCell>
                      <TableCell>
                        <Chip
                          icon={getStatusIcon(test.status)}
                          label={test.status}
                          size="small"
                          sx={{
                            bgcolor: `${getStatusColor(test.status)}20`,
                            color: getStatusColor(test.status) === '#e3f2fd' ? '#1976d2' : getStatusColor(test.status),
                          }}
                        />
                      </TableCell>
                      <TableCell>
                        <Button
                          size="small"
                          variant="contained"
                          startIcon={<ReportIcon />}
                          onClick={() => handleOpenResults(test)}
                        >
                          Enter Results
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </CardContent>
        </Card>
      )}

      {/* Tab 2: Completed Tests */}
      {tabValue === 1 && (
        <Card>
          <CardContent>
            <Typography variant="h6" sx={{ fontWeight: 600, mb: 3 }}>
              Recently Completed Tests
            </Typography>
            <TableContainer component={Paper} variant="outlined">
              <Table>
                <TableHead sx={{ bgcolor: '#f5f5f5' }}>
                  <TableRow>
                    <TableCell><strong>Patient</strong></TableCell>
                    <TableCell><strong>Test Type</strong></TableCell>
                    <TableCell><strong>Result</strong></TableCell>
                    <TableCell><strong>Completed By</strong></TableCell>
                    <TableCell><strong>Date</strong></TableCell>
                    <TableCell><strong>Action</strong></TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {completedTests.map((test) => (
                    <TableRow key={test.id} hover>
                      <TableCell>{test.patient}</TableCell>
                      <TableCell>{test.test}</TableCell>
                      <TableCell>
                        <Chip
                          label={test.result}
                          size="small"
                          sx={{
                            bgcolor: test.result === 'Normal' ? '#4caf5020' : '#f4433620',
                            color: test.result === 'Normal' ? '#4caf50' : '#f44336',
                          }}
                        />
                      </TableCell>
                      <TableCell>{test.completedBy}</TableCell>
                      <TableCell>{test.completedDate}</TableCell>
                      <TableCell>
                        <IconButton size="small" color="primary">
                          <PrintIcon />
                        </IconButton>
                        <IconButton size="small" color="primary">
                          <ViewIcon />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </CardContent>
        </Card>
      )}

      {/* Tab 3: Test Statistics */}
      {tabValue === 2 && (
        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
                  Test Distribution
                </Typography>
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                  <Box>
                    <Typography variant="body2" color="text.secondary">Blood Tests</Typography>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mt: 1 }}>
                      <LinearProgress variant="determinate" value={65} sx={{ flex: 1, height: 10, borderRadius: 5 }} />
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>65%</Typography>
                    </Box>
                  </Box>
                  <Box>
                    <Typography variant="body2" color="text.secondary">Imaging (X-Ray, CT, MRI)</Typography>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mt: 1 }}>
                      <LinearProgress variant="determinate" value={20} sx={{ flex: 1, height: 10, borderRadius: 5 }} />
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>20%</Typography>
                    </Box>
                  </Box>
                  <Box>
                    <Typography variant="body2" color="text.secondary">Microbiology</Typography>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mt: 1 }}>
                      <LinearProgress variant="determinate" value={10} sx={{ flex: 1, height: 10, borderRadius: 5 }} />
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>10%</Typography>
                    </Box>
                  </Box>
                  <Box>
                    <Typography variant="body2" color="text.secondary">Other Tests</Typography>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mt: 1 }}>
                      <LinearProgress variant="determinate" value={5} sx={{ flex: 1, height: 10, borderRadius: 5 }} />
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>5%</Typography>
                    </Box>
                  </Box>
                </Box>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
                  Turnaround Time
                </Typography>
                <Box sx={{ textAlign: 'center', py: 4 }}>
                  <Typography variant="h2" sx={{ fontWeight: 700, color: '#1976d2' }}>
                    4.2
                  </Typography>
                  <Typography variant="body1" color="text.secondary">
                    Average hours per test
                  </Typography>
                  <Typography variant="caption" color="success.main" sx={{ mt: 2, display: 'block' }}>
                    ↓ 0.5 hours from last week
                  </Typography>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      )}

      {/* Quick Actions */}
      <Box sx={{ mt: 4 }}>
        <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
          Quick Actions
        </Typography>
        <Grid container spacing={2}>
          <Grid item>
            <Button variant="contained" startIcon={<AddIcon />}>
              New Test Request
            </Button>
          </Grid>
          <Grid item>
            <Button variant="outlined" startIcon={<PrintIcon />}>
              Print Reports
            </Button>
          </Grid>
          <Grid item>
            <Button variant="outlined" startIcon={<TimelineIcon />}>
              View Analytics
            </Button>
          </Grid>
          <Grid item>
            <Button variant="outlined" startIcon={<LabIcon />}>
              Equipment Status
            </Button>
          </Grid>
        </Grid>
      </Box>

      {/* Enter Results Dialog */}
      <Dialog open={openResultDialog} onClose={() => setOpenResultDialog(false)} maxWidth="md" fullWidth>
        <DialogTitle>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <ReportIcon color="primary" />
            <Typography variant="h6">Enter Test Results</Typography>
          </Box>
        </DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3, mt: 2 }}>
            <Paper sx={{ p: 2, bgcolor: '#f5f5f5' }}>
              <Grid container spacing={2}>
                <Grid item xs={6}>
                  <Typography variant="body2" color="text.secondary">Patient:</Typography>
                  <Typography variant="body1" sx={{ fontWeight: 500 }}>{selectedTest?.patient}</Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="body2" color="text.secondary">Test Type:</Typography>
                  <Typography variant="body1" sx={{ fontWeight: 500 }}>{selectedTest?.test}</Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="body2" color="text.secondary">Requested By:</Typography>
                  <Typography variant="body1">{selectedTest?.requestedBy}</Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="body2" color="text.secondary">Request Date:</Typography>
                  <Typography variant="body1">{selectedTest?.requestedDate}</Typography>
                </Grid>
              </Grid>
            </Paper>

            <TextField
              fullWidth
              label="Test Result"
              select
              value={testResults.result}
              onChange={(e) => setTestResults({ ...testResults, result: e.target.value })}
            >
              <MenuItem value="Normal">Normal</MenuItem>
              <MenuItem value="Abnormal">Abnormal</MenuItem>
              <MenuItem value="Borderline">Borderline</MenuItem>
              <MenuItem value="Critical">Critical</MenuItem>
            </TextField>

            <TextField
              fullWidth
              label="Reference Range"
              placeholder="e.g., 4.5-11.0 x10^3/uL"
              value={testResults.referenceRange}
              onChange={(e) => setTestResults({ ...testResults, referenceRange: e.target.value })}
            />

            <TextField
              fullWidth
              label="Additional Notes / Observations"
              multiline
              rows={4}
              value={testResults.notes}
              onChange={(e) => setTestResults({ ...testResults, notes: e.target.value })}
              placeholder="Enter any relevant notes about the test results..."
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenResultDialog(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleSaveResults}>Submit Results</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default LabDashboard;