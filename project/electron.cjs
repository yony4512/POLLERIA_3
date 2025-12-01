const { app, BrowserWindow, protocol, shell } = require('electron');
const path = require('path');
// const isDev = require('electron-is-dev');
const isDev = false; // FORZADO: Siempre producción

// Mantener una referencia global del objeto de ventana
let mainWindow;

// Registrar el protocolo personalizado para autenticación
protocol.registerSchemesAsPrivileged([
  {
    scheme: 'myapp',
    privileges: {
      secure: true,
      standard: true,
      supportFetchAPI: true,
      corsEnabled: true
    }
  }
]);

function createWindow() {
  // Crear la ventana del navegador
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 800,
    minHeight: 600,
    webPreferences: {
      nodeIntegration: false, // IMPORTANTE: Deshabilitar para seguridad
      contextIsolation: true, // IMPORTANTE: Habilitar para seguridad
      enableRemoteModule: false, // IMPORTANTE: Deshabilitar para seguridad
      preload: path.join(__dirname, 'preload.js'), // Ruta al script de preload
      webSecurity: true,
      allowRunningInsecureContent: false
    },
    icon: path.join(__dirname, 'assets/icon.png'), // Opcional: icono de la app
    show: false, // No mostrar hasta que esté listo
    titleBarStyle: 'default'
  });

  // Cargar la aplicación
  if (isDev) {
    mainWindow.loadURL('http://localhost:5173');
    mainWindow.webContents.openDevTools();
  } else {
    mainWindow.loadFile(path.join(__dirname, 'dist/index.html'));
  }

  // Mostrar la ventana cuando esté lista
  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
  });

  // Manejar cuando la ventana se cierra
  mainWindow.on('closed', () => {
    mainWindow = null;
  });

  // Siempre abrir URLs externas en el navegador por defecto
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    require('electron').shell.openExternal(url);
    return { action: 'deny' };
  });

  // Interceptar navegación a URLs externas
  mainWindow.webContents.on('will-navigate', (event, url) => {
    if (!url.startsWith('file://') && !url.startsWith('D:/laragon/www/POLLERIA_2.0/project/dist')) {
      event.preventDefault();
      require('electron').shell.openExternal(url);
    }
  });
}

// Este método se llamará cuando Electron haya terminado de inicializar
app.whenReady().then(() => {
  // Registrar el protocolo personalizado
  protocol.registerFileProtocol('myapp', (request, callback) => {
    const url = request.url;
    console.log('Protocolo personalizado recibido:', url);
    
    // Extraer el token de la URL
    const tokenMatch = url.match(/token=([^&]+)/);
    if (tokenMatch) {
      const token = tokenMatch[1];
      console.log('Token recibido:', token);
      
      // Enviar el token al renderer process de forma segura
      if (mainWindow && !mainWindow.isDestroyed()) {
        mainWindow.webContents.send('auth-success', { token });
      }
    }
    
    // Responder con una página HTML simple
    callback({
      statusCode: 200,
      headers: { 'Content-Type': 'text/html' },
      data: Buffer.from(`
        <!DOCTYPE html>
        <html>
        <head>
          <title>Autenticación Exitosa</title>
          <style>
            body { 
              font-family: Arial, sans-serif; 
              text-align: center; 
              padding: 50px; 
              background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
              color: white;
            }
            .container { 
              background: rgba(255,255,255,0.1); 
              padding: 30px; 
              border-radius: 10px; 
              backdrop-filter: blur(10px);
            }
            h1 { margin-bottom: 20px; }
            p { margin-bottom: 10px; }
          </style>
        </head>
        <body>
          <div class="container">
            <h1>✅ Autenticación Exitosa</h1>
            <p>Tu sesión ha sido iniciada correctamente.</p>
            <p>Esta ventana se cerrará automáticamente.</p>
            <p><small>ChickenSystem - Panel de Administración</small></p>
          </div>
          <script>
            setTimeout(() => {
              window.close();
            }, 2000);
          </script>
        </body>
        </html>
      `)
    });
  });

  createWindow();

  // En macOS, es común recrear una ventana cuando se hace clic en el icono del dock
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
  }
});
});

// Salir cuando todas las ventanas estén cerradas
app.on('window-all-closed', () => {
  // En macOS, es común que las aplicaciones permanezcan activas hasta que el usuario las cierre explícitamente
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

// Manejar errores no capturados
process.on('uncaughtException', (error) => {
  console.error('Error no capturado:', error);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('Promesa rechazada no manejada:', reason);
}); 