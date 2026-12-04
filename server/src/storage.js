import {
  S3Client, PutObjectCommand, GetObjectCommand, HeadObjectCommand, DeleteObjectCommand,
  ListObjectsV2Command, DeleteObjectsCommand
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';

let client;
export function getStorage() {
  const required = ['B2_ENDPOINT', 'B2_BUCKET', 'B2_SOURCE_BUCKET', 'B2_KEY_ID', 'B2_APPLICATION_KEY', 'B2_PUBLIC_BASE_URL'];
  const missing = required.filter((key) => !process.env[key]);
  if (missing.length) throw new Error('Object storage is not configured. Missing: ' + missing.join(', '));
  if (!client) client = new S3Client({
    endpoint: process.env.B2_ENDPOINT,
    region: process.env.B2_REGION || 'us-west-004',
    forcePathStyle: true,
    credentials: { accessKeyId: process.env.B2_KEY_ID, secretAccessKey: process.env.B2_APPLICATION_KEY }
  });
  return client;
}
export const bucketName = () => process.env.B2_BUCKET;
export const sourceBucketName = () => process.env.B2_SOURCE_BUCKET;

export async function createVideoUploadUrl(key, contentType) {
  return getSignedUrl(getStorage(), new PutObjectCommand({
    Bucket: sourceBucketName(), Key: key, ContentType: contentType
  }), { expiresIn: 900 });
}
export async function objectExists(key) {
  try {
    await getStorage().send(new HeadObjectCommand({ Bucket: sourceBucketName(), Key: key }));
    return true;
  } catch (error) {
    if (error?.$metadata?.httpStatusCode === 404 || error?.name === 'NotFound') return false;
    throw error;
  }
}
export async function downloadObject(key) {
  return getStorage().send(new GetObjectCommand({ Bucket: sourceBucketName(), Key: key }));
}
export async function uploadFile(key, body, contentType) {
  await getStorage().send(new PutObjectCommand({
    Bucket: bucketName(), Key: key, Body: body, ContentType: contentType,
    CacheControl: key.endsWith('.m3u8') ? 'no-cache' : 'public, max-age=31536000, immutable'
  }));
}
export async function deleteSourceObject(key) {
  await getStorage().send(new DeleteObjectCommand({ Bucket: sourceBucketName(), Key: key }));
}
export async function deletePublicPrefix(prefix) {
  const s3 = getStorage();
  let continuationToken;
  do {
    const page = await s3.send(new ListObjectsV2Command({
      Bucket: bucketName(), Prefix: prefix, ContinuationToken: continuationToken
    }));
    const objects = (page.Contents || []).filter((item) => item.Key).map((item) => ({ Key: item.Key }));
    if (objects.length) {
      await s3.send(new DeleteObjectsCommand({
        Bucket: bucketName(), Delete: { Objects: objects, Quiet: true }
      }));
    }
    continuationToken = page.IsTruncated ? page.NextContinuationToken : undefined;
  } while (continuationToken);
}
export function publicObjectUrl(key) {
  const base = process.env.B2_PUBLIC_BASE_URL.replace(/\/+$/, '');
  return base + '/' + key.split('/').map(encodeURIComponent).join('/');
}
