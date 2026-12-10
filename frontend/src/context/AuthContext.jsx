
import { createContext, useContext, useState } from 'react';
import api from '../services/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  // Restore the display identity from this browser; protected API calls still use the JWT.
  const [organization, setOrganization] = useState(() => {
    const saved = localStorage.getItem('eventhub_organization');
    return saved ? JSON.parse(saved) : null;
  });

  const login = async (email, password) => {
    const { data } = await api.post('/organizations/login', {
      email,
      password,
    });

    localStorage.setItem('eventhub_token', data.token);
    localStorage.setItem(
      'eventhub_organization',
      JSON.stringify(data.organization)
    );

    setOrganization(data.organization);
  };

  const register = async (formData) => {
    await api.post('/organizations/register', formData);
    await login(formData.email, formData.password);
  };

  const logout = () => {
    localStorage.removeItem('eventhub_token');
    localStorage.removeItem('eventhub_organization');
    setOrganization(null);
  };

  return (
    <AuthContext.Provider value={{ organization, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
