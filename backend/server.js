require('dotenv').config();
const express = require('express');
const path = require('node:path');
const { testConnection } = require('./config/db');

if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
  throw new Error('Configura JWT_SECRET con al menos 32 caracteres');
}

const app = express();
const build = path.resolve(__dirname, '..', 'frontend', 'build');
app.disable('x-powered-by');
if (process.env.WEBSITE_SITE_NAME) app.set('trust proxy', 1);

app.use((req, res, next) => {
  res.set({
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'same-origin',
    'Content-Security-Policy': "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'"
  });
  next();
});
app.use('/api', (req, res, next) => {
  res.set('Cache-Control', 'no-store');
  if (!['GET','HEAD','OPTIONS'].includes(req.method) && !req.is('application/json')) {
    return res.status(415).json({ message: 'Usa application/json' });
  }
  next();
}, express.json({ limit: '48kb' }), (req, res, next) => {
  req.body ||= {};
  next();
});

app.get('/api/health', async (req, res) => {
  try {
    const { encrypted } = await testConnection();
    if (process.env.NODE_ENV === 'production' && !encrypted) {
      return res.status(503).json({ status: 'unavailable' });
    }
    res.json({ status: 'ok' });
  } catch {
    res.status(503).json({ status: 'unavailable' });
  }
});

app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/patients', require('./routes/patientRoutes'));
app.use('/api/appointments', require('./routes/appointmentRoutes'));
app.use('/api/doctors', require('./routes/doctorRoutes'));
app.use('/api/medical-records', require('./routes/medicalRecordRoutes'));
app.use('/api/dashboard', require('./routes/dashboardRoutes'));
app.use('/api', (req, res) => res.status(404).json({ message: 'Ruta no encontrada' }));
app.use(express.static(build, { dotfiles: 'ignore', index: false }));
app.get('*', (req, res, next) => {
  if (path.extname(req.path) || !req.accepts('html')) return next();
  res.sendFile(path.join(build, 'index.html'), (error) => { if (error) next(error); });
});
app.use((req, res) => res.status(404).json({ message: 'Ruta no encontrada' }));

app.use((error, req, res, next) => {
  if (res.headersSent) return next(error);
  if (error.code === 'ER_DUP_ENTRY') return res.status(409).json({ message: 'Registro duplicado o turno ocupado' });
  const status = error.status >= 400 && error.status <= 599 ? error.status : 500;
  if (status >= 500) console.error('Error interno de API', error.code || error.name);
  const message = error.publicMessage || ({
    400: 'Solicitud inválida', 404: 'Ruta no encontrada', 413: 'Solicitud demasiado grande'
  }[status] || 'Servicio temporalmente no disponible');
  res.status(status).json({ message });
});

const port = Number(process.env.PORT || 5000);
app.listen(port, () => console.log(`San Gabriel disponible en el puerto ${port}`));
