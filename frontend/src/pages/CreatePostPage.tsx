import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { useMutation } from '@tanstack/react-query';
import { postApi } from '../services';
import toast from 'react-hot-toast';
import { X, Plus, Loader2 } from 'lucide-react';
import { uploadMultipleImages } from '../utils/uploadToSupabase';

interface CreatePostData {
  type: 'JUAL' | 'CARI';
  title: string;
  description: string;
  category: string;
  price?: string;
  originalPrice?: string;
  condition?: 'BARU' | 'BEKAS_LAYAK' | 'BEKAS_RUSAK';
  location?: string;
  isNegotiable: boolean;
}

export default function CreatePostPage() {
  const navigate = useNavigate();
  const [images, setImages] = useState<string[]>([]);
  const [isUploading, setIsUploading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
  } = useForm<CreatePostData>({
    defaultValues: {
      type: 'JUAL',
      isNegotiable: false,
    },
  });

  const type = watch('type');

  const createMutation = useMutation({
    mutationFn: (data: any) => postApi.create(data),
    onSuccess: () => {
      toast.success('Post created successfully!');
      navigate('/');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to create post');
    },
  });

  const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length + images.length > 5) {
      toast.error('Maksimal 5 foto');
      return;
    }

    setIsUploading(true);
    try {
      const urls = await uploadMultipleImages(files, 'posts');
      setImages((prev) => [...prev, ...urls]);
      toast.success(`${files.length} foto berhasil diupload`);
    } catch (error: any) {
      toast.error(error.message || 'Gagal upload foto. Cek koneksi Supabase.');
    } finally {
      setIsUploading(false);
    }
  };

  const removeImage = (index: number) => {
    setImages((prev: string[]) => prev.filter((_: string, i: number) => i !== index));
  };

  const onSubmit = (data: CreatePostData) => {
    const postData = {
      ...data,
      price: data.price ? Number(data.price) : undefined,
      originalPrice: data.originalPrice ? Number(data.originalPrice) : undefined,
      images,
    };

    createMutation.mutate(postData);
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8">
      <div className="max-w-2xl mx-auto px-4">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
            Buat Postingan Baru
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Jual barang atau cari barang yang kamu butuhkan
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {/* Type Selection */}
          <div className="flex bg-gray-100 dark:bg-gray-800 p-1 rounded-xl mb-6">
            <label
              className={`flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-lg font-medium transition-all cursor-pointer ${type === 'JUAL'
                ? 'bg-white dark:bg-gray-700 text-primary-600 shadow-sm'
                : 'text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'
                }`}
            >
              <span className="text-xl">📢</span> Dijual
              <input type="radio" value="JUAL" {...register('type')} className="hidden" />
            </label>
            <label
              className={`flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-lg font-medium transition-all cursor-pointer ${type === 'CARI'
                ? 'bg-white dark:bg-gray-700 text-blue-600 shadow-sm'
                : 'text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'
                }`}
            >
              <span className="text-xl">🔍</span> Dicari
              <input type="radio" value="CARI" {...register('type')} className="hidden" />
            </label>
          </div>

          {/* Title */}
          <div className="card p-4">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Judul
            </label>
            <input
              type="text"
              {...register('title', {
                required: 'Judul wajib diisi',
                maxLength: { value: 200, message: 'Maksimal 200 karakter' },
              })}
              className="input-field"
              placeholder="Contoh: Laptop ThinkPad T480, Buku Pemrograman Web, dll"
            />
            {errors.title && (
              <p className="mt-1 text-sm text-red-600">{errors.title.message}</p>
            )}
          </div>

          {/* Description */}
          <div className="card p-4">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Deskripsi
            </label>
            <textarea
              {...register('description', {
                required: 'Deskripsi wajib diisi',
                minLength: { value: 20, message: 'Minimal 20 karakter' },
              })}
              className="input-field min-h-[150px]"
              placeholder="Jelaskan kondisi barang, spesifikasi, kelengkapan, dll"
            />
            {errors.description && (
              <p className="mt-1 text-sm text-red-600">{errors.description.message}</p>
            )}
          </div>

          {/* Category */}
          <div className="card p-4">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Kategori
            </label>
            <select
              {...register('category', { required: 'Kategori wajib dipilih' })}
              className="input-field"
            >
              <option value="">Pilih Kategori</option>
              <option value="Elektronik">Elektronik</option>
              <option value="Buku & Materi Kuliah">Buku & Materi Kuliah</option>
              <option value="Fashion">Fashion</option>
              <option value="Kendaraan">Kendaraan</option>
              <option value="Makanan & Minuman">Makanan & Minuman</option>
              <option value="Jasa">Jasa</option>
              <option value="Lainnya">Lainnya</option>
            </select>
            {errors.category && (
              <p className="mt-1 text-sm text-red-600">{errors.category.message}</p>
            )}
          </div>

          {/* Price & Original Price */}
          <div className="card p-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  {type === 'JUAL' ? 'Harga (Rp)' : 'Budget (Rp)'}
                </label>
                <input
                  type="number"
                  {...register('price')}
                  className="input-field"
                  placeholder={type === 'JUAL' ? 'Contoh: 100000' : 'Contoh Budget: 150000'}
                />
              </div>
              {type === 'JUAL' && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Harga Coret (Opsional)
                  </label>
                  <input
                    type="number"
                    {...register('originalPrice')}
                    className="input-field"
                    placeholder="Contoh: 150000"
                  />
                </div>
              )}
            </div>

            <div className="mt-4">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  {...register('isNegotiable')}
                  className="w-4 h-4 text-primary-600 rounded focus:ring-primary-500"
                />
                <span className="text-sm text-gray-700 dark:text-gray-300">
                  {type === 'JUAL' ? 'Harga bisa dinegosiasi' : 'Budget bersifat fleksibel'}
                </span>
              </label>
            </div>
          </div>

          {/* Condition */}
          <div className="card p-4">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
              {type === 'JUAL' ? 'Kondisi Barang' : 'Preferensi Kondisi (Opsional)'}
            </label>
            <div className="grid grid-cols-3 gap-3">
              {[
                { value: 'BARU', label: 'Baru', icon: '✨' },
                { value: 'BEKAS_LAYAK', label: 'Bekas Layak', icon: '✓' },
                { value: 'BEKAS_RUSAK', label: 'Bekas Rusak', icon: '⚠' },
              ].map((item) => (
                <label key={item.value} className="relative cursor-pointer">
                  <input
                    type="radio"
                    value={item.value}
                    {...register('condition')}
                    className="sr-only peer"
                  />
                  <div className="text-center py-3 px-2 rounded-lg border-2 border-gray-200 dark:border-gray-700 peer-checked:border-primary-600 peer-checked:bg-primary-50 dark:peer-checked:bg-primary-900/20 transition-all">
                    <div className="text-xl mb-1">{item.icon}</div>
                    <div className="text-sm font-medium text-gray-900 dark:text-white">
                      {item.label}
                    </div>
                  </div>
                </label>
              ))}
            </div>
          </div>

          {/* Location */}
          <div className="card p-4">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Lokasi (Opsional)
            </label>
            <input
              type="text"
              {...register('location')}
              className="input-field"
              placeholder="Contoh: Depok, Jakarta, Bandung"
            />
          </div>

          {/* Images */}
          <div className="card p-4">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
              Foto Produk (Maksimal 5)
            </label>
            <div className="grid grid-cols-5 gap-2">
              {images.map((img, idx) => (
                <div key={idx} className="relative aspect-square">
                  <img src={img} alt="" className="w-full h-full object-cover rounded-lg" />
                  <button
                    type="button"
                    onClick={() => removeImage(idx)}
                    className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full p-1 hover:bg-red-600"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ))}
              {images.length < 5 && (
                <label className={`aspect-square border-2 border-dashed rounded-lg flex items-center justify-center cursor-pointer transition-colors ${isUploading ? 'border-primary-400 bg-primary-50 dark:bg-primary-900/10 cursor-wait' : 'border-gray-300 dark:border-gray-600 hover:border-primary-600'
                  }`}>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleImageChange}
                    className="hidden"
                    disabled={isUploading}
                  />
                  <div className="text-center">
                    {isUploading ? (
                      <Loader2 className="w-6 h-6 mx-auto text-primary-500 animate-spin" />
                    ) : (
                      <Plus className="w-6 h-6 mx-auto text-gray-400" />
                    )}
                    <span className="text-xs text-gray-500 dark:text-gray-400">
                      {isUploading ? 'Uploading...' : 'Tambah'}
                    </span>
                  </div>
                </label>
              )}
            </div>
          </div>

          {/* Submit */}
          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="flex-1 btn-outline"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={createMutation.isPending || isUploading}
              className="flex-1 btn-primary disabled:opacity-50"
            >
              {createMutation.isPending ? 'Posting...' : isUploading ? 'Uploading foto...' : 'Posting Sekarang'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
