import React, { useState, useEffect, useRef } from 'react';
import confetti from 'canvas-confetti';
import { 
  X, 
  Sparkles, 
  Heart, 
  Send, 
  Volume2, 
  VolumeX, 
  Share2, 
  Check, 
  Flame,
  Calendar,
  Gift
} from 'lucide-react';

interface DiwaliWishModalProps {
  forceOpen?: boolean;
  onClose?: () => void;
}

interface WishItem {
  id: string;
  name: string;
  role?: string;
  message: string;
  emoji: string;
  timestamp: string;
}

// Validity deadline: Live up to 20/11/2026 (November 20, 2026, 23:59:59)
const EXPIRATION_DATE = new Date('2026-11-20T23:59:59');

const INITIAL_WISHES: WishItem[] = [
  {
    id: 'dw-1',
    name: 'Board of Directors',
    role: 'Samnvya IMS Private Limited',
    message: 'शुभ दीपावली! May the divine aura of thousands of lamps bring boundless radiance, technological triumphs, and golden prosperity to your esteemed enterprise and family.',
    emoji: '🪔',
    timestamp: 'Just now'
  },
  {
    id: 'dw-2',
    name: 'Research & Cloud Engineering Guild',
    role: 'Samnvya Core Tech',
    message: 'Happy Deepavali! Lighting up the Direct Digital World with high-speed innovation, unbreakable trust, and festive joy for every student, institution, and partner.',
    emoji: '🎆',
    timestamp: '1 hour ago'
  },
  {
    id: 'dw-3',
    name: 'Institutional Partners & Academic Patrons',
    role: 'Jaipur & Pan-India',
    message: 'Wishing Samnvya IMS and all our visionary collaborators a happy, safe, and blissful Diwali filled with Maa Lakshmi and Lord Ganesha’s supreme blessings!',
    emoji: '🪙',
    timestamp: 'Today'
  }
];

const DIWALI_EMOJIS = ['🪔', '✨', '🎆', '🎇', '🪷', '🪙', '🍬', '🙏'];

