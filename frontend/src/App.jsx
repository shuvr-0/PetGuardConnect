import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import ProtectedRoute from './components/ProtectedRoute';
import ReportEmergency from './pages/ReportEmergency';
import GovDashboard from './pages/GovDashboard';
import VolunteerDashboard from './pages/VolunteerDashboard';
import GovVolunteers from './pages/GovVolunteers';
import VolunteerCredentials from './pages/VolunteerCredentials';
import AdminDashboard from './pages/AdminDashboard';

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          
          {/* Protected Routes */}
          <Route 
            path="/volunteer/dashboard" 
            element={
              <ProtectedRoute allowedRoles={['Volunteer', 'Admin']}>
                <VolunteerDashboard />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/volunteer/credentials" 
            element={
              <ProtectedRoute allowedRoles={['Volunteer', 'Admin']}>
                <VolunteerCredentials />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/gov/dispatch" 
            element={
              <ProtectedRoute allowedRoles={['GovBody', 'Admin']}>
                <GovDashboard />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/gov/volunteers" 
            element={
              <ProtectedRoute allowedRoles={['GovBody', 'Admin']}>
                <GovVolunteers />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/admin/dashboard" 
            element={
              <ProtectedRoute allowedRoles={['Admin']}>
                <AdminDashboard />
              </ProtectedRoute>
            } 
          />
          
          {/* Report route used in Home.jsx */}
          <Route 
            path="/report" 
            element={<ReportEmergency />} 
          />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
