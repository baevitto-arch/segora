import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShoppingBag, MessageSquare, Flame, Shield, ChevronRight, Check } from 'lucide-react';

const slides = [
    {
        id: 0,
        image: '/onboarding_hero.png',
        badge: '🎓 Untuk Mahasiswa Indonesia',
        title: 'Selamat Datang di Segora!',
        subtitle: 'Segar Campus Marketplace',
        description:
            'Platform jual beli khusus mahasiswa Indonesia. Jual barang yang sudah tidak terpakai, cari kebutuhan kuliah, semua dari kampus ke kampus!',
        accent: 'from-purple-600 to-blue-600',
        features: [],
    },
    {
        id: 1,
        image: '/onboarding_feed.png',
        badge: '🛒 Marketplace',
        title: 'Jual & Cari Barang',
        subtitle: 'Mudah dan Tepercaya',
        description:
            'Posting iklan buku kuliah, elektronik, fashion, dan ribuan kategori lainnya. Atau temukan barang yang kamu cari dari sesama mahasiswa.',
        accent: 'from-indigo-600 to-purple-600',
        features: [
            { icon: ShoppingBag, label: 'Post JUAL & CARI' },
            { icon: Check, label: 'Filter kategori & kondisi' },
            { icon: Check, label: 'Foto langsung dari kamera' },
        ],
    },
    {
        id: 2,
        image: '/onboarding_chat.png',
        badge: '💬 Chat Real-time',
        title: 'Negosiasi Langsung',
        subtitle: 'Chat Aman & Cepat',
        description:
            'Hubungi penjual langsung melalui fitur chat real-time. Negosiasi harga, tanya kondisi barang, dan atur transaksi—semua dalam satu platform.',
        accent: 'from-blue-600 to-cyan-600',
        features: [
            { icon: MessageSquare, label: 'Chat real-time dengan WebSocket' },
            { icon: Check, label: 'Kirim foto & media' },
            { icon: Check, label: 'Sistem transaksi terproteksi' },
        ],
    },
    {
        id: 3,
        image: '/onboarding_trending.png',
        badge: '🔥 Fitur Unggulan',
        title: 'Lebih dari Sekedar Jual Beli',
        subtitle: 'Fitur Lengkap untuk Mahasiswa',
        description:
            'Temukan trending produk kampusmu, Flash Sale eksklusif, sistem review dan rating penjual, serta panel admin untuk keamanan platform.',
        accent: 'from-orange-500 to-purple-600',
        features: [
            { icon: Flame, label: 'Trending & Flash Sale' },
            { icon: Shield, label: 'Akun terverifikasi & aman' },
            { icon: Check, label: 'Notifikasi real-time' },
        ],
    },
];

const STORAGE_KEY = 'segora_onboarding_done';

