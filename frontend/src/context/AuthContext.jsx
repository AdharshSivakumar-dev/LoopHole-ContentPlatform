import React, { createContext, useState, useEffect } from 'react';
import api from '../api/axios';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token') || null);
  const [role, setRole] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchUser = async () => {
      if (token) {
        try {
          const res = await api.get('/auth/me');
          setUser(res.data);
          setRole(res.data.role);
        } catch (err) {
          console.error('Failed to rehydrate user', err);
          logout();
        }
      }
      setIsLoading(false);
    };
    fetchUser();
  }, [token]);

  const login = (data) => {
    localStorage.setItem('token', data.access_token);
    setToken(data.access_token);
    setUser(data.user);
    setRole(data.user.role);
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setToken(null);
    setUser(null);
    setRole(null);
    window.location.href = '/login';
  };

  const isAdmin = () => role === 'admin';
  const isCreator = () => role === 'creator';
  const isSubscriber = () => role === 'subscriber';

  return (
    <AuthContext.Provider value={{ user, token, role, login, logout, isLoading, isAdmin, isCreator, isSubscriber }}>
      {children}
    </AuthContext.Provider>
  );
};
