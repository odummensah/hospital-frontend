import React, { createContext, useState, useContext, useEffect } from 'react';
import { authService } from '../services/api';
import { toast } from 'react-toastify';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [token, setToken] = useState(localStorage.getItem('token'));

  useEffect(() => {
    if (token) {
      loadUser();
    } else {
      setLoading(false);
    }
  }, [token]);

  // Helper function to extract user role from various possible structures
  const extractUserRole = (userData) => {
    if (!userData) return null;
    
    // If user has role property
    if (userData.role) {
      // If role is an object with role_name
      if (typeof userData.role === 'object') {
        return userData.role.role_name || userData.role.name || 'Staff';
      }
      // If role is a string
      return userData.role;
    }
    
    // If user has role_name property
    if (userData.role_name) return userData.role_name;
    
    // If user has role_id but no role name
    if (userData.role_id) return 'Staff';
    
    return 'Staff'; // Default role
  };

  const loadUser = async () => {
    try {
      const response = await authService.getMe();
      const userData = response.data.data;
      
      // Debug logging
      console.log('=== AUTH DEBUG INFO ===');
      console.log('Raw user data from API:', userData);
      console.log('User role property:', userData?.role);
      console.log('User role_name property:', userData?.role_name);
      console.log('User role_id property:', userData?.role_id);
      console.log('Extracted role:', extractUserRole(userData));
      console.log('=======================');
      
      // Add the extracted role to the user object if not already present
      if (userData && !userData.role_name && !userData.role) {
        userData.role = extractUserRole(userData);
      }
      
      setUser(userData);
    } catch (error) {
      console.error('Failed to load user:', error);
      localStorage.removeItem('token');
      setToken(null);
    } finally {
      setLoading(false);
    }
  };

  const login = async (email, password) => {
    try {
      const response = await authService.login({ email, password });
      const { token, user: userData } = response.data;
      
      console.log('=== LOGIN DEBUG INFO ===');
      console.log('Login response:', response.data);
      console.log('User data from login:', userData);
      console.log('User role:', userData?.role);
      console.log('=======================');
      
      localStorage.setItem('token', token);
      setToken(token);
      setUser(userData);
      toast.success('Login successful!');
      return { success: true };
    } catch (error) {
      const message = error.response?.data?.message || 'Login failed';
      toast.error(message);
      return { success: false, message };
    }
  };

  const register = async (userData) => {
    try {
      const response = await authService.register(userData);
      const { token, user: userDataResponse } = response.data;
      localStorage.setItem('token', token);
      setToken(token);
      setUser(userDataResponse);
      toast.success('Registration successful!');
      return { success: true };
    } catch (error) {
      const message = error.response?.data?.message || 'Registration failed';
      toast.error(message);
      return { success: false, message };
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    setToken(null);
    setUser(null);
    toast.info('Logged out successfully');
  };

  const updateProfile = async (data) => {
    try {
      const response = await authService.updateProfile(data);
      setUser(response.data.data);
      toast.success('Profile updated successfully');
      return { success: true };
    } catch (error) {
      const message = error.response?.data?.message || 'Update failed';
      toast.error(message);
      return { success: false, message };
    }
  };

  const updatePassword = async (data) => {
    try {
      await authService.updatePassword(data);
      toast.success('Password updated successfully');
      return { success: true };
    } catch (error) {
      const message = error.response?.data?.message || 'Password update failed';
      toast.error(message);
      return { success: false, message };
    }
  };

  // Helper function to safely get user role from anywhere
  const getUserRole = () => {
    if (!user) return null;
    if (typeof user === 'string') return user;
    if (user.role) {
      if (typeof user.role === 'object') {
        return user.role.role_name || user.role.name || null;
      }
      return user.role;
    }
    if (user.role_name) return user.role_name;
    return null;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        register,
        logout,
        updateProfile,
        updatePassword,
        isAuthenticated: !!token,
        getUserRole, // Expose helper function
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};