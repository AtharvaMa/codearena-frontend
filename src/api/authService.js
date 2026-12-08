import api from './api';

export const authService = {
  async register(name, username, email, password) {
    const response = await api.post('/auth/register', {
      name,
      username,
      email,
      password,
    });
    return response.data;
  },

  async verifyEmail(token) {
    const response = await api.get('/auth/verify-email', {
      params: { token },
    });
    return response.data;
  },

  async resendVerification(email) {
    const response = await api.post('/auth/resend-verification', { email });
    return response.data;
  },

  async login(username, password) {
    const response = await api.post('/auth/login', {
      username,
      password,
    });
    // Backend returns a JWT token string directly
    const token = response.data;
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify({ username }));
    return { token, username };
  },

  logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  },

  getToken() {
    return localStorage.getItem('token');
  },

  getUser() {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user) : null;
  },

  isAuthenticated() {
    return !!localStorage.getItem('token');
  },
};
