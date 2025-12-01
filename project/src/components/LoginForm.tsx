import React, { useState } from 'react';
import { Logo } from './Logo';
import { useAuth } from '../contexts/AuthContext';
import { AlertCircle } from 'lucide-react';

export const LoginForm: React.FC = () => {
  const { authError, login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const response = await fetch('http://localhost:3001/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      if (!response.ok) {
        const data = await response.json();
        setError(data.message || 'Credenciales incorrectas');
        setLoading(false);
        return;
      }
      // El AuthContext debe manejar el guardado del usuario/token
      login(email, password);
    } catch (err) {
      setError('Error de conexión con el servidor');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 to-orange-100 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-8 text-center">
        <div className="mb-8">
          <Logo size="lg" />
          <h2 className="mt-6 text-xl text-gray-600">Bienvenido a ChickenSystem</h2>
          <p className="text-gray-500 mt-2">Inicia sesión para continuar</p>
        </div>

        {(authError || error) && (
          <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 rounded-lg mb-6 text-left">
            <div className="flex">
              <AlertCircle className="h-5 w-5 mr-3" />
              <div>
                <p className="font-bold">Acceso Denegado</p>
                <p className="text-sm">{authError || error}</p>
              </div>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 text-left">
          <div>
            <label className="block text-gray-700 text-sm font-bold mb-2">Correo electrónico</label>
            <input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              required
              className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring focus:border-amber-400"
              placeholder="correo@ejemplo.com"
            />
          </div>
          <div>
            <label className="block text-gray-700 text-sm font-bold mb-2">Contraseña</label>
            <input
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              required
              className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring focus:border-amber-400"
              placeholder="********"
            />
          </div>
        <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center py-3 px-4 border border-gray-300 rounded-xl text-sm font-medium text-gray-700 hover:bg-gray-50 transition-all duration-200 bg-amber-100"
          >
            {loading ? 'Iniciando sesión...' : 'Iniciar sesión'}
        </button>
        </form>
      </div>
    </div>
  );
};