// server.js - Servidor local de desarrollo (opcional)
// Ejecutar con: node server.js

const http = require('http');
const fs = require('fs');
const path = require('path');
const nodemailer = require('nodemailer');

require('dotenv').config();

const PORT = 3000;

const MIME_TYPES = {
  '.html': 'text/html',
  '.css': 'text/css',
  '.js': 'application/javascript',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
};

const server = http.createServer((req, res) => {
  // CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.writeHead(200);
    res.end();
    return;
  }

  // Ruta para API (mock o real según configuración)
  if (req.url === '/api/sendMail' && req.method === 'POST') {
    let body = '';
    req.on('data', chunk => {
      body += chunk.toString();
    });

    req.on('end', () => {
      try {
        const data = JSON.parse(body);
        const isEmailConfigured = Boolean(
          process.env.SMTP_HOST &&
          process.env.SMTP_PORT &&
          process.env.SMTP_USER &&
          process.env.SMTP_PASS &&
          process.env.EMAIL_FROM &&
          process.env.EMAIL_TO
        );

        if (!isEmailConfigured) {
          console.log('📧 Email mock enviado a:', data.email);
          console.log('Mensaje:', data.message);
          res.writeHead(200, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ success: true, message: 'Email mock enviado' }));
          return;
        }

        const transporter = nodemailer.createTransport({
          host: process.env.SMTP_HOST,
          port: parseInt(process.env.SMTP_PORT, 10),
          secure: process.env.SMTP_PORT === '465',
          auth: {
            user: process.env.SMTP_USER,
            pass: process.env.SMTP_PASS,
          },
        });

        const adminEmailContent = `
          <h2>Nuevo Pedido de Viandas</h2>
          <p><strong>Cliente:</strong> ${data.name}</p>
          <p><strong>Email:</strong> ${data.email}</p>
          <hr />
          <pre>${data.message}</pre>
          <hr />
          <p style="color: #666; font-size: 0.9em;">
            Este es un email automático. Responder a: ${data.email}
          </p>
        `;

        const clientEmailContent = `
          <h2>Confirmación de tu Pedido</h2>
          <p>Hola ${data.name},</p>
          <p>Hemos recibido tu pedido. Aquí está el resumen:</p>
          <hr />
          <pre>${data.message}</pre>
          <hr />
          <p>Nos pondremos en contacto pronto para confirmar la entrega.</p>
          <p>¡Gracias por tu compra!</p>
          <p><strong>Viandas</strong><br />Pedidos: ${process.env.EMAIL_TO}</p>
        `;

        Promise.all([
          transporter.sendMail({
            from: process.env.EMAIL_FROM,
            to: process.env.EMAIL_TO,
            subject: `Nuevo pedido de ${data.name}`,
            html: adminEmailContent,
          }),
          transporter.sendMail({
            from: process.env.EMAIL_FROM,
            to: data.email,
            subject: 'Confirmación de tu pedido de viandas',
            html: clientEmailContent,
          })
        ])
          .then(() => {
            res.writeHead(200, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ success: true, message: 'Email enviado' }));
          })
          .catch((error) => {
            console.error('Error enviando email:', error);
            res.writeHead(500, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ error: 'Error al enviar el email' }));
          });
      } catch (error) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Datos inválidos' }));
      }
    });
    return;
  }

  // Servir archivos estáticos
  let filePath = req.url === '/' ? '/public/index.html' : `/public${req.url}`;
  filePath = path.join(__dirname, filePath);

  // Seguridad: no permitir acceso fuera de public/
  if (!filePath.startsWith(path.join(__dirname, '/public'))) {
    res.writeHead(403, { 'Content-Type': 'text/plain' });
    res.end('Acceso denegado');
    return;
  }

  fs.readFile(filePath, (err, content) => {
    if (err) {
      if (err.code === 'ENOENT') {
        res.writeHead(404, { 'Content-Type': 'text/plain' });
        res.end('Archivo no encontrado');
      } else {
        res.writeHead(500, { 'Content-Type': 'text/plain' });
        res.end('Error del servidor');
      }
    } else {
      const ext = path.extname(filePath);
      const contentType = MIME_TYPES[ext] || 'application/octet-stream';
      res.writeHead(200, { 'Content-Type': contentType });
      res.end(content);
    }
  });
});

server.listen(PORT, () => {
  console.log(`🚀 Servidor corriendo en http://localhost:${PORT}`);
  console.log(`📱 Abre tu navegador en http://localhost:${PORT}`);
  console.log(`\n⚡ Tips:`);
  console.log(`  - El botón de email hace un mock en desarrollo`);
  console.log(`  - El botón de WhatsApp abre el chat directamente`);
  console.log(`  - Para emails reales, desplegar en Vercel con variables de entorno`);
});