export default function OnboardingPage() {
    const [current, setCurrent] = useState(0);
    const [animating, setAnimating] = useState(false);
    const navigate = useNavigate();

    const slide = slides[current];
    const isLast = current === slides.length - 1;

    const goTo = (index: number) => {
        if (animating) return;
        setAnimating(true);
        setTimeout(() => {
            setCurrent(index);
            setAnimating(false);
        }, 200);
    };

    const handleNext = () => {
        if (isLast) {
            finish();
        } else {
            goTo(current + 1);
        }
    };

    const finish = () => {
        localStorage.setItem(STORAGE_KEY, 'true');
        navigate('/login');
    };

    // Auto-progress dot indicators keyboard nav
    useEffect(() => {
        const handler = (e: KeyboardEvent) => {
            if (e.key === 'ArrowRight' || e.key === 'Enter') handleNext();
            if (e.key === 'ArrowLeft' && current > 0) goTo(current - 1);
        };
        window.addEventListener('keydown', handler);
        return () => window.removeEventListener('keydown', handler);
    }, [current]);

    return (
        <div className={`min-h-screen bg-gradient-to-br ${slide.accent} flex flex-col transition-all duration-500`}>
            {/* Skip button */}
            <div className="flex justify-end p-6">
                <button
                    onClick={finish}
                    className="text-white/70 hover:text-white text-sm font-medium transition-colors px-3 py-1.5 rounded-full hover:bg-white/10"
                >
                    Lewati
                </button>
            </div>

            {/* Content */}
            <div
                className={`flex-1 flex flex-col items-center justify-center px-6 transition-opacity duration-200 ${animating ? 'opacity-0' : 'opacity-100'}`}
            >
                {/* Illustration */}
                <div className="w-full max-w-sm mb-8">
                    <div className="relative">
                        {/* Glow effect behind image */}
                        <div className="absolute inset-0 rounded-3xl bg-white/10 blur-2xl scale-95" />
                        <img
                            src={slide.image}
                            alt={slide.title}
                            className="relative w-full h-64 object-cover rounded-3xl shadow-2xl"
                            onError={(e) => {
                                // Fallback to emoji illustration if image fails
                                const el = e.currentTarget;
                                el.style.display = 'none';
                            }}
                        />
                        {/* Emoji fallback */}
                        <div className="hidden w-full h-64 rounded-3xl bg-white/10 items-center justify-center text-8xl">
                            {current === 0 ? '🎓' : current === 1 ? '🛒' : current === 2 ? '💬' : '🔥'}
                        </div>
                    </div>
                </div>

                {/* Badge */}
                <div className="mb-4">
                    <span className="bg-white/20 backdrop-blur-sm text-white text-xs font-semibold px-3 py-1.5 rounded-full">
                        {slide.badge}
                    </span>
                </div>

                {/* Title */}
                <h1 className="text-3xl font-bold text-white text-center mb-1">
                    {slide.title}
                </h1>
                <p className="text-white/60 font-medium text-center mb-4">{slide.subtitle}</p>

                {/* Description */}
                <p className="text-white/80 text-center text-sm leading-relaxed max-w-sm mb-6">
                    {slide.description}
                </p>

                {/* Feature list */}
                {slide.features.length > 0 && (
                    <div className="w-full max-w-sm space-y-2 mb-6">
                        {slide.features.map((feat, i) => (
                            <div
                                key={i}
                                className="flex items-center gap-3 bg-white/10 backdrop-blur-sm rounded-xl px-4 py-3"
                            >
                                <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center flex-shrink-0">
                                    <feat.icon className="w-4 h-4 text-white" />
                                </div>
                                <span className="text-white text-sm font-medium">{feat.label}</span>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Bottom controls */}
            <div className="px-6 pb-10 flex flex-col items-center gap-6">
                {/* Dot indicators */}
                <div className="flex items-center gap-2">
                    {slides.map((_, i) => (
                        <button
                            key={i}
                            onClick={() => goTo(i)}
                            className={`rounded-full transition-all duration-300 ${i === current
                                    ? 'w-8 h-2.5 bg-white'
                                    : 'w-2.5 h-2.5 bg-white/30 hover:bg-white/50'
                                }`}
                        />
                    ))}
                </div>

                {/* Next / Get Started button */}
                <button
                    onClick={handleNext}
                    className="w-full max-w-sm bg-white text-gray-900 font-bold py-4 rounded-2xl flex items-center justify-center gap-2 shadow-xl hover:shadow-2xl active:scale-95 transition-all duration-200"
                >
                    {isLast ? (
                        <>
                            <span>Mulai Sekarang 🚀</span>
                        </>
                    ) : (
                        <>
                            <span>Selanjutnya</span>
                            <ChevronRight className="w-5 h-5" />
                        </>
                    )}
                </button>

                {/* Already have account */}
                {isLast && (
                    <button
                        onClick={finish}
                        className="text-white/70 hover:text-white text-sm transition-colors"
                    >
                        Sudah punya akun? Masuk
                    </button>
                )}
            </div>
        </div>
    );
}
