// api/sendMail.js
// Vercel Serverless Function para enviar emails con Nodemailer
// 
// Requisitos:
// 1. Instalar nodemailer: npm install nodemailer
// 2. Variables de entorno (.env.local):
//    - SMTP_HOST=smtp.gmail.com (o tu proveedor)
//    - SMTP_PORT=587
//    - SMTP_USER=tu-email@gmail.com
//    - SMTP_PASS=tu-contraseña-app
//    - EMAIL_FROM=tu-email@gmail.com
//    - EMAIL_TO=pedidos@viandas.com (donde llegan los pedidos)

import nodemailer from 'nodemailer';

export default async function handler(req, res) {
  // Solo permitir POST
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Método no permitido' });
  }

  const { email, name, message } = req.body;

  // Validar datos
  if (!email || !name || !message) {
    return res.status(400).json({ error: 'Datos incompletos' });
  }

  try {
    // Crear transporte SMTP
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: parseInt(process.env.SMTP_PORT || '587'),
      secure: process.env.SMTP_PORT === '465', // true para 465, false para otros
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });

    // Email al administrador (pedidos)
    const adminEmailContent = `
      <h2>Nuevo Pedido de Viandas</h2>
      <p><strong>Cliente:</strong> ${name}</p>
      <p><strong>Email:</strong> ${email}</p>
      <hr />
      <pre>${message}</pre>
      <hr />
      <p style="color: #666; font-size: 0.9em;">
        Este es un email automático. Responder a: ${email}
      </p>
    `;

    // Email al cliente (confirmación)
    const clientEmailContent = `
      <h2>Confirmación de tu Pedido</h2>
      <p>Hola ${name},</p>
      <p>Hemos recibido tu pedido. Aquí está el resumen:</p>
      <hr />
      <pre>${message}</pre>
      <hr />
      <p>
        Nos pondremos en contacto pronto para confirmar la entrega.
      </p>
      <p>¡Gracias por tu compra!</p>
      <p>
        <strong>Viandas</strong><br />
        Pedidos: ${process.env.EMAIL_TO}
      </p>
    `;

    // Enviar email al administrador
    await transporter.sendMail({
      from: process.env.EMAIL_FROM,
      to: process.env.EMAIL_TO,
      subject: `Nuevo pedido de ${name}`,
      html: adminEmailContent,
    });

    // Enviar confirmación al cliente
    await transporter.sendMail({
      from: process.env.EMAIL_FROM,
      to: email,
      subject: 'Confirmación de tu pedido de viandas',
      html: clientEmailContent,
    });

    return res.status(200).json({
      success: true,
      message: 'Email enviado correctamente',
    });
  } catch (error) {
    console.error('Error enviando email:', error);
    return res.status(500).json({
      error: 'Error al enviar el email',
      details: error.message,
    });
  }
}