export function DiwaliWishModal({ forceOpen, onClose }: DiwaliWishModalProps) {
  // Check if current date is within the live window up to 20/11/2026
  const isWithinValidityPeriod = () => {
    return new Date().getTime() <= EXPIRATION_DATE.getTime();
  };

  const [isOpen, setIsOpen] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [wishes, setWishes] = useState<WishItem[]>(INITIAL_WISHES);
  const [senderName, setSenderName] = useState('');
  const [senderRole, setSenderRole] = useState('');
  const [customWish, setCustomWish] = useState('');
  const [selectedEmoji, setSelectedEmoji] = useState('🪔');
  const [copiedGreeting, setCopiedGreeting] = useState(false);
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [brandColorIndex, setBrandColorIndex] = useState(0);

  // Personalized Card Generator
  const [recipientName, setRecipientName] = useState('');
  const [customizedCardActive, setCustomizedCardActive] = useState(false);

  // Interactive Diyas (5 diyas)
  const [diyasLit, setDiyasLit] = useState<boolean[]>([true, true, true, false, false]);
  const [totalDiyasCount, setTotalDiyasCount] = useState(2548);

  const audioCtxRef = useRef<AudioContext | null>(null);

  const BRIGHT_FESTIVE_COLORS = [
    '#FFD700', // Deep Gold
    '#FFA500', // Marigold Amber
    '#FF4500', // Vermilion Red
    '#00F5FF', // Festive Cyan
    '#39FF14', // Vibrant Green
    '#FF69B4', // Lotus Pink
    '#FFF8DC', // Silk Cream
    '#FFD700'  // Gold
  ];

  // Rotate brand text shimmer
  useEffect(() => {
    const timer = setInterval(() => {
      setBrandColorIndex((prev) => (prev + 1) % BRIGHT_FESTIVE_COLORS.length);
    }, 2200);
    return () => clearInterval(timer);
  }, [BRIGHT_FESTIVE_COLORS.length]);

  // Handle initial auto-popup on site load
  useEffect(() => {
    if (!isWithinValidityPeriod()) {
      return;
    }

    if (forceOpen) {
      setIsOpen(true);
      triggerFestiveFireworks();
      return;
    }

    // Auto popup on entry: check if dismissed in current tab session
    const hasSeen = sessionStorage.getItem('samnvya_diwali_seen');
    if (!hasSeen) {
      const showTimer = setTimeout(() => {
        setIsOpen(true);
        triggerFestiveFireworks();
      }, 700);
      return () => clearTimeout(showTimer);
    }
  }, [forceOpen]);

  // Festive golden sparklers & fireworks confetti launcher
  const triggerFestiveFireworks = () => {
    try {
      // Golden Diya fountain
      confetti({
        particleCount: 75,
        spread: 80,
        origin: { y: 0.65 },
        colors: ['#FFD700', '#FFA500', '#FF4500', '#FF1493', '#00F5FF', '#FFF8DC']
      });

      // Left sparkler
      setTimeout(() => {
        confetti({
          particleCount: 45,
          angle: 60,
          spread: 60,
          origin: { x: 0.1, y: 0.6 },
          colors: ['#FFD700', '#FF8C00', '#FF4500', '#FFFFFF']
        });
      }, 250);

      // Right sparkler
      setTimeout(() => {
        confetti({
          particleCount: 45,
          angle: 120,
          spread: 60,
          origin: { x: 0.9, y: 0.6 },
          colors: ['#FFA500', '#39FF14', '#FF1493', '#FFD700']
        });
      }, 450);
    } catch {
      // Confetti fallback gracefully handled
    }
  };

  // Harmonious temple bell / celebratory Indian chime using Web Audio API
  const playDiwaliChime = () => {
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;

      if (!audioCtxRef.current) {
        audioCtxRef.current = new AudioCtx();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') {
        ctx.resume();
      }

      // Traditional Indian raga notes (Bhopali / Bilawal pentatonic chime: Sa, Ga, Pa, Dha, Sa')
      const frequencies = [440.00, 554.37, 659.25, 830.61, 880.00];
      frequencies.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, ctx.currentTime + idx * 0.14);

        gain.gain.setValueAtTime(0, ctx.currentTime + idx * 0.14);
        gain.gain.linearRampToValueAtTime(0.25, ctx.currentTime + idx * 0.14 + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + idx * 0.14 + 1.2);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(ctx.currentTime + idx * 0.14);
        osc.stop(ctx.currentTime + idx * 0.14 + 1.25);
      });
    } catch {
      // Audio fallback safely ignored
    }
  };

  const handleToggleSound = () => {
    const nextState = !soundEnabled;
    setSoundEnabled(nextState);
    if (nextState) {
      playDiwaliChime();
    }
  };

  const handleLightDiya = (index: number) => {
    const updated = [...diyasLit];
    updated[index] = !updated[index];
    setDiyasLit(updated);

    if (updated[index]) {
      setTotalDiyasCount((prev) => prev + 1);
      triggerFestiveFireworks();
      if (soundEnabled) {
        playDiwaliChime();
      }
    }
  };

  const handleLightAllDiyas = () => {
    setDiyasLit([true, true, true, true, true]);
    setTotalDiyasCount((prev) => prev + 5);
    triggerFestiveFireworks();
    if (soundEnabled) {
      playDiwaliChime();
    }
  };

  const handleDismiss = () => {
    sessionStorage.setItem('samnvya_diwali_seen', 'true');
    setIsOpen(false);
    if (onClose) onClose();
  };

  const handleReopen = () => {
    setIsOpen(true);
    triggerFestiveFireworks();
    if (soundEnabled) {
      playDiwaliChime();
    }
  };

  const handleSendWish = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customWish.trim()) return;

    const newWishItem: WishItem = {
      id: `dw-${Date.now()}`,
      name: senderName.trim() || 'Well-Wisher',
      role: senderRole.trim() || 'Devoted Visitor',
      message: customWish.trim(),
      emoji: selectedEmoji,
      timestamp: 'Just now'
    };

    setWishes([newWishItem, ...wishes]);
    setCustomWish('');
    setSenderName('');
    setSenderRole('');
    setHasSubmitted(true);
    triggerFestiveFireworks();
    if (soundEnabled) {
      playDiwaliChime();
    }

    setTimeout(() => setHasSubmitted(false), 4000);
  };

  const handleShare = () => {
    const nameText = recipientName.trim() ? ` to ${recipientName.trim()}` : '';
    const shareText = `🪔 Happy Diwali 2026${nameText}! Wishing you radiant health, peace, and golden prosperity. Celebrate Deepavali with SAMNVYA IMS – The Direct Digital World: ${window.location.origin}`;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(shareText);
      setCopiedGreeting(true);
      setTimeout(() => setCopiedGreeting(false), 3000);
    }
  };

  const handleWhatsAppShare = () => {
    const nameText = recipientName.trim() ? ` to dear *${recipientName.trim()}*` : '';
    const shareMessage = `🪔✨ *HAPPY DIWALI & SHUBH DEEPAVALI 2026* ✨🪔\n\nWishing heartfelt festive greetings${nameText} from *SAMNVYA IMS PRIVATE LIMITED*!\n\nMay this holy festival of lights illuminate your life with infinite joy, good health, and boundless business & digital prosperity.\n\n🌟 View & Light your Diya on the Official Samnvya Digital Card:\n${window.location.origin}\n\n_(Valid & Celebrating up to 20/11/2026)_`;
    const shareUrl = `https://api.whatsapp.com/send?text=${encodeURIComponent(shareMessage)}`;
    window.open(shareUrl, '_blank');
  };

  // If outside validity period (after 20/11/2026), don't render anything
  if (!isWithinValidityPeriod()) {
    return null;
  }

  return (
    <>
      {/* Floating Celebration Re-open Trigger (Always accessible during live period up to 20/11/2026) */}
      {!isOpen && (
        <button
          onClick={handleReopen}
          aria-label="Open Happy Diwali Wishes Card"
          className="fixed bottom-6 right-6 z-40 group flex items-center gap-2.5 px-4 py-2.5 rounded-full bg-gradient-to-r from-amber-600 via-yellow-500 to-red-600 text-white font-bold text-xs shadow-[0_0_25px_rgba(255,180,0,0.7)] hover:shadow-[0_0_35px_rgba(255,100,50,0.9)] hover:scale-105 active:scale-95 transition-all duration-300 border-2 border-amber-300/60"
        >
          <span className="relative flex h-3 w-3">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-yellow-300 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-3 w-3 bg-yellow-400"></span>
          </span>
          <span className="text-base animate-flameFlicker">🪔</span>
          <span className="tracking-wide uppercase text-[11px] font-black drop-shadow text-amber-100">
            Happy Diwali Card
          </span>
          <span className="text-[10px] bg-black/40 px-2 py-0.5 rounded-full font-mono text-yellow-300 border border-yellow-400/30">
            Live till 20/11
          </span>
        </button>
      )}

      {/* Main Festive Modal Overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-5 overflow-y-auto bg-black/85 backdrop-blur-md animate-fadeIn"
          role="dialog"
          aria-modal="true"
          aria-labelledby="diwali-modal-title"
        >
          {/* Animated Multicolour Festive Border Glow Container */}
          <div className="relative w-full max-w-3xl my-auto rounded-3xl p-[2px] bg-gradient-to-r from-[#FF9900] via-[#FFD700] via-[#FF0055] via-[#00F0FF] via-[#FFD700] to-[#FF4500] bg-[length:300%_300%] animate-gradientShift shadow-[0_0_70px_rgba(255,180,0,0.55)]">
            
            {/* Card Inner Surface */}
            <div className="relative rounded-3xl bg-[#090514]/98 p-5 sm:p-8 text-white overflow-hidden backdrop-blur-2xl border border-amber-400/20 max-h-[92vh] overflow-y-auto">
              
              {/* Background festive decorative rangoli mandalas & ambient glow */}
              <div className="absolute top-0 left-0 right-0 h-44 bg-gradient-to-b from-amber-500/15 via-red-600/10 to-transparent pointer-events-none" />
              <div className="absolute -top-16 -right-16 w-56 h-56 bg-amber-500/15 rounded-full blur-3xl pointer-events-none" />
              <div className="absolute -bottom-16 -left-16 w-56 h-56 bg-red-600/15 rounded-full blur-3xl pointer-events-none" />

              {/* Decorative Subtle Rangoli SVG in corners */}
              <div className="absolute -top-10 -left-10 w-32 h-32 opacity-20 pointer-events-none animate-rangoliSlow">
                <svg viewBox="0 0 100 100" fill="none" stroke="#FFD700" strokeWidth="1">
                  <circle cx="50" cy="50" r="45" strokeDasharray="3 3" />
                  <circle cx="50" cy="50" r="30" />
                  <circle cx="50" cy="50" r="15" />
                  <path d="M50 5 L50 95 M5 50 L95 50 M18 18 L82 82 M18 82 L82 18" />
                </svg>
              </div>

              {/* Top Action Bar: Festive Badges, Sound, Fireworks, Close */}
              <div className="flex items-center justify-between mb-4 relative z-10">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-black uppercase tracking-wider bg-gradient-to-r from-amber-500/25 to-red-500/25 border border-amber-400/50 text-amber-300 shadow-[0_0_15px_rgba(255,200,0,0.4)]">
                    <span className="animate-flameFlicker">🪔</span>
                    Shubh Deepavali 2026
                  </span>
                  <span className="hidden sm:inline-flex items-center gap-1 text-[11px] text-amber-200/80 font-mono bg-black/40 px-2.5 py-1 rounded-full border border-amber-500/30">
                    <Calendar className="w-3 h-3 text-amber-400" />
                    Festive Card: Live till 20/11/2026
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  {/* Sound Toggle */}
                  <button
                    onClick={handleToggleSound}
                    title={soundEnabled ? "Mute festive temple bell" : "Play festive chime"}
                    className={`p-2 rounded-full border transition-all ${
                      soundEnabled 
                        ? 'bg-amber-400 text-slate-950 border-amber-300 shadow-[0_0_15px_rgba(255,208,0,0.7)]' 
                        : 'bg-white/5 text-gray-300 border-white/10 hover:bg-white/15 hover:text-white'
                    }`}
                  >
                    {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
                  </button>

                  {/* Confetti / Fireworks Trigger */}
                  <button
                    onClick={triggerFestiveFireworks}
                    title="Launch festive sparklers & fireworks!"
                    className="p-2 rounded-full bg-gradient-to-r from-amber-500 to-red-500 text-white border border-amber-300/40 hover:scale-105 active:scale-95 transition-all shadow-[0_0_15px_rgba(255,140,0,0.5)]"
                  >
                    <Sparkles className="w-4 h-4" />
                  </button>

                  {/* Close Modal */}
                  <button
                    onClick={handleDismiss}
                    aria-label="Close Diwali Wishes Card"
                    className="p-2 rounded-full bg-white/10 text-gray-300 hover:text-white hover:bg-white/20 transition-all border border-white/10"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Official SAMNVYA Brand Identity Lockup */}
              <div className="flex flex-col items-center justify-center text-center my-1 relative z-10">
                <div className="flex items-center justify-center gap-3.5 mb-2">
                  <img
                    src="/samnvya-logo.png"
                    alt="SAMNVYA IMS Logo"
                    className="w-14 h-14 sm:w-16 sm:h-16 object-contain filter drop-shadow-[0_0_18px_rgba(255,200,0,0.7)] transform hover:rotate-6 transition-transform"
                  />
                  <div className="flex flex-col justify-center select-none text-left">
                    <svg
                      viewBox="0 0 170 48"
                      className="w-[170px] sm:w-[210px] h-auto overflow-visible"
                      aria-label="SAMNVYA - The Information Management System - Samnvya IMS Private Limited"
                    >
                      <text
                        x="0"
                        y="23"
                        textLength="170"
                        lengthAdjust="spacing"
                        fontSize="26"
                        fontWeight="900"
                        fontFamily="system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"
                        fill={BRIGHT_FESTIVE_COLORS[brandColorIndex]}
                        style={{
                          transition: 'fill 0.7s ease',
                          filter: `drop-shadow(0 0 14px ${BRIGHT_FESTIVE_COLORS[brandColorIndex]}99)`
                        }}
                      >
                        SAMNVYA
                      </text>
                      <text
                        x="0"
                        y="35"
                        textLength="170"
                        lengthAdjust="spacing"
                        fontSize="8"
                        fontWeight="600"
                        fontFamily="system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"
                        fill="#FEEBC8"
                      >
                        THE INFORMATION MANAGEMENT SYSTEM
                      </text>
                      <text
                        x="0"
                        y="47"
                        textLength="170"
                        lengthAdjust="spacing"
                        fontSize="9.8"
                        fontWeight="700"
                        fontFamily="system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"
                        fill="#FFD000"
                      >
                        Samnvya IMS Private Limited
                      </text>
                    </svg>
                  </div>
                </div>
              </div>

              {/* Main Celebratory Diwali Hero Title */}
              <div className="text-center mt-2 mb-4 relative z-10">
                <div className="flex items-center justify-center gap-2 text-2xl sm:text-3xl mb-1 select-none">
                  <span className="animate-flameFlicker">🪔</span>
                  <span className="text-yellow-300">✨</span>
                  <span className="text-red-400">🎆</span>
                  <span className="text-yellow-300">✨</span>
                  <span className="animate-flameFlicker">🪔</span>
                </div>
                
                <h2 
                  id="diwali-modal-title"
                  className="text-2xl sm:text-4xl font-black tracking-tight bg-gradient-to-r from-[#FFE57F] via-[#FFD700] via-[#FF6B6B] to-[#FFAB00] bg-clip-text text-transparent drop-shadow-[0_2px_20px_rgba(255,200,0,0.5)]"
                >
                  शुभ दीपावली — Happy Diwali 2026!
                </h2>
                <div className="text-xs sm:text-sm font-semibold tracking-wide text-amber-300 uppercase mt-1">
                  Festive Greetings from the Family of Samnvya IMS
                </div>
                
                <p className="mt-2 text-sm sm:text-base text-amber-50/90 max-w-xl mx-auto leading-relaxed font-medium">
                  May the divine radiance of holy diyas illuminate your home and workplace with joyful harmony, pristine health, supreme wisdom, and boundless prosperity. Together, we celebrate the triumph of light, knowledge, and innovation across <em className="text-yellow-300 not-italic font-bold">“The Direct Digital World”</em>.
                </p>
              </div>

              {/* Interactive Diya Row (दीप प्रज्वलन) */}
              <div className="my-4 p-3.5 sm:p-4 rounded-2xl bg-gradient-to-r from-amber-950/40 via-red-950/30 to-amber-950/40 border border-amber-500/30 relative z-10 animate-diyaPulse">
                <div className="flex items-center justify-between mb-2.5">
                  <div className="flex items-center gap-2">
                    <Flame className="w-4 h-4 text-amber-400 animate-bounce" />
                    <span className="text-xs font-bold uppercase tracking-wider text-amber-300">
                      Light a Virtual Diya (दीप प्रज्वलन करें)
                    </span>
                  </div>
                  <button
                    onClick={handleLightAllDiyas}
                    className="text-[11px] font-bold text-yellow-300 hover:text-white underline underline-offset-2 flex items-center gap-1 transition-colors"
                  >
                    <span>Light All 5 Diyas</span>
                    <span>✨</span>
                  </button>
                </div>

                <div className="grid grid-cols-5 gap-2 sm:gap-3 py-1">
                  {diyasLit.map((isLit, idx) => (
                    <button
                      key={idx}
                      onClick={() => handleLightDiya(idx)}
                      className={`relative flex flex-col items-center justify-center p-2.5 sm:p-3 rounded-xl transition-all duration-300 border ${
                        isLit 
                          ? 'bg-gradient-to-b from-amber-500/20 to-red-500/20 border-amber-400 shadow-[0_0_20px_rgba(255,200,0,0.5)]' 
                          : 'bg-black/30 border-white/10 hover:border-amber-400/40 opacity-70'
                      }`}
                    >
                      {/* Animated Diya Flame */}
                      {isLit ? (
                        <div className="relative mb-1 flex items-center justify-center">
                          <span className="text-2xl sm:text-3xl animate-flameFlicker select-none filter drop-shadow-[0_0_12px_#FFD700]">
                            🔥
                          </span>
                        </div>
                      ) : (
                        <div className="mb-1 text-xs text-gray-400 font-mono py-1">
                          (Click)
                        </div>
                      )}
                      
                      {/* Brass / Terracotta Diya Base */}
                      <span className="text-xl sm:text-2xl select-none">
                        🪔
                      </span>
                      <span className="text-[10px] font-bold mt-1 text-amber-200">
                        {isLit ? 'Lit ✨' : 'Tap to Light'}
                      </span>
                    </button>
                  ))}
                </div>

                <div className="flex items-center justify-between mt-2.5 pt-2 border-t border-amber-500/20 text-[11px] text-amber-200/80">
                  <span>Community Diyas Lit Today: <strong className="text-amber-300 font-bold">{totalDiyasCount.toLocaleString()}</strong></span>
                  <span className="text-[10px] text-gray-400">Click any diya to illuminate & celebrate</span>
                </div>
              </div>

              {/* Multicolour Festive Blessing Badges */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3 my-3 relative z-10">
                <div className="rounded-xl p-3 bg-gradient-to-br from-amber-500/15 to-transparent border border-amber-400/30 text-center">
                  <div className="text-xl mb-1">🪙</div>
                  <div className="text-xs font-bold text-amber-300">Shubh Labh & Wealth</div>
                  <div className="text-[10px] text-amber-100/70 mt-0.5">Maa Lakshmi blessings</div>
                </div>
                <div className="rounded-xl p-3 bg-gradient-to-br from-red-500/15 to-transparent border border-red-400/30 text-center">
                  <div className="text-xl mb-1">🪷</div>
                  <div className="text-xs font-bold text-red-300">Wisdom & Progress</div>
                  <div className="text-[10px] text-red-100/70 mt-0.5">Lord Ganesha guidance</div>
                </div>
                <div className="rounded-xl p-3 bg-gradient-to-br from-yellow-500/15 to-transparent border border-yellow-400/30 text-center">
                  <div className="text-xl mb-1">✨</div>
                  <div className="text-xs font-bold text-yellow-300">Digital Empowerment</div>
                  <div className="text-[10px] text-yellow-100/70 mt-0.5">Next-gen ERP & SaaS</div>
                </div>
                <div className="rounded-xl p-3 bg-gradient-to-br from-emerald-500/15 to-transparent border border-emerald-400/30 text-center">
                  <div className="text-xl mb-1">🪔</div>
                  <div className="text-xs font-bold text-emerald-300">Peace & Longevity</div>
                  <div className="text-[10px] text-emerald-100/70 mt-0.5">Live till 20/11/2026</div>
                </div>
              </div>

              {/* Personalized Diwali Card Feature */}
              <div className="my-3 p-3.5 rounded-2xl bg-gradient-to-r from-amber-900/30 to-purple-900/30 border border-amber-400/30 relative z-10">
                <div className="flex flex-col sm:flex-row items-center gap-3">
                  <div className="flex-1 text-left">
                    <label htmlFor="diwali-name-input" className="block text-xs font-bold text-amber-300 uppercase tracking-wider mb-1">
                      Personalize Greeting for You or Your Institution:
                    </label>
                    <div className="flex gap-2">
                      <input
                        id="diwali-name-input"
                        type="text"
                        placeholder="Enter your name / college / company..."
                        value={recipientName}
                        onChange={(e) => {
                          setRecipientName(e.target.value);
                          setCustomizedCardActive(true);
                        }}
                        className="flex-1 text-xs px-3 py-2 rounded-lg bg-black/60 border border-amber-400/30 focus:border-amber-400 focus:outline-none text-white placeholder-amber-200/40"
                      />
                      <button
                        onClick={() => {
                          if (recipientName.trim()) {
                            triggerFestiveFireworks();
                            if (soundEnabled) playDiwaliChime();
                          }
                        }}
                        className="px-3 py-2 rounded-lg bg-amber-400 text-slate-950 font-bold text-xs hover:bg-amber-300 transition-colors shadow-sm"
                      >
                        Personalize Card
                      </button>
                    </div>
                  </div>

                  {customizedCardActive && recipientName.trim() && (
                    <div className="p-2.5 rounded-xl bg-amber-500/15 border border-amber-400/40 text-center sm:text-left min-w-[200px]">
                      <div className="text-[10px] uppercase font-bold text-amber-300">Card Addressed To:</div>
                      <div className="text-sm font-black text-white flex items-center gap-1.5 justify-center sm:justify-start">
                        <span>🪔</span>
                        <span>{recipientName.trim()}</span>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Wishes Feed & Interactive Form Split */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 my-3 relative z-10">
                
                {/* Left: Live Wall of Diwali Blessings */}
                <div className="rounded-2xl bg-white/[0.04] p-4 border border-white/10 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between pb-2 mb-3 border-b border-white/10">
                      <span className="text-xs font-bold uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
                        <Heart className="w-3.5 h-3.5 text-red-400 fill-red-400" />
                        Festive Blessings & Tributes
                      </span>
                      <span className="text-[10px] text-gray-400 font-mono">
                        {wishes.length} greetings
                      </span>
                    </div>

                    <div className="space-y-2.5 max-h-48 overflow-y-auto pr-1">
                      {wishes.map((item) => (
                        <div 
                          key={item.id} 
                          className="rounded-xl p-2.5 bg-white/[0.03] border border-white/5 hover:border-amber-400/30 transition-colors"
                        >
                          <div className="flex items-center justify-between text-xs mb-1">
                            <span className="font-bold text-white flex items-center gap-1.5">
                              <span>{item.emoji}</span>
                              <span className="text-amber-200">{item.name}</span>
                              {item.role && (
                                <span className="text-[10px] text-gray-400 font-normal">
                                  ({item.role})
                                </span>
                              )}
                            </span>
                            <span className="text-[9px] text-gray-400">{item.timestamp}</span>
                          </div>
                          <p className="text-xs text-amber-50/90 leading-snug italic">
                            “{item.message}”
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Share Greeting CTA */}
                  <div className="pt-3 mt-3 border-t border-white/10 flex items-center justify-between gap-2">
                    <button
                      onClick={handleShare}
                      className="flex-1 py-1.5 px-3 rounded-lg text-xs font-semibold bg-white/10 hover:bg-white/15 text-white flex items-center justify-center gap-1.5 transition-colors border border-white/10"
                    >
                      {copiedGreeting ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Share2 className="w-3.5 h-3.5" />}
                      <span>{copiedGreeting ? "Copied Link!" : "Copy Greeting"}</span>
                    </button>
                    <button
                      onClick={handleWhatsAppShare}
                      className="flex-1 py-1.5 px-3 rounded-lg text-xs font-bold bg-[#25D366] hover:bg-[#20ba59] text-white flex items-center justify-center gap-1.5 transition-colors shadow-sm"
                    >
                      <span>Share on WhatsApp</span>
                    </button>
                  </div>
                </div>

                {/* Right: Add Your Own Festive Greeting Form */}
                <div className="rounded-2xl bg-gradient-to-b from-white/[0.06] to-white/[0.02] p-4 border border-white/10 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between pb-2 mb-3 border-b border-white/10">
                      <span className="text-xs font-bold uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
                        <Gift className="w-3.5 h-3.5 text-amber-400" />
                        Send Your Diwali Blessing
                      </span>
                      <span className="text-[10px] text-yellow-300 font-medium">Join the celebration</span>
                    </div>

                    <form onSubmit={handleSendWish} className="space-y-2.5">
                      <div className="grid grid-cols-2 gap-2">
                        <input
                          type="text"
                          placeholder="Your Name"
                          value={senderName}
                          onChange={(e) => setSenderName(e.target.value)}
                          className="w-full text-xs px-3 py-2 rounded-lg bg-black/40 border border-white/15 focus:border-amber-400 focus:outline-none text-white placeholder-gray-400"
                        />
                        <input
                          type="text"
                          placeholder="Institution / Org"
                          value={senderRole}
                          onChange={(e) => setSenderRole(e.target.value)}
                          className="w-full text-xs px-3 py-2 rounded-lg bg-black/40 border border-white/15 focus:border-amber-400 focus:outline-none text-white placeholder-gray-400"
                        />
                      </div>

                      {/* Emoji Selector */}
                      <div className="flex items-center gap-1.5 overflow-x-auto py-1">
                        <span className="text-[10px] text-gray-400 font-medium mr-1">Auspicious Icon:</span>
                        {DIWALI_EMOJIS.map((emoji) => (
                          <button
                            type="button"
                            key={emoji}
                            onClick={() => setSelectedEmoji(emoji)}
                            className={`p-1 text-sm rounded-md transition-all ${
                              selectedEmoji === emoji 
                                ? 'bg-amber-400/40 scale-110 border border-amber-400 shadow-[0_0_8px_rgba(255,200,0,0.5)]' 
                                : 'hover:bg-white/10 opacity-70 hover:opacity-100'
                            }`}
                          >
                            {emoji}
                          </button>
                        ))}
                      </div>

                      {/* Message Input */}
                      <textarea
                        rows={2}
                        required
                        placeholder="Write your heartfelt Diwali wish, prayer, or shubh deepavali greeting..."
                        value={customWish}
                        onChange={(e) => setCustomWish(e.target.value)}
                        className="w-full text-xs px-3 py-2 rounded-lg bg-black/40 border border-white/15 focus:border-amber-400 focus:outline-none text-white placeholder-gray-400 resize-none"
                      />

                      <button
                        type="submit"
                        className="w-full py-2 px-4 rounded-xl golden-shimmer-btn text-xs font-black uppercase tracking-wider flex items-center justify-center gap-2 hover:scale-[1.01] active:scale-[0.99] transition-transform"
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>Post Diwali Wish</span>
                      </button>
                    </form>

                    {hasSubmitted && (
                      <div className="mt-2 p-2 rounded-lg bg-emerald-500/20 border border-emerald-400/40 text-[11px] text-emerald-300 text-center font-medium animate-fadeIn">
                        ✨ Shubh Deepavali! Your blessing has been added to the celebration wall!
                      </div>
                    )}
                  </div>

                  <div className="mt-3 pt-2 text-[10px] text-gray-400 text-center">
                    SAMNVYA IMS Private Limited • Celebrating Light, Knowledge & Digital Excellence
                  </div>
                </div>

              </div>

              {/* Bottom Dismiss / Explore Button */}
              <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-3 border-t border-white/10 relative z-10">
                <div className="text-xs text-amber-200/90 flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping"></span>
                  <span>Active Celebration: <strong>Live till 20/11/2026</strong></span>
                </div>

                <div className="flex items-center gap-2.5 w-full sm:w-auto">
                  <button
                    onClick={triggerFestiveFireworks}
                    className="flex-1 sm:flex-initial px-4 py-2 rounded-xl text-xs font-bold bg-white/10 hover:bg-white/20 text-white border border-amber-400/30 transition-all flex items-center justify-center gap-1.5"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                    <span>Sparklers & Fireworks</span>
                  </button>

                  <button
                    onClick={handleDismiss}
                    className="flex-1 sm:flex-initial px-5 py-2 rounded-xl text-xs font-black uppercase tracking-wider bg-gradient-to-r from-amber-400 to-orange-500 text-slate-950 hover:brightness-110 active:scale-95 transition-all shadow-[0_0_20px_rgba(255,180,0,0.6)]"
                  >
                    Enter Samnvya Portal
                  </button>
                </div>
              </div>

            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default DiwaliWishModal;
