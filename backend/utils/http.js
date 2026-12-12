function httpError(status, message) {
  return Object.assign(new Error(message), { status, publicMessage: message });
}

const handle = (handler) => (req, res, next) =>
  Promise.resolve(handler(req, res, next)).catch(next);

function id(value) {
  if (!['number', 'string'].includes(typeof value) || !/^[1-9]\d*$/.test(String(value)) ||
      !Number.isSafeInteger(Number(value)) || Number(value) > 2147483647) {
    throw httpError(400, 'Identificador inválido');
  }
  return Number(value);
}

function text(value, max, required = false) {
  if (value == null && !required) return null;
  if (typeof value !== 'string' || value.length > max || (required && !value.trim())) {
    throw httpError(400, 'Revisa los campos del formulario');
  }
  return value.trim() || null;
}

module.exports = { httpError, handle, id, text };
