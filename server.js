const { SerialPort } = require('serialport');
const { DelimiterParser } = require('@serialport/parser-delimiter');
const WebSocket = require('ws');
// Configuración del puerto serie
// Ajusta el valor de `path` al puerto COM real donde está conectado tu dispositivo.
// Puedes comprobarlo en el Administrador de dispositivos de Windows (ej. COM3, COM4, etc.).
// Si no estás seguro, dejar este campo en blanco provocará un error similar al que viste:
//   Error: Opening COM3: File not found
const puerto = new SerialPort({
  path: 'COM3', // Cambia al puerto correcto
  baudRate: 115200
});
const parser = puerto.pipe(new DelimiterParser({ delimiter: '\n' }));
// Servidor WebSocket
const wss = new WebSocket.Server({ port: 8080 });
console.log('Servidor WebSocket corriendo en ws://localhost:8080');
// Manejo de conexiones de clientes WebSocket
wss.on('connection', (ws) => {
  console.log('Cliente WebSocket conectado');
  ws.send(JSON.stringify({ mensaje: 'Conectado al servidor WebSocket' }));
});
puerto.on('open', () => {
  console.log('Conexión con el puerto serie abierta');
});

// Manejo de errores en el puerto serie para que el programa no se cierre sin
// explicación y podamos ver la causa real.
puerto.on('error', (err) => {
  console.error('Error en el puerto serie:', err.message);
});
parser.on('data', (data) => {
  try {
    const mensaje = Buffer.from(data).toString('utf-8').trim();
    const objeto = JSON.parse(mensaje);
    objeto.timestamp = Date.now();
    console.log("Datos recibidos:", objeto);
    // Enviar datos a todos los clientes WebSocket conectados
    wss.clients.forEach(client => {
      if (client.readyState === WebSocket.OPEN) {
        client.send(JSON.stringify(objeto));
      }
    });
  } catch (error) {
    console.error("Error procesando datos:", error);
  }
});