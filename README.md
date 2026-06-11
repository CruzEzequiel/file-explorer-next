# B2 File Explorer

A small Next.js app for browsing, previewing, uploading, downloading, and deleting files in a Backblaze B2 bucket.

## Setup

Create a `.env.local` file with:

```bash
B2_KEY_ID=
B2_APP_KEY=
B2_BUCKET_NAME=
```

Then run the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## Structure

- `src/app`: Next.js routes, API route handlers, and app shell.
- `src/features/explorer`: Explorer UI, state hook, and file display helpers.
- `src/lib`: Browser-safe app clients.
- `src/server`: Server-only integrations.

## Scripts

```bash
npm run dev
npm run build
npm run lint
```
