# Configurar envío de correos con Gmail

Estos pasos dejan el envío listo para Gmail usando contraseña de aplicación.

## 1) Crear contraseña de aplicación en Gmail
1. Entrá a tu cuenta de Google.
2. Activá la verificación en 2 pasos.
3. Creá una **Contraseña de aplicación** (tipo “Correo”).
4. Guardá la contraseña generada.

## 2) Variables de entorno
Creá un archivo `.env` en la raíz del proyecto con este contenido:

```
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=tu-email@gmail.com
SMTP_PASS=tu-contraseña-de-aplicación
EMAIL_FROM=tu-email@gmail.com
EMAIL_TO=pedidos@tu-dominio.com
```

> `EMAIL_TO` es donde llegan los pedidos (puede ser el mismo Gmail).

## 3) Local (node server.js)
1. Instalá dependencias:
   - `npm install`
2. Levantá el servidor:
   - `npm run start`
3. En la app, el botón **Enviar por Email** enviará emails reales si el `.env` está configurado.

## 4) Vercel (producción)
En Vercel, agregá las mismas variables de entorno:
- `SMTP_HOST`
- `SMTP_PORT`
- `SMTP_USER`
- `SMTP_PASS`
- `EMAIL_FROM`
- `EMAIL_TO`

Luego redeploy.

## 5) Prueba rápida
1. Hacé un pedido de prueba.
2. Revisá el inbox de `EMAIL_TO` y el email del cliente.

---
Si querés, puedo dejar un `.env.example` listo para copiar y pegar.