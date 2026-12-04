import 'dotenv/config';
import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import bcrypt from 'bcryptjs';
import crypto from 'node:crypto';
import nodemailer from 'nodemailer';
import jwt from 'jsonwebtoken';
import { Server } from 'socket.io';
import IORedis from 'ioredis';
import { User, Video, Comment, Playlist, Notification } from './models.js';
import { authRequired, optionalAuth, asyncRoute, HttpError, createToken, publicUser, hashToken, randomToken, requireOwner } from './utils.js';
import { createVideoUploadUrl, objectExists, deleteSourceObject, deletePublicPrefix } from './storage.js';
import { getVideoQueue } from './queue.js';

const app = express();
app.set('trust proxy', 1);
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
const origins = (process.env.CLIENT_ORIGIN || 'http://localhost:3000').split(',').map((v) => v.trim()).filter(Boolean);
const allowedOrigin = (origin) => !origin || origins.includes('*') || origins.includes(origin);
app.use(cors({ origin: (origin, cb) => allowedOrigin(origin) ? cb(null, true) : cb(new Error('Origin is not allowed by CORS.')), credentials: true }));
app.use(express.json({ limit: '2mb' }));
app.use('/api/auth', rateLimit({ windowMs: 900000, limit: 30, standardHeaders: true, legacyHeaders: false }));

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const allowedTypes = new Set(['video/mp4', 'video/quicktime', 'video/x-m4v', 'video/webm']);
const cleanHandle = (name, email) => (name || email.split('@')[0]).toLowerCase().replace(/[^a-z0-9_]/g, '').slice(0, 22) + '_' + crypto.randomBytes(3).toString('hex');

async function sendMail({ to, subject, text }) {
  if (!process.env.SMTP_HOST || !process.env.SMTP_USER || !process.env.SMTP_PASS) {
    if (process.env.NODE_ENV === 'production') throw new HttpError(503, 'Email delivery is not configured.');
    console.log('[Lumen email preview]', { to, subject, text });
    return false;
  }
  const transport = nodemailer.createTransport({
    host: process.env.SMTP_HOST, port: Number(process.env.SMTP_PORT || 587),
    secure: process.env.SMTP_SECURE === 'true',
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
  });
  await transport.sendMail({ from: process.env.EMAIL_FROM || process.env.SMTP_USER, to, subject, text });
  return true;
}

