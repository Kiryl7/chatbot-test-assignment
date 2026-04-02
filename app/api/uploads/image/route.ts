import { NextRequest, NextResponse } from 'next/server';
import { storageService } from '@/lib/server/storage/storage-service';

export async function POST(request: NextRequest) {
  const formData = await request.formData();
  const file = formData.get('file');
  if (!(file instanceof File)) {
    return NextResponse.json({ error: 'File is required' }, { status: 400 });
  }

  const uploaded = await storageService.upload('chat-images', file);
  return NextResponse.json({
    attachment: {
      kind: 'image',
      name: file.name,
      mimeType: file.type,
      storagePath: uploaded.path,
      publicUrl: uploaded.publicUrl
    }
  });
}
