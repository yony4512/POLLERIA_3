import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User } from '../types/User';

// Define el tipo AuthContextType aquí mismo para mayor claridad
export interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => void;
  loading: boolean;
  authError: string | null; // Nuevo estado para el error de autenticación
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);

  // Verificar si estamos en Electron
  const isElectron = window.electronAPI?.isElectron?.() || false;

  useEffect(() => {
    // 1. Revisar si hay un error de autenticación en la URL
    const urlParams = new URLSearchParams(window.location.search);
    const errorParam = urlParams.get('error');
    if (errorParam) {
      setAuthError(decodeURIComponent(errorParam));
      // Limpiar la URL para que el error no persista en recargas
      window.history.replaceState({}, document.title, window.location.pathname);
    }

    // 2. Configurar el listener de autenticación de Electron si estamos en Electron
    if (isElectron && window.electronAPI) {
      window.electronAPI.onAuthSuccess((token: string) => {
        console.log('Token recibido de Electron:', token);
        // Guardar el token en localStorage
        localStorage.setItem('authToken', token);
        // Verificar el usuario con el token
        checkUserWithToken(token);
      });
    }

    // 3. Verificar la sesión del usuario
    const checkUserSession = async () => {
      try {
        // Si estamos en Electron y tenemos un token, usarlo
        if (isElectron) {
          const token = localStorage.getItem('authToken');
          if (token) {
            await checkUserWithToken(token);
            return;
          }
        }

        // Si no estamos en Electron o no hay token, usar sesión por cookies
        const response = await fetch('http://localhost:3001/api/auth/me', {
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json'
          }
        });

        if (response.ok) {
          const data = await response.json();
          if (data.ok && data.user) {
            setUser(data.user);
          }
        } else if (response.status === 401) {
          localStorage.removeItem('authToken');
    setUser(null);
          setAuthError('Sesión expirada. Por favor, inicia sesión nuevamente.');
        }
      } catch (error) {
        console.error('No se pudo verificar la sesión:', error);
      } finally {
        setLoading(false);
      }
    };

    checkUserSession();
  }, [isElectron]);

  // Función para verificar el usuario con token JWT
  const checkUserWithToken = async (token: string) => {
    try {
      const response = await fetch('http://localhost:3001/api/auth/me', {
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        if (data.ok && data.user) {
          setUser(data.user);
        }
      } else if (response.status === 401) {
        // Si el token no es válido o expiró, limpiarlo y forzar login
        localStorage.removeItem('authToken');
        setUser(null);
        setAuthError('Sesión expirada. Por favor, inicia sesión nuevamente.');
      } else {
        // Otros errores
        setAuthError('Error de autenticación.');
      }
    } catch (error) {
      console.error('Error verificando token:', error);
      localStorage.removeItem('authToken');
      setUser(null);
      setAuthError('Error de conexión. Por favor, intenta nuevamente.');
    } finally {
      setLoading(false);
    }
  };

  // Nuevo login local
  const login = async (email: string, password: string) => {
    setAuthError(null);
    try {
      const response = await fetch('http://localhost:3001/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      if (!response.ok) {
        if (response.status === 401) {
          // Si las credenciales son incorrectas, limpiar token y usuario
          localStorage.removeItem('authToken');
          setUser(null);
        }
        const data = await response.json();
        setAuthError(data.message || 'Credenciales incorrectas');
        return false;
      }
      const data = await response.json();
      setUser(data.user);
      localStorage.setItem('authToken', data.token);
      return true;
    } catch (err) {
      setAuthError('Error de conexión con el servidor');
      return false;
    }
  };

  const logout = async () => {
    try {
      // Limpiar el token si estamos en Electron
      if (isElectron) {
        localStorage.removeItem('authToken');
    if (window.electronAPI) {
          window.electronAPI.removeAuthListener();
        }
      } else {
        await fetch('http://localhost:3001/api/auth/logout', {
          credentials: 'include',
        });
      }
    } catch (error) {
      console.error('Error al cerrar sesión en el backend:', error);
    }
    setUser(null);
  };

  const value: AuthContextType = {
    user,
    login,
    logout,
    loading,
    authError,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};