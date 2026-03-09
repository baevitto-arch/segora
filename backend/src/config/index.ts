export const config = {
  env: process.env.NODE_ENV || 'development',
  port: parseInt(process.env.PORT || '5000', 10),
  
  jwt: {
    secret: process.env.JWT_SECRET || (() => {
      if (process.env.NODE_ENV === 'production') {
        throw new Error('JWT_SECRET harus di-set di environment production!');
      }
      return 'dev-only-secret-change-in-production';
    })(),
    // PENTING: expiresIn harus berupa string seperti '7d', '24h', '30m'
    // Jangan gunakan parseInt() karena parseInt('7d') = 7 (7 detik!)
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  },
  
  database: {
    url: process.env.DATABASE_URL || '',
  },
  
  frontend: {
    url: process.env.FRONTEND_URL || 'http://localhost:5173',
  },
  
  supabase: {
    url: process.env.SUPABASE_URL || '',
    anonKey: process.env.SUPABASE_ANON_KEY || '',
    bucket: process.env.SUPABASE_BUCKET || 'segora-uploads',
  },
  
  upload: {
    maxSize: parseInt(process.env.MAX_FILE_SIZE || '5242880', 10),
  },
};

export default config;
