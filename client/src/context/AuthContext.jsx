import { createContext, useCallback, useEffect, useState } from 'react';
import {
  fetchCurrentUser,
  loginUser,
  registerUser,
  updateUserProfile,
} from '../services/authService';

export const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const logout = useCallback(() => {
    localStorage.removeItem('aera_token');
    setUser(null);
  }, []);

  const loadUser = useCallback(async () => {
    const token = localStorage.getItem('aera_token');
    if (!token) {
      setLoading(false);
      return;
    }

    try {
      const data = await fetchCurrentUser();
      setUser(data.user);
    } catch {
      localStorage.removeItem('aera_token');
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUser();

    const handleUnauthorized = () => {
      setUser(null);
    };
    window.addEventListener('aera:unauthorized', handleUnauthorized);
    return () => window.removeEventListener('aera:unauthorized', handleUnauthorized);
  }, [loadUser]);

  const register = async (formData) => {
    const data = await registerUser(formData);
    localStorage.setItem('aera_token', data.token);
    setUser(data.user);
    return data;
  };

  const login = async (credentials) => {
    const data = await loginUser(credentials);
    localStorage.setItem('aera_token', data.token);
    setUser(data.user);
    return data;
  };

  const updateProfile = async (profileData) => {
    const data = await updateUserProfile(profileData);
    setUser(data.user);
    return data;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: Boolean(user),
        isAdmin: user?.role === 'admin',
        register,
        login,
        logout,
        updateProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
