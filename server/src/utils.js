import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';
export class HttpError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}
export const asyncRoute = (handler) => (req, res, next) => Promise.resolve(handler(req, res, next)).catch(next);
export function createToken(user) {
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) throw new HttpError(500, 'JWT_SECRET must be configured with at least 32 characters.');
  return jwt.sign({ sub: user._id.toString() }, process.env.JWT_SECRET, { expiresIn: '7d', issuer: 'lumen-api' });
}
export const publicUser = (user) => ({
  id: user._id, displayName: user.displayName, handle: user.handle, email: user.email,
  avatar: user.avatar || '', bio: user.bio || '', location: user.location || '',
  emailVerified: Boolean(user.emailVerified), signedIn: true
});
export const hashToken = (value) => crypto.createHash('sha256').update(value).digest('hex');
export const randomToken = (bytes = 32) => crypto.randomBytes(bytes).toString('hex');
export function authRequired(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : '';
  if (!token) return next(new HttpError(401, 'Sign in to continue.'));
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET, { issuer: 'lumen-api' });
    req.userId = payload.sub;
    return next();
  } catch { return next(new HttpError(401, 'Your session has expired. Please sign in again.')); }
}
export function optionalAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : '';
  if (token) {
    try { req.userId = jwt.verify(token, process.env.JWT_SECRET, { issuer: 'lumen-api' }).sub; }
    catch { /* allow public content with expired tokens */ }
  }
  return next();
}
export function requireOwner(resource, userId) {
  if (!resource || resource.owner.toString() !== userId.toString()) throw new HttpError(404, 'The requested resource was not found.');
}
