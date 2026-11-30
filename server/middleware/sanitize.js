// Removes keys starting with "$" or containing "." from request bodies (blocks NoSQL operator injection).
// Query-string values are always read through String() in the controllers, so they can't carry operators.
function clean(value) {
  if (Array.isArray(value)) return value.map(clean);
  if (value && typeof value === 'object') {
    for (const key of Object.keys(value)) {
      if (key.startsWith('$') || key.includes('.')) delete value[key];
      else value[key] = clean(value[key]);
    }
  }
  return value;
}

export default function sanitize(req, _res, next) {
  if (req.body) clean(req.body);
  next();
}
