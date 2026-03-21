import { PrismaClient, CampusType } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

// Data kampus Indonesia Komprehensif (PTN, PTS, Kedinasan)
const campuses = [
  // PTN - Top Tier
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
  { name: 'Universitas Lampung', type: CampusType.PTN, city: 'Bandar Lampung', province: 'Lampung', website: 'https://unila.ac.id' },
  { name: 'Universitas Bengkulu', type: CampusType.PTN, city: 'Bengkulu', province: 'Bengkulu', website: 'https://unib.ac.id' },
  { name: 'Universitas Syiah Kuala', type: CampusType.PTN, city: 'Banda Aceh', province: 'Aceh', website: 'https://unsyiah.ac.id' },
  { name: 'Universitas Mulawarman', type: CampusType.PTN, city: 'Samarinda', province: 'Kalimantan Timur', website: 'https://unmul.ac.id' },
  { name: 'Universitas Pattimura', type: CampusType.PTN, city: 'Ambon', province: 'Maluku', website: 'https://unpatti.ac.id' },
  { name: 'Universitas Cenderawasih', type: CampusType.PTN, city: 'Jayapura', province: 'Papua', website: 'https://uncen.ac.id' },
  { name: 'Universitas Jenderal Soedirman', type: CampusType.PTN, city: 'Purwokerto', province: 'Jawa Tengah', website: 'https://unsoed.ac.id' },
  { name: 'Universitas Trunojoyo', type: CampusType.PTN, city: 'Bangkalan', province: 'Jawa Timur', website: 'https://trunojoyo.ac.id' },
  { name: 'Universitas Sultan Ageng Tirtayasa', type: CampusType.PTN, city: 'Serang', province: 'Banten', website: 'https://untirta.ac.id' },
  { name: 'Universitas Singaperbangsa Karawang', type: CampusType.PTN, city: 'Karawang', province: 'Jawa Barat', website: 'https://unsika.ac.id' },
  { name: 'Universitas Malikussaleh', type: CampusType.PTN, city: 'Lhokseumawe', province: 'Aceh', website: 'https://unimal.ac.id' },

  // PTN - Universitas Negeri (LPTK)
  { name: 'Universitas Negeri Jakarta', type: CampusType.PTN, city: 'Jakarta', province: 'DKI Jakarta', website: 'https://www.unj.ac.id' },
  { name: 'Universitas Negeri Yogyakarta', type: CampusType.PTN, city: 'Yogyakarta', province: 'DI Yogyakarta', website: 'https://www.uny.ac.id' },
  { name: 'Universitas Negeri Semarang', type: CampusType.PTN, city: 'Semarang', province: 'Jawa Tengah', website: 'https://www.unnes.ac.id' },
  { name: 'Universitas Negeri Malang', type: CampusType.PTN, city: 'Malang', province: 'Jawa Timur', website: 'https://www.um.ac.id' },
  { name: 'Universitas Negeri Padang', type: CampusType.PTN, city: 'Padang', province: 'Sumatera Barat', website: 'https://www.unp.ac.id' },
  { name: 'Universitas Negeri Makassar', type: CampusType.PTN, city: 'Makassar', province: 'Sulawesi Selatan', website: 'https://www.unm.ac.id' },
  { name: 'Universitas Negeri Surabaya', type: CampusType.PTN, city: 'Surabaya', province: 'Jawa Timur', website: 'https://www.unesa.ac.id' },
  { name: 'Universitas Negeri Medan', type: CampusType.PTN, city: 'Medan', province: 'Sumatera Utara', website: 'https://www.unimed.ac.id' },
  { name: 'Universitas Negeri Gorontalo', type: CampusType.PTN, city: 'Gorontalo', province: 'Gorontalo', website: 'https://www.ung.ac.id' },
  { name: 'Universitas Negeri Manado', type: CampusType.PTN, city: 'Tondano', province: 'Sulawesi Utara', website: 'https://www.unima.ac.id' },

  // PTN - UIN/IAIN
  { name: 'UIN Syarif Hidayatullah Jakarta', type: CampusType.PTN, city: 'Tangerang Selatan', province: 'Banten', website: 'https://www.uinjkt.ac.id' },
  { name: 'UIN Sunan Kalijaga Yogyakarta', type: CampusType.PTN, city: 'Yogyakarta', province: 'DI Yogyakarta', website: 'https://uin-suka.ac.id' },
  { name: 'UIN Sunan Ampel Surabaya', type: CampusType.PTN, city: 'Surabaya', province: 'Jawa Timur', website: 'https://www.uinsby.ac.id' },
  { name: 'UIN Sunan Gunung Djati Bandung', type: CampusType.PTN, city: 'Bandung', province: 'Jawa Barat', website: 'https://uinsgd.ac.id' },
  { name: 'UIN Alauddin Makassar', type: CampusType.PTN, city: 'Makassar', province: 'Sulawesi Selatan', website: 'https://uin-alauddin.ac.id' },
  { name: 'UIN Walisongo Semarang', type: CampusType.PTN, city: 'Semarang', province: 'Jawa Tengah', website: 'https://walisongo.ac.id' },
  { name: 'UIN Ar-Raniry Banda Aceh', type: CampusType.PTN, city: 'Banda Aceh', province: 'Aceh', website: 'https://ar-raniry.ac.id' },
  { name: 'UIN Maulana Malik Ibrahim Malang', type: CampusType.PTN, city: 'Malang', province: 'Jawa Timur', website: 'https://uin-malang.ac.id' },

  // Politeknik Negeri
  { name: 'Politeknik Negeri Jakarta', type: CampusType.POLITEKNIK, city: 'Depok', province: 'Jawa Barat', website: 'https://www.pnj.ac.id' },
  { name: 'Politeknik Negeri Bandung', type: CampusType.POLITEKNIK, city: 'Bandung', province: 'Jawa Barat', website: 'https://www.polban.ac.id' },
  { name: 'Politeknik Negeri Semarang', type: CampusType.POLITEKNIK, city: 'Semarang', province: 'Jawa Tengah', website: 'https://www.polines.ac.id' },
  { name: 'Politeknik Negeri Malang', type: CampusType.POLITEKNIK, city: 'Malang', province: 'Jawa Timur', website: 'https://www.polinema.ac.id' },
  { name: 'Politeknik Elektronika Negeri Surabaya', type: CampusType.POLITEKNIK, city: 'Surabaya', province: 'Jawa Timur', website: 'https://www.pens.ac.id' },
  { name: 'Politeknik Negeri Sriwijaya', type: CampusType.POLITEKNIK, city: 'Palembang', province: 'Sumatera Selatan', website: 'https://www.polsri.ac.id' },
  { name: 'Politeknik Negeri Medan', type: CampusType.POLITEKNIK, city: 'Medan', province: 'Sumatera Utara', website: 'https://www.polmed.ac.id' },
  { name: 'Politeknik Negeri Pontianak', type: CampusType.POLITEKNIK, city: 'Pontianak', province: 'Kalimantan Barat', website: 'https://www.polnep.ac.id' },

  // Sekolah Kedinasan
  { name: 'PKN STAN', type: CampusType.KEDINASAN, city: 'Tangerang Selatan', province: 'Banten', website: 'https://www.stan.ac.id' },
  { name: 'Politeknik Statistika STIS', type: CampusType.KEDINASAN, city: 'Jakarta', province: 'DKI Jakarta', website: 'https://www.stis.ac.id' },
  { name: 'Institut Pemerintahan Dalam Negeri (IPDN)', type: CampusType.KEDINASAN, city: 'Sumedang', province: 'Jawa Barat', website: 'https://ipdn.ac.id' },
  { name: 'Sekolah Tinggi Intelijen Negara (STIN)', type: CampusType.KEDINASAN, city: 'Bogor', province: 'Jawa Barat', website: 'https://stin.ac.id' },
  { name: 'STMKG', type: CampusType.KEDINASAN, city: 'Tangerang Selatan', province: 'Banten', website: 'https://stmkg.ac.id' },
  { name: 'Politeknik Siber dan Sandi Negara (Poltek SSN)', type: CampusType.KEDINASAN, city: 'Bogor', province: 'Jawa Barat', website: 'https://poltekssn.ac.id' },
  { name: 'Politeknik Ilmu Pemasyarakatan (Poltekip)', type: CampusType.KEDINASAN, city: 'Depok', province: 'Jawa Barat', website: 'https://poltekip.ac.id' },
  { name: 'Politeknik Imigrasi (Poltekim)', type: CampusType.KEDINASAN, city: 'Depok', province: 'Jawa Barat', website: 'https://poltekim.ac.id' },
  { name: 'Akademi Militer (Akmil)', type: CampusType.KEDINASAN, city: 'Magelang', province: 'Jawa Tengah', website: 'https://akmil.ac.id' },
  { name: 'Akademi Kepolisian (Akpol)', type: CampusType.KEDINASAN, city: 'Semarang', province: 'Jawa Tengah', website: 'https://akpol.ac.id' },
  { name: 'Akademi Angkatan Laut (AAL)', type: CampusType.KEDINASAN, city: 'Surabaya', province: 'Jawa Timur', website: 'https://aal.ac.id' },
  { name: 'Akademi Angkatan Udara (AAU)', type: CampusType.KEDINASAN, city: 'Yogyakarta', province: 'DI Yogyakarta', website: 'https://aau.ac.id' },
  { name: 'Poltekkes Kemenkes Jakarta I', type: CampusType.KEDINASAN, city: 'Jakarta', province: 'DKI Jakarta', website: 'https://poltekkesjakarta1.ac.id' },
  { name: 'Poltekkes Kemenkes Bandung', type: CampusType.KEDINASAN, city: 'Bandung', province: 'Jawa Barat', website: 'https://poltekkesbandung.ac.id' },

  // PTS Populer
  { name: 'Universitas Telkom', type: CampusType.PTS, city: 'Bandung', province: 'Jawa Barat', website: 'https://www.telkomuniversity.ac.id' },
  { name: 'Bina Nusantara University (BINUS)', type: CampusType.PTS, city: 'Jakarta', province: 'DKI Jakarta', website: 'https://binus.ac.id' },
  { name: 'Universitas Islam Indonesia (UII)', type: CampusType.PTS, city: 'Yogyakarta', province: 'DI Yogyakarta', website: 'https://www.uii.ac.id' },
  { name: 'Universitas Muhammadiyah Yogyakarta (UMY)', type: CampusType.PTS, city: 'Yogyakarta', province: 'DI Yogyakarta', website: 'https://umy.ac.id' },
  { name: 'Universitas Muhammadiyah Malang (UMM)', type: CampusType.PTS, city: 'Malang', province: 'Jawa Timur', website: 'https://umm.ac.id' },
  { name: 'Universitas Muhammadiyah Surakarta (UMS)', type: CampusType.PTS, city: 'Surakarta', province: 'Jawa Tengah', website: 'https://ums.ac.id' },
  { name: 'Universitas Trisakti', type: CampusType.PTS, city: 'Jakarta', province: 'DKI Jakarta', website: 'https://trisakti.ac.id' },
  { name: 'Universitas Tarumanagara', type: CampusType.PTS, city: 'Jakarta', province: 'DKI Jakarta', website: 'https://untar.ac.id' },
  { name: 'Universitas Pelita Harapan (UPH)', type: CampusType.PTS, city: 'Tangerang', province: 'Banten', website: 'https://uph.edu' },
  { name: 'Universitas Katolik Parahyangan', type: CampusType.PTS, city: 'Bandung', province: 'Jawa Barat', website: 'https://unpar.ac.id' },
  { name: 'Universitas Katolik Indonesia Atma Jaya', type: CampusType.PTS, city: 'Jakarta', province: 'DKI Jakarta', website: 'https://atmajaya.ac.id' },
  { name: 'Universitas Atma Jaya Yogyakarta', type: CampusType.PTS, city: 'Yogyakarta', province: 'DI Yogyakarta', website: 'https://uajy.ac.id' },
  { name: 'Universitas Pasundan (UNPAS)', type: CampusType.PTS, city: 'Bandung', province: 'Jawa Barat', website: 'https://unpas.ac.id' },
  { name: 'Universitas Islam Bandung (Unisba)', type: CampusType.PTS, city: 'Bandung', province: 'Jawa Barat', website: 'https://unisba.ac.id' },
  { name: 'Universitas Kristen Petra', type: CampusType.PTS, city: 'Surabaya', province: 'Jawa Timur', website: 'https://petra.ac.id' },
  { name: 'Universitas Gunadarma', type: CampusType.PTS, city: 'Depok', province: 'Jawa Barat', website: 'https://gunadarma.ac.id' },
  { name: 'Universitas Mercu Buana', type: CampusType.PTS, city: 'Jakarta', province: 'DKI Jakarta', website: 'https://mercubuana.ac.id' },
  { name: 'Universitas Ahmad Dahlan (UAD)', type: CampusType.PTS, city: 'Yogyakarta', province: 'DI Yogyakarta', website: 'https://uad.ac.id' },
  { name: 'Universitas Dian Nuswantoro (UDINUS)', type: CampusType.PTS, city: 'Semarang', province: 'Jawa Tengah', website: 'https://dinus.ac.id' },
  { name: 'Universitas Sanata Dharma', type: CampusType.PTS, city: 'Yogyakarta', province: 'DI Yogyakarta', website: 'https://usd.ac.id' },
  { name: 'Universitas Islam Sultan Agung (Unissula)', type: CampusType.PTS, city: 'Semarang', province: 'Jawa Tengah', website: 'https://unissula.ac.id' },
  { name: 'Universitas Ciputra', type: CampusType.PTS, city: 'Surabaya', province: 'Jawa Timur', website: 'https://uc.ac.id' },
  { name: 'LSPR Communication & Business Institute', type: CampusType.PTS, city: 'Jakarta', province: 'DKI Jakarta', website: 'https://lspr.edu' },
  { name: 'Universitas Islam Negeri (UIN) Raden Fatah', type: CampusType.PTN, city: 'Palembang', province: 'Sumatera Selatan', website: 'https://radenfatah.ac.id' },
  { name: 'Universitas Islam Negeri (UIN) Sultan Syarif Kasim', type: CampusType.PTN, city: 'Pekanbaru', province: 'Riau', website: 'https://uin-suska.ac.id' },
  { name: 'Universitas Islam Negeri (UIN) Imam Bonjol', type: CampusType.PTN, city: 'Padang', province: 'Sumatera Barat', website: 'https://uinib.ac.id' },
  { name: 'Universitas Negeri Papua', type: CampusType.PTN, city: 'Manokwari', province: 'Papua Barat', website: 'https://unipa.ac.id' },
  { name: 'Universitas Borneo Tarakan', type: CampusType.PTN, city: 'Tarakan', province: 'Kalimantan Utara', website: 'https://ubt.ac.id' },
  { name: 'Universitas Maritim Raja Ali Haji', type: CampusType.PTN, city: 'Tanjungpinang', province: 'Kepulauan Riau', website: 'https://umrah.ac.id' },
  { name: 'Universitas Bangka Belitung', type: CampusType.PTN, city: 'Pangkalpinang', province: 'Bangka Belitung', website: 'https://ubb.ac.id' },
  { name: 'Universitas Teuku Umar', type: CampusType.PTN, city: 'Meulaboh', province: 'Aceh', website: 'https://utu.ac.id' },
  { name: 'Universitas Samudra', type: CampusType.PTN, city: 'Langsa', province: 'Aceh', website: 'https://unsam.ac.id' },
  { name: 'Universitas Siliwangi', type: CampusType.PTN, city: 'Tasikmalaya', province: 'Jawa Barat', website: 'https://unsil.ac.id' },
  { name: 'Universitas Tidar', type: CampusType.PTN, city: 'Magelang', province: 'Jawa Tengah', website: 'https://untidar.ac.id' },
  { name: 'Universitas Pembangunan Nasional "Veteran" Jakarta', type: CampusType.PTN, city: 'Jakarta', province: 'DKI Jakarta', website: 'https://upnvj.ac.id' },
  { name: 'Universitas Pembangunan Nasional "Veteran" Yogyakarta', type: CampusType.PTN, city: 'Yogyakarta', province: 'DI Yogyakarta', website: 'https://upnyk.ac.id' },
  { name: 'Universitas Pembangunan Nasional "Veteran" Jawa Timur', type: CampusType.PTN, city: 'Surabaya', province: 'Jawa Timur', website: 'https://upnjatim.ac.id' },

  // PTS Tambahan
  { name: 'Universitas Muhammadiyah Jakarta (UMJ)', type: CampusType.PTS, city: 'Jakarta', province: 'DKI Jakarta', website: 'https://umj.ac.id' },
  { name: 'Universitas Muhammadiyah Prof. DR. HAMKA (UHAMKA)', type: CampusType.PTS, city: 'Jakarta', province: 'DKI Jakarta', website: 'https://uhamka.ac.id' },
  { name: 'Universitas Islam Bandung (Unisba)', type: CampusType.PTS, city: 'Bandung', province: 'Jawa Barat', website: 'https://unisba.ac.id' },
  { name: 'Universitas Islam Nusantara (Uninus)', type: CampusType.PTS, city: 'Bandung', province: 'Jawa Barat', website: 'https://uninus.ac.id' },
  { name: 'Universitas Jenderal Achmad Yani (Unjani)', type: CampusType.PTS, city: 'Cimahi', province: 'Jawa Barat', website: 'https://unjani.ac.id' },
  { name: 'Universitas Komputer Indonesia (Unikom)', type: CampusType.PTS, city: 'Bandung', province: 'Jawa Barat', website: 'https://unikom.ac.id' },
  { name: 'Universitas Kristen Maranatha', type: CampusType.PTS, city: 'Bandung', province: 'Jawa Barat', website: 'https://maranatha.edu' },
  { name: 'Universitas Langlangbuana', type: CampusType.PTS, city: 'Bandung', province: 'Jawa Barat', website: 'https://unla.ac.id' },
  { name: 'Universitas Widyatama', type: CampusType.PTS, city: 'Bandung', province: 'Jawa Barat', website: 'https://widyatama.ac.id' },
  { name: 'Universitas Islam Indonesia', type: CampusType.PTS, city: 'Yogyakarta', province: 'DI Yogyakarta', website: 'https://uii.ac.id' },
  { name: 'Universitas Janabadra', type: CampusType.PTS, city: 'Yogyakarta', province: 'DI Yogyakarta', website: 'https://janabadra.ac.id' },
  { name: 'Universitas Kristen Duta Wacana', type: CampusType.PTS, city: 'Yogyakarta', province: 'DI Yogyakarta', website: 'https://ukdw.ac.id' },
  { name: 'Universitas PGRI Yogyakarta', type: CampusType.PTS, city: 'Yogyakarta', province: 'DI Yogyakarta', website: 'https://upy.ac.id' },
  { name: 'Universitas Sarjanawiyata Tamansiswa', type: CampusType.PTS, city: 'Yogyakarta', province: 'DI Yogyakarta', website: 'https://ustjogja.ac.id' },
  { name: 'Universitas Teknologi Yogyakarta', type: CampusType.PTS, city: 'Yogyakarta', province: 'DI Yogyakarta', website: 'https://uty.ac.id' },
  { name: 'Universitas Islam Malang (Unisma)', type: CampusType.PTS, city: 'Malang', province: 'Jawa Timur', website: 'https://unisma.ac.id' },
  { name: 'Universitas Merdeka Malang (Unmer)', type: CampusType.PTS, city: 'Malang', province: 'Jawa Timur', website: 'https://unmer.ac.id' },
  { name: 'Universitas Widya Gama Malang', type: CampusType.PTS, city: 'Malang', province: 'Jawa Timur', website: 'https://widyagama.ac.id' },
  { name: 'Universitas 17 Agustus 1945 Surabaya', type: CampusType.PTS, city: 'Surabaya', province: 'Jawa Timur', website: 'https://untag-sby.ac.id' },
  { name: 'Universitas Surabaya (Ubaya)', type: CampusType.PTS, city: 'Surabaya', province: 'Jawa Timur', website: 'https://ubaya.ac.id' },
  { name: 'Universitas Wijaya Kusuma Surabaya', type: CampusType.PTS, city: 'Surabaya', province: 'Jawa Timur', website: 'https://uwks.ac.id' },

  // Kedinasan Tambahan
  { name: 'Politeknik Keimigrasian (Poltekim)', type: CampusType.KEDINASAN, city: 'Depok', province: 'Jawa Barat', website: 'https://poltekim.ac.id' },
  { name: 'Politeknik Ilmu Pemasyarakatan (Poltekip)', type: CampusType.KEDINASAN, city: 'Depok', province: 'Jawa Barat', website: 'https://poltekip.ac.id' },
  { name: 'STIP Jakarta', type: CampusType.KEDINASAN, city: 'Jakarta', province: 'DKI Jakarta', website: 'https://stipjakarta.ac.id' },
  { name: 'Politeknik Perkeretaapian Indonesia (PPI)', type: CampusType.KEDINASAN, city: 'Madiun', province: 'Jawa Timur', website: 'https://ppi.ac.id' },
  { name: 'Politeknik Transportasi Darat Indonesia (PTDI-STTD)', type: CampusType.KEDINASAN, city: 'Bekasi', province: 'Jawa Barat', website: 'https://ptdisttd.ac.id' },
  { name: 'Politeknik Pelayaran Surabaya', type: CampusType.KEDINASAN, city: 'Surabaya', province: 'Jawa Timur', website: 'https://poltekpel-sby.ac.id' },
  { name: 'Politeknik Penerbangan Surabaya', type: CampusType.KEDINASAN, city: 'Surabaya', province: 'Jawa Timur', website: 'https://poltekbangsby.ac.id' },

  // Kalimantan
  { name: 'Universitas Balikpapan', type: CampusType.PTS, city: 'Balikpapan', province: 'Kalimantan Timur', website: 'https://uniba-bpn.ac.id' },
  { name: 'Universitas Muhammadiyah Kalimantan Timur', type: CampusType.PTS, city: 'Samarinda', province: 'Kalimantan Timur', website: 'https://umkt.ac.id' },
  { name: 'Universitas Muhammadiyah Palangkaraya', type: CampusType.PTS, city: 'Palangkaraya', province: 'Kalimantan Tengah', website: 'https://umpalangkaraya.ac.id' },
  { name: 'Universitas Palangka Raya', type: CampusType.PTN, city: 'Palangkaraya', province: 'Kalimantan Tengah', website: 'https://upr.ac.id' },
  { name: 'Politeknik Negeri Balikpapan', type: CampusType.POLITEKNIK, city: 'Balikpapan', province: 'Kalimantan Timur', website: 'https://poltekba.ac.id' },
  { name: 'Politeknik Negeri Samarinda', type: CampusType.POLITEKNIK, city: 'Samarinda', province: 'Kalimantan Timur', website: 'https://polnes.ac.id' },
  { name: 'Politeknik Negeri Banjarmasin', type: CampusType.POLITEKNIK, city: 'Banjarmasin', province: 'Kalimantan Selatan', website: 'https://poliban.ac.id' },

  // Sulawesi
  { name: 'Universitas Tadulako', type: CampusType.PTN, city: 'Palu', province: 'Sulawesi Tengah', website: 'https://untad.ac.id' },
  { name: 'Universitas Halu Oleo', type: CampusType.PTN, city: 'Kendari', province: 'Sulawesi Tenggara', website: 'https://uho.ac.id' },
  { name: 'Universitas Negeri Manado', type: CampusType.PTN, city: 'Tondano', province: 'Sulawesi Utara', website: 'https://unima.ac.id' },
  { name: 'Universitas Muhammadiyah Makassar', type: CampusType.PTS, city: 'Makassar', province: 'Sulawesi Selatan', website: 'https://unismuh.ac.id' },
  { name: 'Universitas Muslim Indonesia (UMI)', type: CampusType.PTS, city: 'Makassar', province: 'Sulawesi Selatan', website: 'https://umi.ac.id' },
  { name: 'Universitas Kristen Indonesia Tomohon', type: CampusType.PTS, city: 'Tomohon', province: 'Sulawesi Utara', website: 'https://ukit.ac.id' },
  { name: 'Universitas Bosowa', type: CampusType.PTS, city: 'Makassar', province: 'Sulawesi Selatan', website: 'https://universitasbosowa.ac.id' },

  // Bali & Nusa Tenggara
  { name: 'Universitas Pendidikan Ganesha', type: CampusType.PTN, city: 'Singaraja', province: 'Bali', website: 'https://undiksha.ac.id' },
  { name: 'Universitas Mahasaraswati Denpasar', type: CampusType.PTS, city: 'Denpasar', province: 'Bali', website: 'https://unmas.ac.id' },
  { name: 'Universitas Warmadewa', type: CampusType.PTS, city: 'Denpasar', province: 'Bali', website: 'https://warmadewa.ac.id' },
  { name: 'Universitas Nusa Cendana', type: CampusType.PTN, city: 'Kupang', province: 'Nusa Tenggara Timur', website: 'https://undana.ac.id' },
  { name: 'Universitas Flores', type: CampusType.PTS, city: 'Ende', province: 'Nusa Tenggara Timur', website: 'https://uniflor.ac.id' },
  { name: 'Universitas Katolik Widya Mandira', type: CampusType.PTS, city: 'Kupang', province: 'Nusa Tenggara Timur', website: 'https://unwira.ac.id' },

  // Maluku & Papua
  { name: 'Universitas Khairun', type: CampusType.PTN, city: 'Ternate', province: 'Maluku Utara', website: 'https://unkhair.ac.id' },
  { name: 'Universitas Muhammadiyah Maluku Utara', type: CampusType.PTS, city: 'Ternate', province: 'Maluku Utara', website: 'https://ummu.ac.id' },
  { name: 'Universitas Muhammadiyah Sorong', type: CampusType.PTS, city: 'Sorong', province: 'Papua Barat', website: 'https://umsorong.ac.id' },
  { name: 'Universitas Musamus Merauke', type: CampusType.PTN, city: 'Merauke', province: 'Papua Selatan', website: 'https://unmus.ac.id' },
  { name: 'Universitas Sains dan Teknologi Jayapura', type: CampusType.PTS, city: 'Jayapura', province: 'Papua', website: 'https://ustj.ac.id' },

  // Java Additional PTS
  { name: 'Universitas Muhammadiyah Semarang', type: CampusType.PTS, city: 'Semarang', province: 'Jawa Tengah', website: 'https://unimus.ac.id' },
  { name: 'Universitas Muhammadiyah Purwokerto', type: CampusType.PTS, city: 'Purwokerto', province: 'Jawa Tengah', website: 'https://ump.ac.id' },
  { name: 'Universitas Muhammadiyah Gresik', type: CampusType.PTS, city: 'Gresik', province: 'Jawa Timur', website: 'https://umg.ac.id' },
  { name: 'Universitas Muhammadiyah Jember', type: CampusType.PTS, city: 'Jember', province: 'Jawa Timur', website: 'https://unmuhjember.ac.id' },
  { name: 'Universitas Muhammadiyah Ponorogo', type: CampusType.PTS, city: 'Ponorogo', province: 'Jawa Timur', website: 'https://umpo.ac.id' },
  { name: 'Universitas Islam Sultan Agung (Unissula)', type: CampusType.PTS, city: 'Semarang', province: 'Jawa Tengah', website: 'https://unissula.ac.id' },
  { name: 'Universitas Kristen Krida Wacana (UKRIDA)', type: CampusType.PTS, city: 'Jakarta', province: 'DKI Jakarta', website: 'https://ukrida.ac.id' },
  { name: 'Universitas Katolik Indonesia Atma Jaya', type: CampusType.PTS, city: 'Jakarta', province: 'DKI Jakarta', website: 'https://atmajaya.ac.id' },
  { name: 'Universitas Mercu Buana Yogyakarta', type: CampusType.PTS, city: 'Yogyakarta', province: 'DI Yogyakarta', website: 'https://mercubuana-yogya.ac.id' },
  { name: 'Universitas Amikom Yogyakarta', type: CampusType.PTS, city: 'Yogyakarta', province: 'DI Yogyakarta', website: 'https://amikom.ac.id' },
  { name: 'Universitas Muhammadiyah Sidoarjo', type: CampusType.PTS, city: 'Sidoarjo', province: 'Jawa Timur', website: 'https://umsida.ac.id' },
  { name: 'Universitas Islam Majapahit', type: CampusType.PTS, city: 'Mojokerto', province: 'Jawa Timur', website: 'https://unim.ac.id' },
  { name: 'Universitas Islam Syekh-Yusuf', type: CampusType.PTS, city: 'Tangerang', province: 'Banten', website: 'https://unis.ac.id' },
  { name: 'Universitas Pamulang (UNPAM)', type: CampusType.PTS, city: 'Tangerang Selatan', province: 'Banten', website: 'https://unpam.ac.id' },
  { name: 'Universitas Swiss German (SGU)', type: CampusType.PTS, city: 'Tangerang', province: 'Banten', website: 'https://sgu.ac.id' },
  { name: 'Universitas Multimedia Nusantara (UMN)', type: CampusType.PTS, city: 'Tangerang', province: 'Banten', website: 'https://umn.ac.id' },
  { name: 'Universitas Matana', type: CampusType.PTS, city: 'Tangerang', province: 'Banten', website: 'https://matanauniversity.ac.id' },
  { name: 'Universitas Buddhi Dharma', type: CampusType.PTS, city: 'Tangerang', province: 'Banten', website: 'https://ubd.ac.id' },
  { name: 'Universitas Raharja', type: CampusType.PTS, city: 'Tangerang', province: 'Banten', website: 'https://raharja.ac.id' },
  { name: 'Universitas Islam Lamongan (Unisla)', type: CampusType.PTS, city: 'Lamongan', province: 'Jawa Timur', website: 'https://unisla.ac.id' },
  { name: 'Universitas Islam Kadiri', type: CampusType.PTS, city: 'Kediri', province: 'Jawa Timur', website: 'https://uniska-kediri.ac.id' },
  { name: 'Universitas Islam Madura', type: CampusType.PTS, city: 'Pamekasan', province: 'Jawa Timur', website: 'https://uim.ac.id' },

  // Sumatra Additional
  { name: 'Universitas Muhammadiyah Sumatera Utara (UMSU)', type: CampusType.PTS, city: 'Medan', province: 'Sumatera Utara', website: 'https://umsu.ac.id' },
  { name: 'Universitas Muhammadiyah Sumatera Barat (UMSB)', type: CampusType.PTS, city: 'Padang', province: 'Sumatera Barat', website: 'https://umsb.ac.id' },
  { name: 'Universitas Muhammadiyah Riau (UMRI)', type: CampusType.PTS, city: 'Pekanbaru', province: 'Riau', website: 'https://umri.ac.id' },
  { name: 'Universitas Muhammadiyah Palembang', type: CampusType.PTS, city: 'Palembang', province: 'Sumatera Selatan', website: 'https://um-palembang.ac.id' },
  { name: 'Universitas Muhammadiyah Lampung', type: CampusType.PTS, city: 'Bandar Lampung', province: 'Lampung', website: 'https://uml.ac.id' },
  { name: 'Universitas Islam Riau (UIR)', type: CampusType.PTS, city: 'Pekanbaru', province: 'Riau', website: 'https://uir.ac.id' },
  { name: 'Universitas Islam Sumatera Utara (UISU)', type: CampusType.PTS, city: 'Medan', province: 'Sumatera Utara', website: 'https://uisu.ac.id' },
  { name: 'Universitas HKBP Nommensen', type: CampusType.PTS, city: 'Medan', province: 'Sumatera Utara', website: 'https://uhn.ac.id' },
  { name: 'Universitas Prima Indonesia', type: CampusType.PTS, city: 'Medan', province: 'Sumatera Utara', website: 'https://unprimdn.ac.id' },
  { name: 'Universitas Potensi Utama', type: CampusType.PTS, city: 'Medan', province: 'Sumatera Utara', website: 'https://potensi-utama.ac.id' },
  { name: 'Universitas Methodist Indonesia', type: CampusType.PTS, city: 'Medan', province: 'Sumatera Utara', website: 'https://umi.ac.id' },

  // Kedinasan Additional Round 3
  { name: 'Politeknik Energi dan Mineral Akamigas', type: CampusType.KEDINASAN, city: 'Blora', province: 'Jawa Tengah', website: 'https://akamigas.ac.id' },
  { name: 'Politeknik STTT Bandung', type: CampusType.KEDINASAN, city: 'Bandung', province: 'Jawa Barat', website: 'https://stttbandung.ac.id' },
  { name: 'Politeknik ATK Yogyakarta', type: CampusType.KEDINASAN, city: 'Yogyakarta', province: 'DI Yogyakarta', website: 'https://atk.ac.id' },
  { name: 'Politeknik APP Jakarta', type: CampusType.KEDINASAN, city: 'Jakarta', province: 'DKI Jakarta', website: 'https://poltekapp.ac.id' },
  { name: 'Politeknik AKA Bogor', type: CampusType.KEDINASAN, city: 'Bogor', province: 'Jawa Barat', website: 'https://aka.ac.id' },
  { name: 'Politeknik ATI Makassar', type: CampusType.KEDINASAN, city: 'Makassar', province: 'Sulawesi Selatan', website: 'https://atim.ac.id' },
  { name: 'Politeknik ATI Padang', type: CampusType.KEDINASAN, city: 'Padang', province: 'Sumatera Barat', website: 'https://atipadang.ac.id' },
];

