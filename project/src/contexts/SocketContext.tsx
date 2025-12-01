import React, { createContext, useContext, useEffect, useState } from 'react';
import io, { Socket } from 'socket.io-client';



// Definir la interfaz para el valor del contexto
interface SocketContextType {
  socket: Socket | null;
  isConnected: boolean;
}

// Crear el contexto con un valor inicial
const SocketContext = createContext<SocketContextType>({ 
  socket: null, 
  isConnected: false 
});

// Hook personalizado para usar el contexto del socket
export const useSocket = () => {
  return useContext(SocketContext);
};

// Proveedor del contexto del socket
export const SocketProvider = ({ children }: { children: React.ReactNode }) => {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    // Crear la instancia del socket. El navegador se encargará de enviar la cookie de sesión
    // gracias a `withCredentials: true`.
    const newSocket = io('http://localhost:3001', {
      withCredentials: true, // Crucial para la autenticación basada en cookies
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
    });

    setSocket(newSocket);

    newSocket.on('connect', () => {
      console.log('[Socket.IO] Conectado al servidor con éxito.');
      setIsConnected(true);
    });

    newSocket.on('disconnect', (reason) => {
      console.log(`[Socket.IO] Desconectado del servidor: ${reason}`);
      setIsConnected(false);
    });

    newSocket.on('connect_error', (error) => {
      console.error('[Socket.IO] Error de conexión:', error.message);
    });

    // Limpieza al desmontar el componente
    return () => {
      newSocket.disconnect();
    };
  }, []); // Se ejecuta solo una vez al montar el componente

  const value = { socket, isConnected };

  return <SocketContext.Provider value={value}>{children}</SocketContext.Provider>;
};
