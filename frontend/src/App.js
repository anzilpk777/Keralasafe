import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { LanguageProvider } from './context/LanguageContext';

// Layout Shell
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ProtectedRoute from './components/ProtectedRoute';

// Public Pages
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Alerts from './pages/Alerts';
import ReliefCamps from './pages/ReliefCamps';
import SafetyTips from './pages/SafetyTips';
import NotFound from './pages/NotFound';

// Protected Pages
import MapViewPage from './pages/MapViewPage';
import CitizenDashboard from './pages/CitizenDashboard';
import SOSRequestPage from './pages/SOSRequestPage';
import MyRequests from './pages/MyRequests';
import AdminDashboard from './pages/AdminDashboard';
import AllSOSRequests from './pages/AllSOSRequests';
import Volunteers from './pages/Volunteers';
import CreateAlert from './pages/CreateAlert';
import AddReliefCamp from './pages/AddReliefCamp';

function App() {
  return (
    <Router>
      <LanguageProvider>
        <AuthProvider>
          <div className="app-container">
            <Navbar />
            
            <main className="main-content">
              <Routes>
                {/* Public Routes */}
                <Route path="/" element={<Home />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/alerts" element={<Alerts />} />
                <Route path="/camps" element={<ReliefCamps />} />
                <Route path="/safety-tips" element={<SafetyTips />} />
  
                {/* Private Routes - All Authenticated Roles */}
                <Route
                  path="/map-view"
                  element={
                    <ProtectedRoute>
                      <MapViewPage />
                    </ProtectedRoute>
                  }
                />
  
                {/* Private Routes - Citizen Only */}
                <Route
                  path="/citizen-dashboard"
                  element={
                    <ProtectedRoute allowedRoles={['Citizen']}>
                      <CitizenDashboard />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/sos-request"
                  element={
                    <ProtectedRoute allowedRoles={['Citizen']}>
                      <SOSRequestPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/my-requests"
                  element={
                    <ProtectedRoute allowedRoles={['Citizen']}>
                      <MyRequests />
                    </ProtectedRoute>
                  }
                />
  
                {/* Private Routes - Admin or Rescue Team */}
                <Route
                  path="/admin-dashboard"
                  element={
                    <ProtectedRoute allowedRoles={['Admin', 'Rescue Team']}>
                      <AdminDashboard />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/all-sos"
                  element={
                    <ProtectedRoute allowedRoles={['Admin', 'Rescue Team']}>
                      <AllSOSRequests />
                    </ProtectedRoute>
                  }
                />
  
                {/* Private Routes - Volunteers (update own availability) AND Admin/Rescue Team (view all volunteers) */}
                <Route
                  path="/volunteers"
                  element={
                    <ProtectedRoute allowedRoles={['Admin', 'Rescue Team', 'Volunteer']}>
                      <Volunteers />
                    </ProtectedRoute>
                  }
                />
  
                {/* Private Routes - Admin Only */}
                <Route
                  path="/create-alert"
                  element={
                    <ProtectedRoute allowedRoles={['Admin']}>
                      <CreateAlert />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/add-camp"
                  element={
                    <ProtectedRoute allowedRoles={['Admin']}>
                      <AddReliefCamp />
                    </ProtectedRoute>
                  }
                />
  
                {/* Catch-all 404 Route */}
                <Route path="*" element={<NotFound />} />
              </Routes>
            </main>
  
            <Footer />
          </div>
        </AuthProvider>
      </LanguageProvider>
    </Router>
  );
}

export default App;
