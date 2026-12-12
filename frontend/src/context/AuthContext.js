import React, { createContext, useContext, useEffect, useState } from 'react';
import { authAPI } from '../services/api';

const AuthContext = createContext();
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user,setUser] = useState(null);
  const [loading,setLoading] = useState(true);

  useEffect(() => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    if (!sessionStorage.getItem('token')) {
      setLoading(false);
      return;
    }
    authAPI.me().then(({data}) => setUser(data.data)).catch(() => {
      sessionStorage.removeItem('token');
    }).finally(() => setLoading(false));
  }, []);

  async function authenticate(request, inputs) {
    try {
      const response = await request(inputs);
      const { token, ...identity } = response.data.data;
      sessionStorage.setItem('token',token);
      setUser(identity);
      return { success: true };
    } catch (error) {
      return { success: false, message: error.response?.data?.message || 'No se pudo conectar al servicio' };
    }
  }

  function logout() {
    sessionStorage.removeItem('token');
    setUser(null);
  }

  const value = { user, loading, isAuthenticated: Boolean(user), logout,
    login: (email,password) => authenticate(authAPI.login,{email,password}),
    register: (inputs) => authenticate(authAPI.register,inputs)
  };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