app.get('/api/health', (req, res) => res.json({ status: 'ok', service: 'lumen-api', database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected' }));

app.post('/api/auth/register', asyncRoute(async (req, res) => {
  const { displayName, email, password } = req.body || {};
  if (!displayName?.trim() || displayName.trim().length > 80 || !emailPattern.test(String(email || ''))) throw new HttpError(400, 'Enter your name and a valid email address.');
  if (typeof password !== 'string' || password.length < 10 || password.length > 128) throw new HttpError(400, 'Password must be between 10 and 128 characters.');
  const normalizedEmail = email.toLowerCase().trim();
  if (await User.exists({ email: normalizedEmail })) throw new HttpError(409, 'An account with this email already exists.');
  const code = String(crypto.randomInt(100000, 1000000));
  const user = await User.create({
    displayName: displayName.trim(), email: normalizedEmail, handle: cleanHandle(displayName, normalizedEmail),
    passwordHash: await bcrypt.hash(password, 12), verificationCodeHash: hashToken(code),
    verificationCodeExpires: new Date(Date.now() + 600000)
  });
  try {
    const sent = await sendMail({ to: normalizedEmail, subject: 'Verify your Lumen account', text: 'Your Lumen verification code is ' + code + '. It expires in 10 minutes.' });
    res.status(201).json({ message: 'Enter the verification code sent to your email.', email: normalizedEmail, developmentCode: sent ? undefined : code });
  } catch (error) { await User.deleteOne({ _id: user._id }); throw error; }
}));

app.post('/api/auth/verify-email', asyncRoute(async (req, res) => {
  const user = await User.findOne({ email: String(req.body?.email || '').toLowerCase().trim() }).select('+verificationCodeHash +verificationCodeExpires');
  const code = String(req.body?.code || '');
  if (!user || !user.verificationCodeHash || !user.verificationCodeExpires || user.verificationCodeExpires < new Date() || hashToken(code) !== user.verificationCodeHash) throw new HttpError(400, 'That verification code is invalid or expired.');
  user.emailVerified = true; user.verificationCodeHash = undefined; user.verificationCodeExpires = undefined;
  await user.save();
  res.json({ token: createToken(user), user: publicUser(user) });
}));

app.post('/api/auth/resend-verification', asyncRoute(async (req, res) => {
  const email = String(req.body?.email || '').toLowerCase().trim();
  const user = await User.findOne({ email });
  if (!user || user.emailVerified) return res.json({ message: 'If an unverified account exists, a new code has been sent.' });
  const code = String(crypto.randomInt(100000, 1000000));
  user.verificationCodeHash = hashToken(code); user.verificationCodeExpires = new Date(Date.now() + 600000);
  await user.save();
  const sent = await sendMail({ to: email, subject: 'Your new Lumen verification code', text: 'Your Lumen verification code is ' + code + '. It expires in 10 minutes.' });
  res.json({ message: 'If an unverified account exists, a new code has been sent.', developmentCode: sent ? undefined : code });
}));

app.post('/api/auth/login', asyncRoute(async (req, res) => {
  const email = String(req.body?.email || '').toLowerCase().trim();
  const user = await User.findOne({ email }).select('+passwordHash');
  if (!user || typeof req.body?.password !== 'string' || !(await bcrypt.compare(req.body.password, user.passwordHash))) throw new HttpError(401, 'Email or password is incorrect.');
  if (!user.emailVerified) throw new HttpError(403, 'Verify your email address before signing in.');
  res.json({ token: createToken(user), user: publicUser(user) });
}));
app.get('/api/auth/me', authRequired, asyncRoute(async (req, res) => {
  const user = await User.findById(req.userId);
  if (!user) throw new HttpError(401, 'Account no longer exists.');
  res.json({ user: publicUser(user) });
}));

app.post('/api/auth/forgot-password', asyncRoute(async (req, res) => {
  const email = String(req.body?.email || '').toLowerCase().trim();
  const user = await User.findOne({ email });
  if (user) {
    const token = randomToken(32);
    user.resetTokenHash = hashToken(token); user.resetTokenExpires = new Date(Date.now() + 1800000); await user.save();
    const base = (process.env.CLIENT_ORIGIN || 'http://localhost:3000').split(',')[0].replace(/\/$/, '');
    const resetUrl = base + '/#/reset-password/' + token;
    const sent = await sendMail({ to: email, subject: 'Reset your Lumen password', text: 'Reset your password: ' + resetUrl + '. Link expires in 30 minutes.' });
    if (!sent && process.env.NODE_ENV !== 'production') {
      return res.json({
        message: 'Development mode: email is not configured. Use this temporary reset link.',
        developmentResetUrl: resetUrl
      });
    }
  }
  res.json({ message: 'If an account exists for that email, password reset instructions have been sent.' });
}));
app.post('/api/auth/reset-password', asyncRoute(async (req, res) => {
  const token = String(req.body?.token || '');
  const password = req.body?.password;
  if (typeof password !== 'string' || password.length < 10 || password.length > 128) throw new HttpError(400, 'Password must be between 10 and 128 characters.');
  const user = await User.findOne({ resetTokenHash: hashToken(token), resetTokenExpires: { $gt: new Date() } }).select('+resetTokenHash +resetTokenExpires +passwordHash');
  if (!user) throw new HttpError(400, 'This password reset link is invalid or expired.');
  user.passwordHash = await bcrypt.hash(password, 12); user.resetTokenHash = undefined; user.resetTokenExpires = undefined;
  await user.save(); res.json({ message: 'Password updated. You can now sign in.' });
}));

app.patch('/api/users/me', authRequired, asyncRoute(async (req, res) => {
  const patch = {};
  for (const key of ['displayName', 'bio', 'location', 'avatar']) if (req.body?.[key] !== undefined) patch[key] = req.body[key];
  const user = await User.findByIdAndUpdate(req.userId, { $set: patch }, { new: true, runValidators: true });
  res.json({ user: publicUser(user) });
}));

app.post('/api/uploads', authRequired, asyncRoute(async (req, res) => {
  const { title, description = '', visibility = 'Public', contentType, fileName, fileSize, category = 'filmmaking' } = req.body || {};
  if (!title?.trim()) throw new HttpError(400, 'A video title is required.');
  if (!allowedTypes.has(contentType)) throw new HttpError(415, 'Supported video formats are MP4, MOV and WebM.');
  if (!Number.isFinite(Number(fileSize)) || Number(fileSize) <= 0 || Number(fileSize) > 5 * 1024 * 1024 * 1024) throw new HttpError(413, 'Video must be 5 GB or smaller.');
  if (!['Public', 'Unlisted', 'Private', 'Draft'].includes(visibility)) throw new HttpError(400, 'Invalid visibility setting.');
  const ext = String(fileName || 'video.mp4').split('.').pop().toLowerCase().replace(/[^a-z0-9]/g, '') || 'mp4';
  const id = new mongoose.Types.ObjectId();
  const key = req.userId + '/' + id.toString() + '/source.' + ext;
  const uploadUrl = await createVideoUploadUrl(key, contentType);
  const video = await Video.create({ _id: id, owner: req.userId, title: title.trim(), description, category, visibility, status: 'uploading', originalKey: key });
  res.status(201).json({ videoId: video._id, uploadUrl, expiresIn: 900 });
}));
app.post('/api/uploads/:videoId/complete', authRequired, asyncRoute(async (req, res) => {
  const video = await Video.findById(req.params.videoId); requireOwner(video, req.userId);
  if (video.status !== 'uploading') throw new HttpError(409, 'This upload has already been submitted.');
  if (!(await objectExists(video.originalKey))) throw new HttpError(400, 'The uploaded file could not be found in storage.');
  video.status = 'processing'; video.processingProgress = 1; await video.save();
  const job = await getVideoQueue().add('transcode', { videoId: video._id.toString() }, { attempts: 3, backoff: { type: 'exponential', delay: 5000 }, removeOnComplete: 100, removeOnFail: 500 });
  res.status(202).json({ videoId: video._id, jobId: job.id, status: video.status });
}));

app.get('/api/videos', optionalAuth, asyncRoute(async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(40, Math.max(1, Number(req.query.limit) || 24));
  const filter = { status: 'ready', visibility: 'Public' };
  if (req.query.category) filter.category = String(req.query.category);
  if (req.query.q) filter.title = new RegExp(String(req.query.q).slice(0, 80).replace(/[.*+?^$|()[\]{}\\]/g, '\\$&'), 'i');
  const [items, total] = await Promise.all([
    Video.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).populate('owner', 'displayName handle avatar'),
    Video.countDocuments(filter)
  ]);
  res.json({ items, page, limit, total, pages: Math.ceil(total / limit) });
}));
app.get('/api/videos/:videoId', optionalAuth, asyncRoute(async (req, res) => {
  const video = await Video.findById(req.params.videoId).populate('owner', 'displayName handle avatar bio');
  if (!video) throw new HttpError(404, 'Video not found.');
  const ownerId = video.owner._id.toString();
  if (video.status !== 'ready' || (['Private', 'Draft'].includes(video.visibility) && ownerId !== String(req.userId || ''))) throw new HttpError(404, 'Video not found.');
  res.json({ video });
}));
app.get('/api/videos/:videoId/status', authRequired, asyncRoute(async (req, res) => {
  const video = await Video.findById(req.params.videoId); requireOwner(video, req.userId);
  res.json({ id: video._id, status: video.status, progress: video.processingProgress, error: video.processingError || null, playbackUrl: video.playbackUrl });
}));
app.patch('/api/videos/:videoId', authRequired, asyncRoute(async (req, res) => {
  const video = await Video.findById(req.params.videoId); requireOwner(video, req.userId);
  for (const key of ['title', 'description', 'visibility', 'category', 'tags']) if (req.body?.[key] !== undefined) video[key] = req.body[key];
  await video.save(); res.json({ video });
}));
app.delete('/api/videos/:videoId', authRequired, asyncRoute(async (req, res) => {
  const video = await Video.findById(req.params.videoId); requireOwner(video, req.userId);
  await Promise.all([
    deleteSourceObject(video.originalKey).catch(() => undefined),
    deletePublicPrefix(video.owner.toString() + '/' + video._id.toString() + '/').catch(() => undefined)
  ]);
  await Comment.deleteMany({ video: video._id }); await Playlist.updateMany({ videos: video._id }, { $pull: { videos: video._id } });
  await Video.deleteOne({ _id: video._id }); res.json({ deleted: true });
}));
app.post('/api/videos/:videoId/view', optionalAuth, asyncRoute(async (req, res) => {
  const video = await Video.findOneAndUpdate({ _id: req.params.videoId, status: 'ready', visibility: { $in: ['Public', 'Unlisted'] } }, { $inc: { views: 1 } }, { new: true });
  if (!video) throw new HttpError(404, 'Video not found.'); res.json({ views: video.views });
}));
app.post('/api/videos/:videoId/like', authRequired, asyncRoute(async (req, res) => {
  const video = await Video.findById(req.params.videoId);
  if (!video || video.status !== 'ready') throw new HttpError(404, 'Video not found.');
  const liked = video.likes.some((id) => id.toString() === req.userId);
  if (liked) video.likes.pull(req.userId); else video.likes.addToSet(req.userId);
  video.likesCount = video.likes.length; await video.save();
  res.json({ liked: !liked, likesCount: video.likesCount });
}));
app.get('/api/videos/:videoId/comments', asyncRoute(async (req, res) => {
  const video = await Video.findOne({ _id: req.params.videoId, status: 'ready', visibility: { $in: ['Public', 'Unlisted'] } });
  if (!video) throw new HttpError(404, 'Video not found.');
  const items = await Comment.find({ video: video._id }).sort({ createdAt: -1 }).limit(100).populate('author', 'displayName handle avatar');
  res.json({ items });
}));
app.post('/api/videos/:videoId/comments', authRequired, asyncRoute(async (req, res) => {
  const text = String(req.body?.text || '').trim();
  if (!text || text.length > 3000) throw new HttpError(400, 'Comment must contain 1–3000 characters.');
  const video = await Video.findOne({ _id: req.params.videoId, status: 'ready', visibility: { $in: ['Public', 'Unlisted'] } });
  if (!video) throw new HttpError(404, 'Video not found.');
  const comment = await Comment.create({ video: video._id, author: req.userId, text });
  await comment.populate('author', 'displayName handle avatar'); res.status(201).json({ comment });
}));
app.post('/api/comments/:commentId/like', authRequired, asyncRoute(async (req, res) => {
  const comment = await Comment.findById(req.params.commentId);
  if (!comment) throw new HttpError(404, 'Comment not found.');
  const liked = comment.likes.some((id) => id.toString() === req.userId);
  if (liked) comment.likes.pull(req.userId); else comment.likes.addToSet(req.userId);
  await comment.save();
  res.json({ liked: !liked, likesCount: comment.likes.length });
}));

app.delete('/api/comments/:commentId', authRequired, asyncRoute(async (req, res) => {
  const comment = await Comment.findById(req.params.commentId);
  if (!comment) throw new HttpError(404, 'Comment not found.');
  const video = await Video.findById(comment.video);
  if (comment.author.toString() !== req.userId && video?.owner.toString() !== req.userId) throw new HttpError(403, 'You cannot delete this comment.');
  await comment.deleteOne(); res.json({ deleted: true });
}));

app.get('/api/channels/:userId', optionalAuth, asyncRoute(async (req, res) => {
  const user = await User.findById(req.params.userId);
  if (!user) throw new HttpError(404, 'Channel not found.');
  const [videos, videoCount, subscriberCount, subscribed] = await Promise.all([
    Video.find({ owner: user._id, status: 'ready', visibility: 'Public' }).sort({ createdAt: -1 }).limit(50),
    Video.countDocuments({ owner: user._id, status: 'ready', visibility: 'Public' }),
    User.countDocuments({ subscriptions: user._id }),
    req.userId ? User.exists({ _id: req.userId, subscriptions: user._id }) : false
  ]);
  res.json({ channel: publicUser(user), videos, videoCount, subscriberCount, isSubscribed: Boolean(subscribed) });
}));
app.post('/api/channels/:userId/subscribe', authRequired, asyncRoute(async (req, res) => {
  if (req.userId === req.params.userId) throw new HttpError(400, 'You cannot subscribe to your own channel.');
  const channel = await User.findById(req.params.userId); if (!channel) throw new HttpError(404, 'Channel not found.');
  const user = await User.findById(req.userId);
  const subscribed = user.subscriptions.some((id) => id.toString() === channel._id.toString());
  if (subscribed) user.subscriptions.pull(channel._id); else user.subscriptions.addToSet(channel._id);
  await user.save();
  if (!subscribed) await Notification.create({ recipient: channel._id, actor: user._id, type: 'subscription', message: user.displayName + ' subscribed to your channel.' });
  res.json({ subscribed: !subscribed });
}));

app.get('/api/playlists', authRequired, asyncRoute(async (req, res) => {
  const items = await Playlist.find({ $or: [{ owner: req.userId }, { collaborators: req.userId }] }).sort({ updatedAt: -1 }).populate('videos');
  res.json({ items });
}));
app.post('/api/playlists', authRequired, asyncRoute(async (req, res) => {
  const title = String(req.body?.title || '').trim(); if (!title) throw new HttpError(400, 'Playlist title is required.');
  const playlist = await Playlist.create({ owner: req.userId, title, description: req.body?.description || '', visibility: req.body?.visibility === 'Public' ? 'Public' : 'Private' });
  res.status(201).json({ playlist });
}));
app.patch('/api/playlists/:playlistId', authRequired, asyncRoute(async (req, res) => {
  const playlist = await Playlist.findById(req.params.playlistId);
  if (!playlist || (playlist.owner.toString() !== req.userId && !playlist.collaborators.some((id) => id.toString() === req.userId))) throw new HttpError(404, 'Playlist not found.');
  for (const key of ['title', 'description', 'visibility']) if (req.body?.[key] !== undefined) playlist[key] = req.body[key];
  await playlist.save(); res.json({ playlist });
}));
app.post('/api/playlists/:playlistId/videos', authRequired, asyncRoute(async (req, res) => {
  const playlist = await Playlist.findById(req.params.playlistId);
  if (!playlist || (playlist.owner.toString() !== req.userId && !playlist.collaborators.some((id) => id.toString() === req.userId))) throw new HttpError(404, 'Playlist not found.');
  const video = await Video.findById(req.body?.videoId); if (!video) throw new HttpError(404, 'Video not found.');
  if (video.visibility === 'Private' && video.owner.toString() !== req.userId) throw new HttpError(403, 'You cannot add this video.');
  playlist.videos.addToSet(video._id); await playlist.save(); res.json({ playlist });
}));
app.delete('/api/playlists/:playlistId/videos/:videoId', authRequired, asyncRoute(async (req, res) => {
  const playlist = await Playlist.findById(req.params.playlistId);
  if (!playlist || (playlist.owner.toString() !== req.userId && !playlist.collaborators.some((id) => id.toString() === req.userId))) throw new HttpError(404, 'Playlist not found.');
  playlist.videos.pull(req.params.videoId); await playlist.save(); res.json({ playlist });
}));
app.delete('/api/playlists/:playlistId', authRequired, asyncRoute(async (req, res) => {
  const playlist = await Playlist.findOneAndDelete({ _id: req.params.playlistId, owner: req.userId });
  if (!playlist) throw new HttpError(404, 'Playlist not found.'); res.json({ deleted: true });
}));

app.get('/api/notifications', authRequired, asyncRoute(async (req, res) => {
  const items = await Notification.find({ recipient: req.userId }).sort({ createdAt: -1 }).limit(50).populate('actor', 'displayName handle avatar');
  res.json({ items });
}));
app.patch('/api/notifications/read-all', authRequired, asyncRoute(async (req, res) => {
  await Notification.updateMany({ recipient: req.userId, readAt: null }, { $set: { readAt: new Date() } }); res.json({ updated: true });
}));
app.patch('/api/notifications/:notificationId/read', authRequired, asyncRoute(async (req, res) => {
  await Notification.updateOne({ _id: req.params.notificationId, recipient: req.userId }, { $set: { readAt: new Date() } }); res.json({ updated: true });
}));
app.get('/api/studio/summary', authRequired, asyncRoute(async (req, res) => {
  const rows = await Video.aggregate([
    { $match: { owner: new mongoose.Types.ObjectId(req.userId) } },
    { $group: { _id: null, videos: { $sum: 1 }, views: { $sum: '$views' }, likes: { $sum: '$likesCount' }, processing: { $sum: { $cond: [{ $eq: ['$status', 'processing'] }, 1, 0] } } } }
  ]);
  const subscribers = await User.countDocuments({ subscriptions: req.userId });
  res.json({ ...(rows[0] || { videos: 0, views: 0, likes: 0, processing: 0 }), subscribers });
}));
app.get('/api/studio/videos', authRequired, asyncRoute(async (req, res) => {
  const items = await Video.find({ owner: req.userId }).sort({ createdAt: -1 }); res.json({ items });
}));

app.use((req, res, next) => next(new HttpError(404, 'API route not found.')));
app.use((error, req, res, next) => {
  console.error(error);
  const status = error.status || (error.name === 'ValidationError' ? 400 : 500);
  res.status(status).json({ error: status >= 500 && !error.status ? 'An unexpected server error occurred.' : error.message });
});

const port = Number(process.env.PORT || 4000);
await mongoose.connect(process.env.MONGODB_URI || '');
const server = app.listen(port, () => console.log('Lumen API listening on port ' + port));
const io = new Server(server, { cors: { origin: origins.includes('*') ? true : origins, credentials: true } });
io.use((socket, next) => {
  try {
    const token = socket.handshake.auth?.token;
    if (!token) return next(new Error('Authentication required.'));
    socket.userId = jwt.verify(token, process.env.JWT_SECRET, { issuer: 'lumen-api' }).sub;
    return next();
  } catch { return next(new Error('Invalid session.')); }
});
io.on('connection', (socket) => socket.join('user:' + socket.userId));
const subscriber = new IORedis(process.env.REDIS_URL, { maxRetriesPerRequest: null });
subscriber.subscribe('lumen:events').catch((error) => console.error('Redis pub/sub subscription failed:', error));
subscriber.on('message', (channel, raw) => {
  if (channel !== 'lumen:events') return;
  try { const message = JSON.parse(raw); io.to('user:' + message.userId).emit(message.event, message.data); }
  catch (error) { console.error('Invalid Redis event:', error); }
});
const shutdown = async () => {
  await subscriber.quit().catch(() => undefined); io.close(); server.close(); await mongoose.disconnect().catch(() => undefined);
};
process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);
