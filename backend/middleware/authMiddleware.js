const jwt = require('jsonwebtoken');
const { pool } = require('../config/db');
const { handle, httpError } = require('../utils/http');

const protect = handle(async (req, res, next) => {
  const match = /^Bearer (\S+)$/i.exec(req.get('Authorization') || '');
  if (!match) throw httpError(401, 'Inicia sesión');
  let claims;
  try {
    claims = jwt.verify(match[1], process.env.JWT_SECRET, {
      algorithms: ['HS256'], issuer: 'san-gabriel'
    });
  } catch {
    throw httpError(401, 'Sesión inválida o vencida');
  }
  const [[user]] = await pool.execute('SELECT id,name,email,role FROM users WHERE id=?', [claims.id]);
  if (!user) throw httpError(401, 'Sesión inválida');
  req.user = user;
  next();
});

const authorize = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user.role)) return next(httpError(403, 'Acceso no autorizado'));
  next();
};

module.exports = { protect, authorize };
