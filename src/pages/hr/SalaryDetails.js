import React, { useState, useEffect } from 'react';
import {
  Box,
  Paper,
  Typography,
  Grid,
  Card,
  CardContent,
  Divider,
  CircularProgress,
  Chip,
  Button,
} from '@mui/material';
import { useNavigate, useParams } from 'react-router-dom';
import { hrService } from '../../services/api';
import { toast } from 'react-toastify';
import { format } from 'date-fns';

export default function SalaryDetails() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [salary, setSalary] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSalary();
  }, [id]);

  const fetchSalary = async () => {
    try {
      const response = await hrService.getSalaryById(id);
      setSalary(response.data.data);
    } catch (error) {
      console.error('Failed to fetch salary:', error);
      toast.error('Failed to load salary details');
      navigate('/salaries');
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
    }).format(amount || 0);
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
        <CircularProgress />
      </Box>
    );
  }

  if (!salary) return null;

  const totalAllowances = (salary.hra || 0) + (salary.da || 0) + 
                          (salary.medical_allowance || 0) + (salary.travel_allowance || 0) + 
                          (salary.other_allowances || 0);
  const totalDeductions = (salary.pf_deduction || 0) + (salary.tax_deduction || 0) + 
                          (salary.other_deductions || 0);

  return (
    <Box>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" fontWeight="600">
          Salary Details
        </Typography>
        <Button variant="outlined" onClick={() => navigate('/salaries')}>
          Back to List
        </Button>
      </Box>

      {/* Employee Info Card */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="h6" fontWeight="600" gutterBottom>
            Employee Information
          </Typography>
          <Grid container spacing={2}>
            <Grid item xs={12} md={4}>
              <Typography variant="body2" color="text.secondary">Employee Name</Typography>
              <Typography variant="body1" fontWeight={500}>
                {salary.staff?.user?.username || salary.staff?.employee_id}
              </Typography>
            </Grid>
            <Grid item xs={12} md={4}>
              <Typography variant="body2" color="text.secondary">Employee ID</Typography>
              <Typography variant="body1" fontWeight={500}>
                {salary.staff?.employee_id}
              </Typography>
            </Grid>
            <Grid item xs={12} md={4}>
              <Typography variant="body2" color="text.secondary">Status</Typography>
              <Chip
                label={salary.is_active ? 'Active' : 'Inactive'}
                color={salary.is_active ? 'success' : 'default'}
                size="small"
              />
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* Salary Components */}
      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" fontWeight="600" gutterBottom>
                Salary Components
              </Typography>
              <Divider sx={{ mb: 2 }} />
              <Grid container spacing={2}>
                <Grid item xs={6}>
                  <Typography variant="body2" color="text.secondary">Basic Salary</Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="body2" align="right">
                    {formatCurrency(salary.basic_salary)}
                  </Typography>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" fontWeight="600" gutterBottom>
                Effective Period
              </Typography>
              <Divider sx={{ mb: 2 }} />
              <Grid container spacing={2}>
                <Grid item xs={6}>
                  <Typography variant="body2" color="text.secondary">Effective From</Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="body2" align="right">
                    {format(new Date(salary.effective_from), 'MMM dd, yyyy')}
                  </Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="body2" color="text.secondary">Effective To</Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="body2" align="right">
                    {salary.effective_to ? format(new Date(salary.effective_to), 'MMM dd, yyyy') : 'Present'}
                  </Typography>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography variant="h6" fontWeight="600" gutterBottom>
                Allowances
              </Typography>
              <Divider sx={{ mb: 2 }} />
              <Grid container spacing={2}>
                <Grid item xs={6}>
                  <Typography variant="body2" color="text.secondary">HRA</Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="body2" align="right">{formatCurrency(salary.hra)}</Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="body2" color="text.secondary">DA</Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="body2" align="right">{formatCurrency(salary.da)}</Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="body2" color="text.secondary">Medical Allowance</Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="body2" align="right">{formatCurrency(salary.medical_allowance)}</Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="body2" color="text.secondary">Travel Allowance</Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="body2" align="right">{formatCurrency(salary.travel_allowance)}</Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="body2" color="text.secondary">Other Allowances</Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="body2" align="right">{formatCurrency(salary.other_allowances)}</Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="subtitle2" fontWeight="600">Total Allowances</Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="subtitle2" fontWeight="600" align="right" color="success.main">
                    {formatCurrency(totalAllowances)}
                  </Typography>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography variant="h6" fontWeight="600" gutterBottom>
                Deductions
              </Typography>
              <Divider sx={{ mb: 2 }} />
              <Grid container spacing={2}>
                <Grid item xs={6}>
                  <Typography variant="body2" color="text.secondary">PF Deduction</Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="body2" align="right">{formatCurrency(salary.pf_deduction)}</Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="body2" color="text.secondary">Tax Deduction</Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="body2" align="right">{formatCurrency(salary.tax_deduction)}</Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="body2" color="text.secondary">Other Deductions</Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="body2" align="right">{formatCurrency(salary.other_deductions)}</Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="subtitle2" fontWeight="600">Total Deductions</Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="subtitle2" fontWeight="600" align="right" color="error.main">
                    {formatCurrency(totalDeductions)}
                  </Typography>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Grid>

        {/* Net Salary Summary */}
        <Grid item xs={12}>
          <Card sx={{ bgcolor: '#e3f2fd' }}>
            <CardContent>
              <Grid container spacing={2} alignItems="center">
                <Grid item xs={8}>
                  <Typography variant="h5" fontWeight="600">
                    Net Salary
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Basic + Allowances - Deductions
                  </Typography>
                </Grid>
                <Grid item xs={4}>
                  <Typography variant="h4" fontWeight="700" color="primary" align="right">
                    {formatCurrency(salary.net_salary)}
                  </Typography>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Grid>

        {salary.notes && (
          <Grid item xs={12}>
            <Card>
              <CardContent>
                <Typography variant="h6" fontWeight="600" gutterBottom>
                  Notes
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {salary.notes}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        )}
      </Grid>

      {/* Action Buttons */}
      <Box sx={{ display: 'flex', gap: 2, justifyContent: 'flex-end', mt: 3 }}>
        <Button variant="outlined" onClick={() => navigate('/salaries')}>
          Back to List
        </Button>
        <Button
          variant="contained"
          onClick={() => navigate(`/salaries/${id}/edit`)}
        >
          Edit Salary
        </Button>
      </Box>
    </Box>
  );
}