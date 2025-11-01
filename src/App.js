import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';

import useAuthStore from './store/authStore';
import Login from './components/Login';
import Dashboard from './components/Dashboard';
import ErrorBoundary from './components/ErrorBoundary';
import ComponentValidator from './components/ComponentValidator';

// Debug: Check component imports
console.log('App.js - Component imports:');
console.log('Login:', Login);
console.log('Dashboard:', Dashboard);
console.log('ErrorBoundary:', ErrorBoundary);
console.log('useAuthStore:', useAuthStore);

const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuthStore();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  return user ? children : <Navigate to="/login" />;
};

const AppRoutes = () => {
  const { user } = useAuthStore();

  return (
    <Routes>
      <Route
        path="/login"
        element={user ? <Navigate to="/dashboard" /> : <Login />}
      />
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        }
      />
      <Route path="/" element={<Navigate to="/dashboard" />} />
    </Routes>
  );
}

function App() {
  const { initializeAuth } = useAuthStore();

  useEffect(() => {
    try {
      initializeAuth();
    } catch (error) {
      console.error('Error initializing auth:', error);
    }
  }, [initializeAuth]);

  return (
    <ErrorBoundary>
      <Router>
        <div className="App">
          <ComponentValidator name="Login" component={Login} />
          <ComponentValidator name="Dashboard" component={Dashboard} />
          <ComponentValidator name="ErrorBoundary" component={ErrorBoundary} />
          <AppRoutes />
        </div>
      </Router>
    </ErrorBoundary>
  );
}

export default App;