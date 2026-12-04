# Lumen

React/Vite creator-video application with a Node/Express API, MongoDB, Backblaze B2 object storage, Redis/BullMQ background transcoding, FFmpeg HLS output, and authenticated Socket.IO processing events.

## Local development

Requirements: Node.js 22+, MongoDB, Redis, FFmpeg/FFprobe.

1. Copy .env.example to .env and configure MongoDB, JWT, Redis, Backblaze B2 and SMTP.
2. Run npm install.
3. Start API: npm run api:dev.
4. Start the video worker: npm run worker:dev.
5. Start the frontend: npm run dev.

## Deployment

- Vercel frontend: root directory ., build npm run build, output dist. Set VITE_API_URL to the deployed API origin.
- Render API: root directory ., build npm install, start npm run api:start.
- Render background worker: use server/Dockerfile.worker. It installs FFmpeg/FFprobe.
- MongoDB Atlas: set MONGODB_URI on API and worker.
- Redis-compatible service: set REDIS_URL on API and worker.
- Backblaze B2: configure the S3 endpoint, bucket, key ID, application key, and public base URL. Configure bucket CORS for browser PUT uploads from the frontend domain and HLS GET requests.
- SMTP: configure an email provider for verification and password resets.

Set CLIENT_ORIGIN to exact frontend origin(s), comma-separated. Never use wildcard CORS in production. Put real values in the hosting providers' environment settings, not in git.

The API signs short-lived direct-to-B2 uploads. The worker probes uploaded videos, creates HLS renditions and thumbnails, stores the output in B2, updates MongoDB, and publishes processing changes through Redis pub/sub and authenticated Socket.IO.

## API coverage

Authentication: register, email verification, login, current user, forgot password, and reset password.
Media: signed uploads, upload completion, status, video listing/search, detail, update/delete, view counts, likes, and comments.
Channels: channel details, published videos, subscriber counts, subscribe/unsubscribe.
Library: playlist create/update/delete and add/remove videos.
Creator: creator summary and owned video list.

The existing frontend still contains demo state in parts of Discover, Explore, Reels, Library, Watch, and Creator Studio. The shared API client and upload transport are added as integration foundations; do not treat the whole site as production-complete until those screens are migrated and tested against configured services. OAuth, collaborative invitations, public playlist sharing, reels publishing, and richer analytics need additional provider and UI work.
