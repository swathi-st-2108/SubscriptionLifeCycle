import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { authService } from './services/auth';
import Navbar from './components/Navbar';
import Login from './components/Login';
import Dashboard from './pages/Dashboard';
import AdminPanel from './components/AdminPanel';
import './App.css';

const ProtectedRoute = ({ element, requiredRole = null }) => {
  const isAuthenticated = authService.isAuthenticated();
  const userRole = authService.getUserRole();

  if (!isAuthenticated) {
    return <Navigate to="/login" />;
  }

  if (requiredRole && userRole !== requiredRole) {
    return <Navigate to="/dashboard" />;
  }

  return element;
};

function App() {
  const [isNavOpen, setIsNavOpen] = useState(false);
  const isAuthenticated = authService.isAuthenticated();

  return (
    <BrowserRouter>
      {isAuthenticated && (
        <Navbar isOpen={isNavOpen} setIsOpen={setIsNavOpen} />
      )}
      <main className={isAuthenticated ? 'main-with-navbar' : 'main'}>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route 
            path="/dashboard" 
            element={<ProtectedRoute element={<Dashboard />} />} 
          />
          <Route 
            path="/admin" 
            element={<ProtectedRoute element={<AdminPanel />} requiredRole="Admin" />} 
          />
          <Route path="/" element={<Navigate to="/dashboard" />} />
        </Routes>
      </main>
    </BrowserRouter>
  );
}

export default App;