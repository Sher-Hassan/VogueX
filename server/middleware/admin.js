// admin: use AFTER protect. Only lets users with role "admin" through.
// A signed-in customer gets 403 Forbidden.
const admin = (req, res, next) => {
  if (req.user && req.user.role === 'admin') return next();
  res.status(403);
  throw new Error('Admin access only');
};

export default admin;
