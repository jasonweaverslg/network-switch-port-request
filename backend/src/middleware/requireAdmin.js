// Placeholder: admin endpoints are open to everyone for now.
// When real auth exists, check the user's role here and call next(), or respond 401/403.
export function requireAdmin(req, res, next) {
  next();
}
