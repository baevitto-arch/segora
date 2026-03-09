import { supabase } from '../config/supabase';
import { config } from '../config';
import { v4 as uuidv4 } from 'uuid';
import multer from 'multer';

// Gunakan memoryStorage agar file tidak disimpan ke disk lokal
export const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: config.upload.maxSize,
    },
    fileFilter: (_req, file, cb) => {
        const allowed = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
        if (allowed.includes(file.mimetype)) {
            cb(null, true);
        } else {
            cb(new Error('Hanya file gambar yang diizinkan (JPEG, PNG, WebP, GIF)'));
        }
    },
});

/**
 * Upload satu file ke Supabase Storage
 * @returns URL publik file yang di-upload
 */
export const uploadToSupabase = async (
    file: Express.Multer.File,
    folder: string = 'general'
): Promise<string> => {
    const fileExt = file.originalname.split('.').pop() || 'jpg';
    const fileName = `${folder}/${uuidv4()}.${fileExt}`;

    const { error } = await supabase.storage
        .from(config.supabase.bucket)
        .upload(fileName, file.buffer, {
            contentType: file.mimetype,
            upsert: false,
        });

    if (error) {
        throw new Error(`Upload gagal: ${error.message}`);
    }

    const { data: urlData } = supabase.storage
        .from(config.supabase.bucket)
        .getPublicUrl(fileName);

    return urlData.publicUrl;
};

/**
 * Hapus file dari Supabase Storage berdasarkan URL
 */
export const deleteFromSupabase = async (fileUrl: string): Promise<void> => {
    try {
        // Extract path dari URL publik Supabase
        const bucketPath = `${config.supabase.bucket}/`;
        const idx = fileUrl.indexOf(bucketPath);
        if (idx === -1) return;

        const filePath = fileUrl.substring(idx + bucketPath.length);
        await supabase.storage.from(config.supabase.bucket).remove([filePath]);
    } catch {
        // Gagal hapus file tidak fatal
        console.warn('Warning: gagal menghapus file dari Supabase Storage');
    }
};
