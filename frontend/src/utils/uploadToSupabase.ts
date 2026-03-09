import { supabase } from '../lib/supabase';
import { v4 as uuidv4 } from 'uuid';

const BUCKET = import.meta.env.VITE_SUPABASE_BUCKET || 'segora-uploads';

/**
 * Upload satu file gambar ke Supabase Storage dari frontend
 * @param file File yang akan diupload
 * @param folder Subfolder di dalam bucket (misal: 'avatars', 'posts')
 * @returns URL publik file
 */
export const uploadImageToSupabase = async (
    file: File,
    folder: string = 'general'
): Promise<string> => {
    const fileExt = file.name.split('.').pop() || 'jpg';
    const fileName = `${folder}/${uuidv4()}.${fileExt}`;

    const { error } = await supabase.storage
        .from(BUCKET)
        .upload(fileName, file, {
            contentType: file.type,
            upsert: false,
        });

    if (error) {
        throw new Error(`Upload gagal: ${error.message}`);
    }

    const { data } = supabase.storage.from(BUCKET).getPublicUrl(fileName);
    return data.publicUrl;
};

/**
 * Upload multiple file gambar sekaligus
 */
export const uploadMultipleImages = async (
    files: File[],
    folder: string = 'general'
): Promise<string[]> => {
    const uploadPromises = files.map((file) => uploadImageToSupabase(file, folder));
    return Promise.all(uploadPromises);
};
