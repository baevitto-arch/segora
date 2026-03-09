import { PrismaClient, CampusType } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

// Data kampus Indonesia (PTN, PTS, Kedinasan populer)
const campuses = [
  // PTN - Universitas Indonesia
  { name: 'Universitas Indonesia', type: CampusType.PTN, city: 'Depok', province: 'Jawa Barat', website: 'https://www.ui.ac.id' },
  { name: 'Universitas Gadjah Mada', type: CampusType.PTN, city: 'Yogyakarta', province: 'DI Yogyakarta', website: 'https://ugm.ac.id' },
  { name: 'Institut Teknologi Bandung', type: CampusType.PTN, city: 'Bandung', province: 'Jawa Barat', website: 'https://www.itb.ac.id' },
  { name: 'Institut Pertanian Bogor', type: CampusType.PTN, city: 'Bogor', province: 'Jawa Barat', website: 'https://www.ipb.ac.id' },
  { name: 'Universitas Airlangga', type: CampusType.PTN, city: 'Surabaya', province: 'Jawa Timur', website: 'https://www.unair.ac.id' },
  { name: 'Universitas Diponegoro', type: CampusType.PTN, city: 'Semarang', province: 'Jawa Tengah', website: 'https://www.undip.ac.id' },
  { name: 'Universitas Brawijaya', type: CampusType.PTN, city: 'Malang', province: 'Jawa Timur', website: 'https://ub.ac.id' },
  { name: 'Universitas Padjadjaran', type: CampusType.PTN, city: 'Bandung', province: 'Jawa Barat', website: 'https://www.unpad.ac.id' },
  { name: 'Universitas Sebelas Maret', type: CampusType.PTN, city: 'Surakarta', province: 'Jawa Tengah', website: 'https://uns.ac.id' },
  { name: 'Universitas Hasanuddin', type: CampusType.PTN, city: 'Makassar', province: 'Sulawesi Selatan', website: 'https://unhas.ac.id' },
  { name: 'Universitas Sumatera Utara', type: CampusType.PTN, city: 'Medan', province: 'Sumatera Utara', website: 'https://usu.ac.id' },
  { name: 'Universitas Andalas', type: CampusType.PTN, city: 'Padang', province: 'Sumatera Barat', website: 'https://www.unand.ac.id' },
  { name: 'Universitas Sriwijaya', type: CampusType.PTN, city: 'Palembang', province: 'Sumatera Selatan', website: 'https://unsri.ac.id' },
  { name: 'Universitas Udayana', type: CampusType.PTN, city: 'Denpasar', province: 'Bali', website: 'https://www.unud.ac.id' },
  { name: 'Universitas Mataram', type: CampusType.PTN, city: 'Mataram', province: 'Nusa Tenggara Barat', website: 'https://unram.ac.id' },
  { name: 'Universitas Tanjungpura', type: CampusType.PTN, city: 'Pontianak', province: 'Kalimantan Barat', website: 'https://untan.ac.id' },
  { name: 'Universitas Lambung Mangkurat', type: CampusType.PTN, city: 'Banjarmasin', province: 'Kalimantan Selatan', website: 'https://ulm.ac.id' },
  { name: 'Universitas Sam Ratulangi', type: CampusType.PTN, city: 'Manado', province: 'Sulawesi Utara', website: 'https://unsrat.ac.id' },
  { name: 'Universitas Riau', type: CampusType.PTN, city: 'Pekanbaru', province: 'Riau', website: 'https://www.unri.ac.id' },
  { name: 'Universitas Jambi', type: CampusType.PTN, city: 'Jambi', province: 'Jambi', website: 'https://unja.ac.id' },
  
  // PTN - Universitas Negeri
  { name: 'Universitas Negeri Jakarta', type: CampusType.PTN, city: 'Jakarta', province: 'DKI Jakarta', website: 'https://www.unj.ac.id' },
  { name: 'Universitas Negeri Yogyakarta', type: CampusType.PTN, city: 'Yogyakarta', province: 'DI Yogyakarta', website: 'https://www.uny.ac.id' },
  { name: 'Universitas Negeri Semarang', type: CampusType.PTN, city: 'Semarang', province: 'Jawa Tengah', website: 'https://www.unnes.ac.id' },
  { name: 'Universitas Negeri Malang', type: CampusType.PTN, city: 'Malang', province: 'Jawa Timur', website: 'https://www.um.ac.id' },
  { name: 'Universitas Negeri Padang', type: CampusType.PTN, city: 'Padang', province: 'Sumatera Barat', website: 'https://www.unp.ac.id' },
  { name: 'Universitas Negeri Makassar', type: CampusType.PTN, city: 'Makassar', province: 'Sulawesi Selatan', website: 'https://www.unm.ac.id' },
  
  // PTN - UIN/IAIN
  { name: 'UIN Syarif Hidayatullah Jakarta', type: CampusType.PTN, city: 'Tangerang Selatan', province: 'Banten', website: 'https://www.uinjkt.ac.id' },
  { name: 'UIN Sunan Kalijaga Yogyakarta', type: CampusType.PTN, city: 'Yogyakarta', province: 'DI Yogyakarta', website: 'https://uin-suka.ac.id' },
  { name: 'UIN Sunan Ampel Surabaya', type: CampusType.PTN, city: 'Surabaya', province: 'Jawa Timur', website: 'https://www.uinsby.ac.id' },
  { name: 'UIN Bandung', type: CampusType.PTN, city: 'Bandung', province: 'Jawa Barat', website: 'https://uinsgd.ac.id' },
  
  // Politeknik Negeri
  { name: 'Politeknik Negeri Jakarta', type: CampusType.POLITEKNIK, city: 'Depok', province: 'Jawa Barat', website: 'https://www.pnj.ac.id' },
  { name: 'Politeknik Negeri Bandung', type: CampusType.POLITEKNIK, city: 'Bandung', province: 'Jawa Barat', website: 'https://www.polban.ac.id' },
  { name: 'Politeknik Negeri Semarang', type: CampusType.POLITEKNIK, city: 'Semarang', province: 'Jawa Tengah', website: 'https://www.polines.ac.id' },
  { name: 'Politeknik Negeri Malang', type: CampusType.POLITEKNIK, city: 'Malang', province: 'Jawa Timur', website: 'https://www.polinema.ac.id' },
  { name: 'Politeknik Elektronika Negeri Surabaya', type: CampusType.POLITEKNIK, city: 'Surabaya', province: 'Jawa Timur', website: 'https://www.pens.ac.id' },
  
  // Kampus Kedinasan
  { name: 'Sekolah Tinggi Akuntansi Negara (STAN)', type: CampusType.KEDINASAN, city: 'Tangerang Selatan', province: 'Banten', website: 'https://www.stan.ac.id' },
  { name: 'Sekolah Tinggi Ilmu Statistik (STIS)', type: CampusType.KEDINASAN, city: 'Jakarta', province: 'DKI Jakarta', website: 'https://www.stis.ac.id' },
  { name: 'Akademi Militer (Akmil)', type: CampusType.KEDINASAN, city: 'Magelang', province: 'Jawa Tengah', website: 'https://akmil-tni-ad.mil.id' },
  { name: 'Akademi Angkatan Laut (AAL)', type: CampusType.KEDINASAN, city: 'Surabaya', province: 'Jawa Timur', website: 'https://aal.ac.id' },
  { name: 'Akademi Angkatan Udara (AAU)', type: CampusType.KEDINASAN, city: 'Yogyakarta', province: 'DI Yogyakarta', website: 'https://aau.ac.id' },
  { name: 'Sekolah Tinggi Ilmu Administrasi Negara (STIANN)', type: CampusType.KEDINASAN, city: 'Jakarta', province: 'DKI Jakarta', website: 'https://stiann.ac.id' },
  { name: 'Politeknik Siber dan Sandi Negara (Poltek SSN)', type: CampusType.KEDINASAN, city: 'Jakarta', province: 'DKI Jakarta', website: 'https://poltekssn.ac.id' },
  { name: 'Sekolah Tinggi Transportasi Darat (STTD)', type: CampusType.KEDINASAN, city: 'Bekasi', province: 'Jawa Barat', website: 'https://sttd.ac.id' },
  { name: 'Politeknik Transportasi Darat Indonesia (PTDI)', type: CampusType.KEDINASAN, city: 'Tegal', province: 'Jawa Tengah', website: 'https://ptdi.ac.id' },
  { name: 'Sekolah Tinggi Penerbangan Indonesia (STPI)', type: CampusType.KEDINASAN, city: 'Curug', province: 'Banten', website: 'https://stpi-curug.ac.id' },
  
  // PTS Populer
  { name: 'Universitas Telkom', type: CampusType.PTS, city: 'Bandung', province: 'Jawa Barat', website: 'https://www.telkomuniversity.ac.id' },
  { name: 'Universitas Bina Nusantara', type: CampusType.PTS, city: 'Jakarta', province: 'DKI Jakarta', website: 'https://binus.ac.id' },
  { name: 'Universitas Atma Jaya Yogyakarta', type: CampusType.PTS, city: 'Yogyakarta', province: 'DI Yogyakarta', website: 'https://uajy.ac.id' },
  { name: 'Universitas Sanata Dharma', type: CampusType.PTS, city: 'Yogyakarta', province: 'DI Yogyakarta', website: 'https://usd.ac.id' },
  { name: 'Universitas Muhammadiyah Yogyakarta', type: CampusType.PTS, city: 'Yogyakarta', province: 'DI Yogyakarta', website: 'https://umy.ac.id' },
  { name: 'Universitas Islam Indonesia', type: CampusType.PTS, city: 'Yogyakarta', province: 'DI Yogyakarta', website: 'https://www.uii.ac.id' },
  { name: 'Universitas Kristen Satya Wacana', type: CampusType.PTS, city: 'Salatiga', province: 'Jawa Tengah', website: 'https://uksw.edu' },
  { name: 'Universitas Soegijapranata', type: CampusType.PTS, city: 'Semarang', province: 'Jawa Tengah', website: 'https://unika.ac.id' },
  { name: 'Universitas Muhammadiyah Surakarta', type: CampusType.PTS, city: 'Surakarta', province: 'Jawa Tengah', website: 'https://ums.ac.id' },
  { name: 'Universitas Sebelas Maret', type: CampusType.PTS, city: 'Surakarta', province: 'Jawa Tengah', website: 'https://uns.ac.id' },
  { name: 'Universitas Trisakti', type: CampusType.PTS, city: 'Jakarta', province: 'DKI Jakarta', website: 'https://trisakti.ac.id' },
  { name: 'Universitas Tarumanagara', type: CampusType.PTS, city: 'Jakarta', province: 'DKI Jakarta', website: 'https://www.untar.ac.id' },
  { name: 'Universitas Pelita Harapan', type: CampusType.PTS, city: 'Tangerang', province: 'Banten', website: 'https://www.uph.edu' },
  { name: 'Universitas Katolik Parahyangan', type: CampusType.PTS, city: 'Bandung', province: 'Jawa Barat', website: 'https://unpar.ac.id' },
  { name: 'Universitas Kristen Maranatha', type: CampusType.PTS, city: 'Bandung', province: 'Jawa Barat', website: 'https://www.maranatha.edu' },
  { name: 'Institut Teknologi Sepuluh Nopember', type: CampusType.PTS, city: 'Surabaya', province: 'Jawa Timur', website: 'https://www.its.ac.id' },
  { name: 'Universitas Petra', type: CampusType.PTS, city: 'Surabaya', province: 'Jawa Timur', website: 'https://www.petra.ac.id' },
  { name: 'Universitas Katolik Widya Mandala', type: CampusType.PTS, city: 'Surabaya', province: 'Jawa Timur', website: 'https://www.ukwm.ac.id' },
  { name: 'Universitas Mercu Buana', type: CampusType.PTS, city: 'Jakarta', province: 'DKI Jakarta', website: 'https://www.mercubuana.ac.id' },
  { name: 'Universitas Gunadarma', type: CampusType.PTS, city: 'Depok', province: 'Jawa Barat', website: 'https://gunadarma.ac.id' },
  { name: 'Universitas Pancasila', type: CampusType.PTS, city: 'Jakarta', province: 'DKI Jakarta', website: 'https://univpancasila.ac.id' },
  { name: 'Universitas Negeri Surabaya', type: CampusType.PTS, city: 'Surabaya', province: 'Jawa Timur', website: 'https://www.unesa.ac.id' },
];

