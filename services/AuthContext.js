// frontend/services/AuthContext.js
import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import api from './api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user,    setUser]    = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const t = await AsyncStorage.getItem('token');
        const u = await AsyncStorage.getItem('user');
        if (t && u) {
          api.defaults.headers.common['Authorization'] = `Bearer ${t}`;
          setUser(JSON.parse(u));
        }
      } finally { setLoading(false); }
    })();
  }, []);

  const _save = async (userData, token) => {
    await AsyncStorage.setItem('token', token);
    await AsyncStorage.setItem('user', JSON.stringify(userData));
    api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    setUser(userData);
  };

  const login    = async (username, password) => {
    const res = await api.post('/api/auth/login', { username, password });
    await _save(res.data, res.token);
    return res.data;
  };

  const register = async (payload) => {
    const res = await api.post('/api/auth/register', payload);
    await _save(res.data, res.token);
    return res.data;
  };

  const logout = async () => {
    await AsyncStorage.multiRemove(['token','user']);
    delete api.defaults.headers.common['Authorization'];
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, isAdmin: user?.role==='admin', login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth outside AuthProvider');
  return ctx;
};
