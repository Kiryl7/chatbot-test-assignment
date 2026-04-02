import { NextRequest, NextResponse } from 'next/server';
import pdfParse from 'pdf-parse';
import { storageService } from '@/lib/server/storage/storage-service';
import { documentRepository } from '@/lib/server/repositories/document-repository';
import { chunkText } from '@/lib/server/search/chunk';

async function extractText(file: File) {
  if (file.type === 'application/pdf') {
    const data = await pdfParse(Buffer.from(await file.arrayBuffer()));
    return data.text;
  }
  return Buffer.from(await file.arrayBuffer()).toString('utf-8');
}

export async function POST(request: NextRequest) {
  const formData = await request.formData();
  const file = formData.get('file');
  const chatId = String(formData.get('chatId') || '');

  if (!(file instanceof File) || !chatId) {
    return NextResponse.json({ error: 'File and chatId are required' }, { status: 400 });
  }

  const uploaded = await storageService.upload('chat-documents', file);
  const document = await documentRepository.create({
    chatId,
    name: file.name,
    mimeType: file.type,
    storagePath: uploaded.path
  });

  const text = await extractText(file);
  const chunks = chunkText(text);
  await documentRepository.saveChunks(document.id, chunks);

  return NextResponse.json({
    attachment: {
      kind: 'document',
      name: file.name,
      mimeType: file.type,
      storagePath: uploaded.path,
      publicUrl: uploaded.publicUrl
    },
    chunks: chunks.length
  });
}