async function main() {
  console.log('🌱 Starting additive seed...');

  // Note: deleteMany() removed to prevent data loss.
  // Script will only add new campuses and keep existing data intact.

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

  // Create a demo user for testing only if it doesn't exist
  const existingDemoUser = await prisma.user.findUnique({
    where: { email: 'demo@segora.com' },
  });

  let demoUser = existingDemoUser;

  if (!existingDemoUser) {
    console.log('👤 Creating demo user...');
    const hashedPassword = await bcrypt.hash('password123', 10);

    demoUser = await prisma.user.create({
      data: {
        email: 'demo@segora.com',
        password: hashedPassword,
        fullName: 'Demo User',
        phone: '081234567890',
        campusId: createdCampuses[0].id, // UI
        isVerified: true,
        verifiedBadge: 'student',
        bio: 'Mahasiswa UI yang senang jual beli online',
      },
    });
    console.log(`✅ Demo user created: ${demoUser.email} (password: password123)`);

    // Create sample posts
    console.log('📝 Creating sample posts...');
    const samplePosts: any[] = [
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
  } else {
    console.log('👤 Demo user already exists, skipping user and post creation');
  }

  console.log('\n🎉 Seed completed successfully!');
  console.log('\n📊 Summary:');
  console.log(`   - ${createdCampuses.length} campuses`);
  if (!existingDemoUser) {
    console.log(`   - 1 demo user (demo@segora.com / password123)`);
    console.log(`   - 5 sample posts`);
  } else {
    console.log(`   - Existing data preserved`);
  }
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
