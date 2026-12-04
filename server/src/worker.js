import 'dotenv/config';
import mongoose from 'mongoose';
import IORedis from 'ioredis';
import { Worker } from 'bullmq';
import { promisify } from 'node:util';
import { execFile } from 'node:child_process';
import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import { createWriteStream } from 'node:fs';
import { pipeline } from 'node:stream/promises';
import { Video } from './models.js';
import { redisConnection } from './queue.js';
import { downloadObject, uploadFile, publicObjectUrl, deleteSourceObject } from './storage.js';

const execFileAsync = promisify(execFile);
const redis = new IORedis(process.env.REDIS_URL, { maxRetriesPerRequest: null });

async function transcode(job) {
  const video = await Video.findById(job.data.videoId);
  if (!video) throw new Error('Video record not found.');
  const workDir = await fs.mkdtemp(path.join(os.tmpdir(), 'lumen-'));
  const inputPath = path.join(workDir, 'source');
  const outputDir = path.join(workDir, 'hls');
  await fs.mkdir(outputDir, { recursive: true });
  const publish = async (status, progress, extra = {}) => redis.publish('lumen:events', JSON.stringify({
    userId: video.owner.toString(),
    event: 'video:processing',
    data: { videoId: video._id.toString(), status, progress, ...extra }
  }));
  try {
    const source = await downloadObject(video.originalKey);
    await pipeline(source.Body, createWriteStream(inputPath));
    const probe = await execFileAsync('ffprobe', ['-v', 'error', '-show_streams', '-show_format', '-of', 'json', inputPath]);
    const metadata = JSON.parse(probe.stdout);
    const stream = metadata.streams.find((item) => item.codec_type === 'video');
    if (!stream) throw new Error('Uploaded file does not contain a video stream.');
    const sourceHeight = Number(stream.height || 0);
    const duration = Number(metadata.format?.duration || 0);
    if (!sourceHeight || !duration) throw new Error('Could not read video dimensions or duration.');
    const heights = [1080, 720, 480, 360, 144].filter((height) => height <= sourceHeight);
    if (!heights.length) heights.push(sourceHeight);
    const variants = [];
    for (let index = 0; index < heights.length; index += 1) {
      const height = heights[index];
      const directory = path.join(outputDir, String(height));
      await fs.mkdir(directory, { recursive: true });
      const playlist = path.join(directory, 'index.m3u8');
      await execFileAsync('ffmpeg', [
        '-hide_banner', '-loglevel', 'error', '-y', '-i', inputPath,
        '-map', '0:v:0', '-map', '0:a?', '-vf', 'scale=-2:' + height + ':force_original_aspect_ratio=decrease',
        '-c:v', 'libx264', '-preset', 'veryfast', '-pix_fmt', 'yuv420p', '-crf', '23',
        '-c:a', 'aac', '-b:a', '128k', '-ac', '2',
        '-f', 'hls', '-hls_time', '6', '-hls_playlist_type', 'vod',
        '-hls_segment_filename', path.join(directory, 'segment_%03d.ts'), playlist
      ], { maxBuffer: 16 * 1024 * 1024 });
      variants.push({ height, directory });
      video.processingProgress = Math.round(10 + ((index + 1) / heights.length) * 70);
      await video.save();
      await publish('processing', video.processingProgress);
      await job.updateProgress(video.processingProgress);
    }

    const master = ['#EXTM3U', '#EXT-X-VERSION:3'];
    for (const variant of variants) {
      const width = Math.round((Number(stream.width || 16) * variant.height) / sourceHeight);
      master.push('#EXT-X-STREAM-INF:BANDWIDTH=' + Math.max(250000, variant.height * 1100) + ',RESOLUTION=' + width + 'x' + variant.height);
      master.push(variant.height + '/index.m3u8');
    }
    await fs.writeFile(path.join(outputDir, 'master.m3u8'), master.join('\n') + '\n');

    const thumbnailPath = path.join(workDir, 'thumbnail.jpg');
    await execFileAsync('ffmpeg', [
      '-hide_banner', '-loglevel', 'error', '-y', '-ss', String(Math.min(2, duration / 4)),
      '-i', inputPath, '-frames:v', '1', '-q:v', '2', thumbnailPath
    ]);

    const keyPrefix = video.owner.toString() + '/' + video._id.toString() + '/hls';
    async function uploadDirectory(directory, relative = '') {
      const entries = await fs.readdir(directory, { withFileTypes: true });
      for (const entry of entries) {
        const fullPath = path.join(directory, entry.name);
        const relativePath = path.posix.join(relative, entry.name);
        if (entry.isDirectory()) {
          await uploadDirectory(fullPath, relativePath);
        } else {
          const ext = path.extname(entry.name).toLowerCase();
          const contentType = ext === '.m3u8' ? 'application/vnd.apple.mpegurl' : ext === '.ts' ? 'video/mp2t' : 'application/octet-stream';
          await uploadFile(keyPrefix + '/' + relativePath, await fs.readFile(fullPath), contentType);
        }
      }
    }
    await uploadDirectory(outputDir);
    const thumbnailKey = video.owner.toString() + '/' + video._id.toString() + '/thumbnail.jpg';
    await uploadFile(thumbnailKey, await fs.readFile(thumbnailPath), 'image/jpeg');

    video.playbackUrl = publicObjectUrl(keyPrefix + '/master.m3u8');
    video.thumbnailUrl = publicObjectUrl(thumbnailKey);
    video.durationSeconds = Math.round(duration);
    video.width = Number(stream.width || 0);
    video.height = sourceHeight;
    video.variants = variants.map((variant) => ({
      label: variant.height + 'p',
      url: publicObjectUrl(keyPrefix + '/' + variant.height + '/index.m3u8'),
      width: Math.round((Number(stream.width || 16) * variant.height) / sourceHeight),
      height: variant.height
    }));
    video.status = 'ready';
    video.processingProgress = 100;
    video.processingError = '';
    await video.save();
    if (process.env.DELETE_ORIGINAL_AFTER_PROCESSING === 'true') await deleteSourceObject(video.originalKey).catch(() => undefined);
    await publish('ready', 100, { playbackUrl: video.playbackUrl });
    return { videoId: video._id.toString(), status: 'ready' };
  } catch (error) {
    video.status = 'failed';
    video.processingError = String(error.message || 'Transcoding failed').slice(0, 500);
    await video.save();
    await publish('failed', video.processingProgress, { error: video.processingError });
    throw error;
  } finally {
    await fs.rm(workDir, { recursive: true, force: true });
  }
}

await mongoose.connect(process.env.MONGODB_URI || '');
const worker = new Worker('lumen-video-processing', transcode, {
  connection: redisConnection(),
  concurrency: Number(process.env.WORKER_CONCURRENCY || 1)
});
worker.on('completed', (job) => console.log('Video job completed:', job.id));
worker.on('failed', (job, error) => console.error('Video job failed:', job?.id, error));
console.log('Lumen video worker started.');
process.on('SIGTERM', async () => { await worker.close(); await redis.quit(); await mongoose.disconnect(); });
