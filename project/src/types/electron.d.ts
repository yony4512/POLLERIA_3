// Tipos para la API de Electron expuesta a través del preload
declare global {
  interface Window {
    electronAPI: {
      // Función para abrir URLs externas de forma segura
      openExternal: (url: string) => Promise<void>;
      
      // Función para recibir el token de autenticación
      onAuthSuccess: (callback: (token: string) => void) => void;
      
      // Función para remover el listener de autenticación
      removeAuthListener: () => void;
      
      // Función para obtener información del sistema
      getAppVersion: () => string;
      
      // Función para verificar si estamos en Electron
      isElectron: () => boolean;
    };
  }
}

export {}; 