/**
 * POST /api/upload/finalize
 * Called after all chunks are uploaded.
 * Reassembles chunks into the final file at /public/uploads/submissions/
 * Body JSON: { uploadId, fileName, totalChunks, psId }
 *
 * Returns: { fileUrl }
 */

import { NextRequest, NextResponse } from 'next/server';
import { verifyAuth } from '@/lib/auth';
import { createWriteStream, createReadStream, existsSync } from 'fs';
import { mkdir, rm, readdir } from 'fs/promises';
import { join, extname } from 'path';
import { pipeline } from 'stream/promises';
import { tmpdir } from 'os';
import { uploadRegistry } from '@/lib/upload-registry';

export const maxDuration = 300; // 5 min max for large files

export async function POST(req: NextRequest) {
  try {
    const user = await verifyAuth(req);
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    if (user.role !== 'CL' && user.role !== 'DCL') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const { uploadId, fileName, totalChunks, psId } = await req.json();
    if (!uploadId || !fileName || !totalChunks || !psId) {
      return NextResponse.json({ error: 'Missing fields' }, { status: 400 });
    }

    // Validate
    if (!/^[a-zA-Z0-9_-]{10,64}$/.test(uploadId)) {
      return NextResponse.json({ error: 'Invalid uploadId' }, { status: 400 });
    }

    const tmpDir = join(tmpdir(), 'interiit-uploads', uploadId);
    if (!existsSync(tmpDir)) {
      return NextResponse.json({ error: 'Upload session not found' }, { status: 404 });
    }

    // Verify all chunks present
    const entry = uploadRegistry.get(uploadId);
    if (entry && entry.received.size < totalChunks) {
      return NextResponse.json({
        error: `Incomplete upload: ${entry.received.size}/${totalChunks} chunks received`
      }, { status: 409 });
    }

    // Build output path
    const safeExt = extname(fileName).replace(/[^a-zA-Z0-9.]/g, '').slice(0, 10);
    const safeName = `${uploadId}${safeExt}`;
    const outDir = join(tmpdir(), 'interiit-public-uploads', 'submissions');
    await mkdir(outDir, { recursive: true });
    const outPath = join(outDir, safeName);

    // Reassemble chunks in order
    const writeStream = createWriteStream(outPath);
    for (let i = 0; i < totalChunks; i++) {
      const chunkPath = join(tmpDir, `${i}.part`);
      if (!existsSync(chunkPath)) {
        return NextResponse.json({ error: `Missing chunk ${i}` }, { status: 409 });
      }
      const readStream = createReadStream(chunkPath);
      await pipeline(readStream, writeStream, { end: false });
    }
    writeStream.end();

    // Wait for write to finish
    await new Promise<void>((resolve, reject) => {
      writeStream.on('finish', resolve);
      writeStream.on('error', reject);
    });

    // Clean up temp chunks
    await rm(tmpDir, { recursive: true, force: true });
    uploadRegistry.delete(uploadId);

    const fileUrl = `/uploads/submissions/${safeName}`;
    return NextResponse.json({ ok: true, fileUrl, fileName }, {
      headers: { 'Cache-Control': 'no-store' }
    });

  } catch (err) {
    console.error('[finalize upload]', err);
    return NextResponse.json({ error: 'Assembly failed' }, { status: 500 });
  }
}

/**
 * GET /api/upload/finalize?uploadId=xxx
 * Returns current chunk progress for an uploadId
 */
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const uploadId = searchParams.get('uploadId');
  if (!uploadId) return NextResponse.json({ error: 'Missing uploadId' }, { status: 400 });

  const entry = uploadRegistry.get(uploadId);
  if (!entry) return NextResponse.json({ received: 0, total: 0, exists: false });

  return NextResponse.json({
    received: entry.received.size,
    total: entry.total,
    exists: true,
    startedAt: entry.startedAt,
  }, { headers: { 'Cache-Control': 'no-store' } });
}
