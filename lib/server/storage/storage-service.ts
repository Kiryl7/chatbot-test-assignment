import { getSupabaseAdmin } from '@/lib/server/db/supabase-admin';
import { nanoid } from 'nanoid';

export const storageService = {
  async upload(bucket: 'chat-images' | 'chat-documents', file: File) {
    const supabase = getSupabaseAdmin();
    const arrayBuffer = await file.arrayBuffer();
    const ext = file.name.split('.').pop();
    const path = `${nanoid()}.${ext}`;

    const { error } = await supabase.storage.from(bucket).upload(path, arrayBuffer, {
      contentType: file.type,
      upsert: false
    });
    if (error) throw error;

    const { data } = supabase.storage.from(bucket).getPublicUrl(path);
    return { path, publicUrl: data.publicUrl };
  }
};
