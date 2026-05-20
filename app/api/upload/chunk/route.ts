/**
 * POST /api/upload/chunk
 * Accepts a single chunk of a multipart upload.
 * Body: FormData with fields:
 *   - uploadId   : string  (unique session id for this upload)
 *   - chunkIndex : number  (0-based index)
 *   - totalChunks: number
 *   - psId       : string
 *   - chunk      : Blob
 *
 * Chunks are written to /tmp/uploads/<uploadId>/<chunkIndex>.part
 */

import { NextRequest, NextResponse } from 'next/server';
import { verifyAuth } from '@/lib/auth';
import { writeFile, mkdir } from 'fs/promises';
import { join } from 'path';
import { existsSync } from 'fs';
import { tmpdir } from 'os';

import { uploadRegistry } from '@/lib/upload-registry';

export async function POST(req: NextRequest) {
  try {
    const user = await verifyAuth(req);
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    if (user.role !== 'CL' && user.role !== 'DCL') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const form = await req.formData();
    const uploadId   = form.get('uploadId') as string;
    const chunkIndex = parseInt(form.get('chunkIndex') as string, 10);
    const totalChunks= parseInt(form.get('totalChunks') as string, 10);
    const psId       = form.get('psId') as string;
    const fileName   = form.get('fileName') as string;
    const fileSize   = parseInt(form.get('fileSize') as string, 10);
    const chunkBlob  = form.get('chunk') as Blob;

    if (!uploadId || isNaN(chunkIndex) || isNaN(totalChunks) || !psId || !chunkBlob) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // Validate uploadId format (alphanumeric + dashes only)
    if (!/^[a-zA-Z0-9_-]{10,64}$/.test(uploadId)) {
      return NextResponse.json({ error: 'Invalid uploadId' }, { status: 400 });
    }

    // Write chunk to temp directory
    const tmpDir = join(tmpdir(), 'interiit-uploads', uploadId);
    if (!existsSync(tmpDir)) {
      await mkdir(tmpDir, { recursive: true });
    }
    const chunkPath = join(tmpDir, `${chunkIndex}.part`);
    const buffer = Buffer.from(await chunkBlob.arrayBuffer());
    await writeFile(chunkPath, buffer);

    // Register progress
    if (!uploadRegistry.has(uploadId)) {
      uploadRegistry.set(uploadId, {
        received: new Set(),
        total: totalChunks,
        fileName,
        psId,
        fileSize,
        startedAt: Date.now(),
      });
    }
    const entry = uploadRegistry.get(uploadId)!;
    entry.received.add(chunkIndex);

    const receivedCount = entry.received.size;
    const isComplete = receivedCount === totalChunks;

    return NextResponse.json({
      ok: true,
      chunkIndex,
      received: receivedCount,
      total: totalChunks,
      complete: isComplete,
    }, {
      headers: {
        'Cache-Control': 'no-store',
      }
    });

  } catch (err) {
    console.error('[chunk upload]', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
