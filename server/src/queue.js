import { Queue } from 'bullmq';
export function redisConnection() {
  if (!process.env.REDIS_URL) throw new Error('REDIS_URL is not configured.');
  const url = new URL(process.env.REDIS_URL);
  const connection = {
    host: url.hostname, port: Number(url.port || 6379),
    username: url.username ? decodeURIComponent(url.username) : undefined,
    password: url.password ? decodeURIComponent(url.password) : undefined, maxRetriesPerRequest: null
  };
  if (url.protocol === 'rediss:') connection.tls = {};
  if (url.pathname && url.pathname !== '/') connection.db = Number(url.pathname.slice(1));
  return connection;
}
let queue;
export function getVideoQueue() {
  if (!queue) queue = new Queue('lumen-video-processing', { connection: redisConnection() });
  return queue;
}
