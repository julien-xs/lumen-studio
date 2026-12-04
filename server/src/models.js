import mongoose from 'mongoose';
const { Schema, model } = mongoose;
const userSchema = new Schema({
  displayName: { type: String, required: true, trim: true, maxlength: 80 },
  handle: { type: String, required: true, unique: true, lowercase: true, trim: true, maxlength: 30 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, required: true, select: false },
  avatar: { type: String, default: '' }, bio: { type: String, default: '', maxlength: 500 },
  location: { type: String, default: '' }, emailVerified: { type: Boolean, default: false },
  verificationCodeHash: { type: String, select: false }, verificationCodeExpires: { type: Date, select: false },
  resetTokenHash: { type: String, select: false }, resetTokenExpires: { type: Date, select: false },
  subscriptions: [{ type: Schema.Types.ObjectId, ref: 'User' }]
}, { timestamps: true });
const videoSchema = new Schema({
  owner: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  title: { type: String, required: true, trim: true, maxlength: 180 },
  description: { type: String, default: '', maxlength: 10000 }, category: { type: String, default: 'filmmaking', index: true },
  tags: [{ type: String, trim: true, lowercase: true }],
  visibility: { type: String, enum: ['Public', 'Unlisted', 'Private', 'Draft'], default: 'Public', index: true },
  status: { type: String, enum: ['uploading', 'processing', 'ready', 'failed'], default: 'uploading', index: true },
  originalKey: { type: String, required: true }, playbackUrl: { type: String, default: '' }, thumbnailUrl: { type: String, default: '' },
  durationSeconds: { type: Number, default: 0 }, width: { type: Number, default: 0 }, height: { type: Number, default: 0 },
  variants: [{ label: String, url: String, width: Number, height: Number }],
  processingProgress: { type: Number, default: 0 }, processingError: { type: String, default: '' },
  views: { type: Number, default: 0 }, likes: [{ type: Schema.Types.ObjectId, ref: 'User' }], likesCount: { type: Number, default: 0 }
}, { timestamps: true });
videoSchema.index({ title: 'text', description: 'text', tags: 'text' });
videoSchema.index({ visibility: 1, status: 1, createdAt: -1 });
const commentSchema = new Schema({
  video: { type: Schema.Types.ObjectId, ref: 'Video', required: true, index: true },
  author: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  text: { type: String, required: true, trim: true, maxlength: 3000 },
  likes: [{ type: Schema.Types.ObjectId, ref: 'User' }]
}, { timestamps: true });
const playlistSchema = new Schema({
  owner: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  title: { type: String, required: true, trim: true, maxlength: 100 },
  description: { type: String, default: '', maxlength: 1000 },
  visibility: { type: String, enum: ['Public', 'Private'], default: 'Private' },
  videos: [{ type: Schema.Types.ObjectId, ref: 'Video' }],
  collaborators: [{ type: Schema.Types.ObjectId, ref: 'User' }]
}, { timestamps: true });
const notificationSchema = new Schema({
  recipient: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  actor: { type: Schema.Types.ObjectId, ref: 'User' },
  type: { type: String, required: true }, message: { type: String, required: true, maxlength: 300 },
  resourceId: { type: Schema.Types.ObjectId }, readAt: { type: Date, default: null }
}, { timestamps: true });
export const User = model('User', userSchema);
export const Video = model('Video', videoSchema);
export const Comment = model('Comment', commentSchema);
export const Playlist = model('Playlist', playlistSchema);
export const Notification = model('Notification', notificationSchema);
