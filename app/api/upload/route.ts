import { NextRequest, NextResponse } from 'next/server';
import { requireRole } from '@/lib/auth';
import { writeFile, mkdir } from 'fs/promises';
import { join } from 'path';
import { existsSync } from 'fs';

export const dynamic = 'force-dynamic';
export const maxDuration = 60;

// POST /api/upload — Admin-only file upload (PDF or image)
// Accepts multipart/form-data with 'file' + 'type' ('pdf' | 'image')
export async function POST(req: NextRequest) {
  const auth = await requireRole(req, ['ADMIN']);
  if (!auth) return NextResponse.json({ message: 'Forbidden' }, { status: 403 });

  try {
    const formData = await req.formData();
    const file = formData.get('file') as File | null;
    const type = (formData.get('type') as string) || 'image';

    if (!file) return NextResponse.json({ message: 'No file provided' }, { status: 400 });

    // Validate file type
    if (type === 'pdf' && file.type !== 'application/pdf') {
      return NextResponse.json({ message: 'Only PDF files are allowed' }, { status: 400 });
    }
    if (type === 'image' && !file.type.startsWith('image/')) {
      return NextResponse.json({ message: 'Only image files are allowed' }, { status: 400 });
    }

    // Max sizes: PDF = 50MB, image = 5MB
    const maxSize = type === 'pdf' ? 50 * 1024 * 1024 : 5 * 1024 * 1024;
    if (file.size > maxSize) {
      return NextResponse.json({ message: `File too large. Max: ${type === 'pdf' ? '50MB' : '5MB'}` }, { status: 400 });
    }

    // Build safe filename
    const ext = file.name.split('.').pop()?.toLowerCase() || (type === 'pdf' ? 'pdf' : 'jpg');
    const safeName = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
    const subDir = type === 'pdf' ? 'ps-pdfs' : 'ps-covers';
    const uploadDir = join(process.cwd(), 'public', 'uploads', subDir);

    // Ensure directory exists
    if (!existsSync(uploadDir)) await mkdir(uploadDir, { recursive: true });

    // Write file
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    await writeFile(join(uploadDir, safeName), buffer);

    const publicUrl = `/uploads/${subDir}/${safeName}`;
    return NextResponse.json({ url: publicUrl, filename: safeName, size: file.size });

  } catch (err: any) {
    console.error('Upload error:', err);
    return NextResponse.json({ message: 'Upload failed', error: err.message }, { status: 500 });
  }
}
