import { jwtDecode } from 'jwt-decode';

// For testing purposes - generates a mock JWT token
export const generateMockToken = (userData) => {
  // This creates a valid JWT for testing
  // In production, you'd get this from a login endpoint
  const payload = {
    id: userData.id,
    email: userData.email,
    role: userData.role,
    iat: Math.floor(Date.now() / 1000),
    exp: Math.floor(Date.now() / 1000) + 7 * 24 * 60 * 60,
  };
  
  // Return a mock token for development
  return btoa(JSON.stringify(payload));
};

export const authService = {
  // Mock login for testing
  login: (email, password) => {
    // In production, this would call: api.post('/auth/login', { email, password })
    
    // For now, create a mock token
    const mockUsers = {
      'admin@example.com': { id: '507f1f77bcf86cd799439011', email: 'admin@example.com', role: 'Admin' },
      'user@example.com': { id: '507f1f77bcf86cd799439012', email: 'user@example.com', role: 'User' },
    };

    const user = mockUsers[email];
    if (user && password === 'password123') {
      const token = generateMockToken(user);
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(user));
      return Promise.resolve(user);
    }
    return Promise.reject(new Error('Invalid credentials'));
  },

  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  },

  getUser: () => {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user) : null;
  },

  getToken: () => localStorage.getItem('token'),

  isAuthenticated: () => {
    return !!localStorage.getItem('token');
  },

  getUserRole: () => {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user).role : null;
  },
};