async function main() {
  console.log('🌱 Starting seed...');

  // Delete existing data
  console.log('🗑️  Cleaning up existing data...');
  await prisma.trendingSearch.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.review.deleteMany();
  await prisma.transaction.deleteMany();
  await prisma.message.deleteMany();
  await prisma.chatRoomParticipant.deleteMany();
  await prisma.chatRoom.deleteMany();
  await prisma.flashSaleParticipation.deleteMany();
  await prisma.flashSale.deleteMany();
  await prisma.report.deleteMany();
  await prisma.savedPost.deleteMany();
  await prisma.like.deleteMany();
  await prisma.comment.deleteMany();
  await prisma.post.deleteMany();
  await prisma.campusAdmin.deleteMany();
  await prisma.user.deleteMany();
  await prisma.campus.deleteMany();

  console.log('✅ Cleanup complete');

  // Seed campuses
  console.log('🏫 Seeding campuses...');
  const createdCampuses = [];
  
  for (const campusData of campuses) {
    const campus = await prisma.campus.upsert({
      where: {
        name_city: {
          name: campusData.name,
          city: campusData.city,
        },
      },
      update: campusData,
      create: campusData,
    });
    createdCampuses.push(campus);
    console.log(`   ✓ ${campus.name} (${campus.city})`);
  }

  console.log(`✅ Created ${createdCampuses.length} campuses`);

  // Create a demo user for testing
  console.log('👤 Creating demo user...');
  const hashedPassword = await bcrypt.hash('password123', 10);
  
  const demoUser = await prisma.user.create({
    data: {
      email: 'demo@segora.com',
      password: hashedPassword,
      fullName: 'Demo User',
      phone: '081234567890',
      campusId: createdCampuses[0].id, // UI
      isSeller: true,
      isVerified: true,
      verifiedBadge: 'student',
      bio: 'Mahasiswa UI yang senang jual beli online',
    },
  });

  console.log(`✅ Demo user created: ${demoUser.email} (password: password123)`);

  // Create sample posts
  console.log('📝 Creating sample posts...');
  
  const samplePosts = [
    {
      type: 'JUAL',
      title: 'Buku Pemrograman Web - Like New',
      description: 'Buku pemrograman web lengkap dengan CD. Kondisi masih seperti baru, tidak ada coretan. Cocok untuk belajar web development.',
      category: 'Buku & Materi Kuliah',
      price: 75000,
      originalPrice: 150000,
      condition: 'BEKAS_LAYAK',
      isNegotiable: true,
    },
    {
      type: 'JUAL',
      title: 'Kalkulator Scientific Casio',
      description: 'Kalkulator scientific Casio fx-991EX. Fungsi normal semua, lengkap dengan dus dan buku manual.',
      category: 'Elektronik',
      price: 200000,
      originalPrice: 350000,
      condition: 'BEKAS_LAYAK',
      isNegotiable: true,
    },
    {
      type: 'CARI',
      title: 'Dicari Laptop Bekas untuk Kuliah',
      description: 'Dicari laptop bekas untuk kebutuhan kuliah. Budget 3-4 juta. Minimal i3 gen 8, RAM 8GB. Preferensi ThinkPad atau Dell Latitude.',
      category: 'Elektronik',
      price: 4000000,
      isNegotiable: true,
    },
    {
      type: 'JUAL',
      title: 'Sepatu Canvas Converse Original',
      description: 'Sepatu Converse original, ukuran 42. Dipakai beberapa kali saja, kondisi 95%. Alasan jual kekecilan.',
      category: 'Fashion',
      price: 450000,
      originalPrice: 800000,
      condition: 'BEKAS_LAYAK',
      isNegotiable: false,
    },
    {
      type: 'JUAL',
      title: 'Modul Praktikum Algoritma',
      description: 'Modul praktikum algoritma dan pemrograman lengkap. Masih berlaku untuk kurikulum sekarang.',
      category: 'Buku & Materi Kuliah',
      price: 50000,
      condition: 'BEKAS_LAYAK',
      isNegotiable: false,
    },
  ];

  for (const postData of samplePosts) {
    await prisma.post.create({
      data: {
        ...postData,
        userId: demoUser.id,
        campusId: createdCampuses[0].id,
        location: 'Depok',
        images: [],
      },
    });
  }

  console.log('✅ Sample posts created');

  console.log('\n🎉 Seed completed successfully!');
  console.log('\n📊 Summary:');
  console.log(`   - ${createdCampuses.length} campuses`);
  console.log(`   - 1 demo user (demo@segora.com / password123)`);
  console.log(`   - ${samplePosts.length} sample posts`);
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
