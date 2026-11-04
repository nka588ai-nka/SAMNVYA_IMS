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
  Calendar,
  Gift,
  PartyPopper
} from 'lucide-react';

interface BirthdayWishModalProps {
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

// Validity deadline: Live up to 15/11/2026 (November 15, 2026, 23:59:59)
const EXPIRATION_DATE = new Date('2026-11-15T23:59:59');

const INITIAL_WISHES: WishItem[] = [
  {
    id: 'w-1',
    name: 'Executive Directorate',
    role: 'Samnvya IMS Leadership',
    message: 'Wishing you a glorious and joyous Birthday! May your visionary zeal continue to steer Samnvya into monumental heights across the Direct Digital World.',
    emoji: '🎂',
    timestamp: 'Just now'
  },
  {
    id: 'w-2',
    name: 'Research & Innovation Guild',
    role: 'Core Engineering',
    message: 'Happy Birthday! Here’s to a year of unstoppable breakthroughs, brilliant milestones, and boundless prosperity.',
    emoji: '🚀',
    timestamp: '1 hour ago'
  },
  {
    id: 'w-3',
    name: 'Institutional Partners & Patrons',
    role: 'All India Network',
    message: 'Warmest birthday wishes! Your steadfast dedication to public digital infrastructure and excellence inspires us every single day.',
    emoji: '🌟',
    timestamp: 'Today'
  }
];

const EMOJI_OPTIONS = ['🎂', '🎉', '🌟', '💐', '🥂', '🚀', '🎁', '💖'];

export function BirthdayWishModal({ forceOpen, onClose }: BirthdayWishModalProps) {
  // Check if current date is within the live window up to 15/11/2026
  const isWithinValidityPeriod = () => {
    return new Date().getTime() <= EXPIRATION_DATE.getTime();
  };

  const [isOpen, setIsOpen] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [wishes, setWishes] = useState<WishItem[]>(INITIAL_WISHES);
  const [senderName, setSenderName] = useState('');
  const [senderRole, setSenderRole] = useState('');
  const [customWish, setCustomWish] = useState('');
  const [selectedEmoji, setSelectedEmoji] = useState('🎂');
  const [copiedGreeting, setCopiedGreeting] = useState(false);
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [brandColorIndex, setBrandColorIndex] = useState(0);

  const audioCtxRef = useRef<AudioContext | null>(null);

  const BRIGHT_BRAND_COLORS = [
    '#FFD700', // Bright Gold
    '#00F5FF', // Neon Cyan
    '#39FF14', // Electric Green
    '#FF6080', // Vibrant Rose
    '#FFA500', // Bright Amber
    '#C084FC', // Light Purple
    '#38BDF8', // Sky Blue
    '#FFFFFF'  // Pure White
  ];

  // Rotate brand color smoothly
  useEffect(() => {
    const timer = setInterval(() => {
      setBrandColorIndex((prev) => (prev + 1) % BRIGHT_BRAND_COLORS.length);
    }, 2000);
    return () => clearInterval(timer);
  }, [BRIGHT_BRAND_COLORS.length]);

  // Handle initial auto-popup on site load
  useEffect(() => {
    if (!isWithinValidityPeriod()) {
      return;
    }

    if (forceOpen) {
      setIsOpen(true);
      triggerConfettiShow();
      return;
    }

    // Auto popup on entry: check if dismissed in current tab session
    const hasSeen = sessionStorage.getItem('samnvya_bday_card_seen');
    if (!hasSeen) {
      const showTimer = setTimeout(() => {
        setIsOpen(true);
        triggerConfettiShow();
      }, 700);
      return () => clearTimeout(showTimer);
    }
  }, [forceOpen]);

  // Confetti launcher
  const triggerConfettiShow = () => {
    try {
      // Center fountain
      confetti({
        particleCount: 60,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#FFD700', '#FF416C', '#00F5FF', '#39FF14', '#FF8008', '#9B51E0']
      });

      // Left burst
      setTimeout(() => {
        confetti({
          particleCount: 40,
          angle: 60,
          spread: 55,
          origin: { x: 0.1, y: 0.7 },
          colors: ['#FFD700', '#FF6080', '#00F5FF', '#FFFFFF']
        });
      }, 250);

      // Right burst
      setTimeout(() => {
        confetti({
          particleCount: 40,
          angle: 120,
          spread: 55,
          origin: { x: 0.9, y: 0.7 },
          colors: ['#39FF14', '#FFA500', '#C084FC', '#00F5FF']
        });
      }, 400);
    } catch {
      // Confetti fallback safely ignored
    }
  };

  // Play gentle celebratory chime using Web Audio API
  const playCelebratoryChime = () => {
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

      const notes = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6 (celebratory chord)
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, ctx.currentTime + idx * 0.12);

        gain.gain.setValueAtTime(0, ctx.currentTime + idx * 0.12);
        gain.gain.linearRampToValueAtTime(0.2, ctx.currentTime + idx * 0.12 + 0.04);
        gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + idx * 0.12 + 0.8);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(ctx.currentTime + idx * 0.12);
        osc.stop(ctx.currentTime + idx * 0.12 + 0.85);
      });
    } catch {
      // Audio fallback safely ignored
    }
  };

  const handleToggleSound = () => {
    const nextState = !soundEnabled;
    setSoundEnabled(nextState);
    if (nextState) {
      playCelebratoryChime();
    }
  };

  const handleDismiss = () => {
    sessionStorage.setItem('samnvya_bday_card_seen', 'true');
    setIsOpen(false);
    if (onClose) onClose();
  };

  const handleReopen = () => {
    setIsOpen(true);
    triggerConfettiShow();
    if (soundEnabled) {
      playCelebratoryChime();
    }
  };

  const handleSendWish = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customWish.trim()) return;

    const newWishItem: WishItem = {
      id: `w-${Date.now()}`,
      name: senderName.trim() || 'Well-Wisher',
      role: senderRole.trim() || 'Supporter & Friend',
      message: customWish.trim(),
      emoji: selectedEmoji,
      timestamp: 'Just now'
    };

    setWishes([newWishItem, ...wishes]);
    setCustomWish('');
    setSenderName('');
    setSenderRole('');
    setHasSubmitted(true);
    triggerConfettiShow();
    if (soundEnabled) {
      playCelebratoryChime();
    }

    setTimeout(() => setHasSubmitted(false), 4000);
  };

  const handleShare = () => {
    const shareText = "🎉 Wishing a very Happy Birthday! Celebrating with Samnvya IMS - The Information Management System. Explore official greetings: " + window.location.origin;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(shareText);
      setCopiedGreeting(true);
      setTimeout(() => setCopiedGreeting(false), 3000);
    }
  };

  const handleWhatsAppShare = () => {
    const shareText = encodeURIComponent("🎂 Warmest Birthday Greetings! Wishing joyous celebrations, health, and limitless prosperity with Samnvya IMS - The Information Management System ✨ " + window.location.origin);
    window.open(`https://api.whatsapp.com/send?text=${shareText}`, '_blank');
  };

  // If outside validity period (after 15/11/2026), don't render anything
  if (!isWithinValidityPeriod()) {
    return null;
  }

  return (
    <>
      {/* Floating Celebration Re-open Trigger (Always accessible during live period) */}
      {!isOpen && (
        <button
          onClick={handleReopen}
          aria-label="Open Birthday Wishes Card"
          className="fixed bottom-6 right-6 z-40 group flex items-center gap-2.5 px-4 py-2.5 rounded-full bg-gradient-to-r from-amber-500 via-pink-500 to-cyan-500 text-white font-bold text-xs shadow-[0_0_25px_rgba(255,180,0,0.6)] hover:shadow-[0_0_35px_rgba(255,100,200,0.8)] hover:scale-105 active:scale-95 transition-all duration-300 border-2 border-white/40"
        >
          <span className="relative flex h-3 w-3">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-yellow-300 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-3 w-3 bg-yellow-400"></span>
          </span>
          <PartyPopper className="w-4 h-4 text-white animate-bounce" />
          <span className="tracking-wide uppercase text-[11px] font-black drop-shadow">
            Birthday Wishes Card
          </span>
          <span className="text-[10px] bg-black/30 px-2 py-0.5 rounded-full font-mono text-yellow-200">
            Live till 15/11
          </span>
        </button>
      )}

      {/* Main Multicolour Modal Overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-5 overflow-y-auto bg-black/85 backdrop-blur-md animate-fadeIn"
          role="dialog"
          aria-modal="true"
          aria-labelledby="bday-modal-title"
        >
          {/* Animated Multicolour Glow Container */}
          <div className="relative w-full max-w-3xl my-auto rounded-3xl p-[2px] bg-gradient-to-r from-[#FF007A] via-[#7928CA] via-[#00F0FF] via-[#FFD000] to-[#FF007A] bg-[length:300%_300%] animate-gradientShift shadow-[0_0_60px_rgba(255,100,150,0.45)]">
            
            {/* Card Inner Surface */}
            <div className="relative rounded-3xl bg-[#070e24]/98 p-5 sm:p-8 text-white overflow-hidden backdrop-blur-2xl border border-white/10 max-h-[92vh] overflow-y-auto">
              
              {/* Background festive decorative sparkles and ribbons */}
              <div className="absolute top-0 left-0 right-0 h-40 bg-gradient-to-b from-purple-600/15 via-pink-500/10 to-transparent pointer-events-none" />
              <div className="absolute -top-12 -right-12 w-48 h-48 bg-pink-500/20 rounded-full blur-3xl pointer-events-none" />
              <div className="absolute -bottom-12 -left-12 w-48 h-48 bg-cyan-500/20 rounded-full blur-3xl pointer-events-none" />

              {/* Top Action Bar: Sound, Confetti Re-trigger, Close */}
              <div className="flex items-center justify-between mb-4 relative z-10">
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-black uppercase tracking-wider bg-gradient-to-r from-amber-400/20 to-pink-500/20 border border-amber-400/40 text-amber-300 shadow-[0_0_12px_rgba(255,208,0,0.3)]">
                    <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                    Special Birthday Celebration
                  </span>
                  <span className="hidden sm:inline-flex items-center gap-1 text-[11px] text-gray-400 font-mono">
                    <Calendar className="w-3 h-3 text-cyan-400" />
                    Valid up to 15/11/2026
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  {/* Sound Toggle */}
                  <button
                    onClick={handleToggleSound}
                    title={soundEnabled ? "Mute celebration chime" : "Play celebration chime"}
                    className={`p-2 rounded-full border transition-all ${
                      soundEnabled 
                        ? 'bg-amber-400 text-slate-950 border-amber-300 shadow-[0_0_12px_rgba(255,208,0,0.6)]' 
                        : 'bg-white/5 text-gray-300 border-white/10 hover:bg-white/15 hover:text-white'
                    }`}
                  >
                    {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
                  </button>

                  {/* Confetti Trigger */}
                  <button
                    onClick={triggerConfettiShow}
                    title="Launch more confetti!"
                    className="p-2 rounded-full bg-gradient-to-r from-pink-500 to-amber-500 text-white border border-white/20 hover:scale-105 active:scale-95 transition-all shadow-[0_0_15px_rgba(255,65,108,0.4)]"
                  >
                    <PartyPopper className="w-4 h-4" />
                  </button>

                  {/* Close Modal */}
                  <button
                    onClick={handleDismiss}
                    aria-label="Close Birthday Wish Card"
                    className="p-2 rounded-full bg-white/10 text-gray-300 hover:text-white hover:bg-white/20 transition-all border border-white/10"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Official SAMNVYA Brand Identity Lockup */}
              <div className="flex flex-col items-center justify-center text-center my-2 relative z-10">
                <div className="flex items-center justify-center gap-3.5 mb-2">
                  <img
                    src="/samnvya-logo.png"
                    alt="SAMNVYA IMS Logo"
                    className="w-14 h-14 sm:w-16 sm:h-16 object-contain filter drop-shadow-[0_0_15px_rgba(255,208,0,0.5)] transform hover:rotate-6 transition-transform"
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
                        fill={BRIGHT_BRAND_COLORS[brandColorIndex]}
                        style={{
                          transition: 'fill 0.7s ease',
                          filter: `drop-shadow(0 0 12px ${BRIGHT_BRAND_COLORS[brandColorIndex]}88)`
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
                        fill="#E2E8F0"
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

              {/* Main Celebratory Hero Header */}
              <div className="text-center mt-3 mb-5 relative z-10">
                <div className="text-3xl sm:text-4xl mb-1 select-none animate-pulse">
                  🎂 ✨ 🎁
                </div>
                <h2 
                  id="bday-modal-title"
                  className="text-2xl sm:text-4xl font-black tracking-tight bg-gradient-to-r from-[#FFD000] via-[#FF6080] via-[#00F5FF] to-[#39FF14] bg-clip-text text-transparent drop-shadow-[0_2px_15px_rgba(255,208,0,0.4)]"
                >
                  Warmest Birthday Greetings & Wishes!
                </h2>
                <p className="mt-2 text-sm sm:text-base text-gray-200 max-w-xl mx-auto leading-relaxed font-medium">
                  On this auspicious occasion, the entire family of <strong className="text-yellow-300 font-bold">SAMNVYA IMS</strong> joins in celebration. May this milestone year usher in vibrant health, boundless happiness, peace, and landmark triumphs as we shape <em className="text-cyan-300 not-italic font-bold">“The Direct Digital World”</em>.
                </p>
              </div>

              {/* Multicolour Pillars / Blessing Cards */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3 my-4 relative z-10">
                <div className="rounded-xl p-3 bg-gradient-to-br from-amber-500/15 to-transparent border border-amber-400/30 text-center">
                  <div className="text-xl mb-1">🌟</div>
                  <div className="text-xs font-bold text-amber-300">Visionary Leadership</div>
                  <div className="text-[10px] text-gray-300 mt-0.5">Empowering institutions</div>
                </div>
                <div className="rounded-xl p-3 bg-gradient-to-br from-pink-500/15 to-transparent border border-pink-400/30 text-center">
                  <div className="text-xl mb-1">💖</div>
                  <div className="text-xs font-bold text-pink-300">Health & Harmony</div>
                  <div className="text-[10px] text-gray-300 mt-0.5">Joyful longevity</div>
                </div>
                <div className="rounded-xl p-3 bg-gradient-to-br from-cyan-500/15 to-transparent border border-cyan-400/30 text-center">
                  <div className="text-xl mb-1">🚀</div>
                  <div className="text-xs font-bold text-cyan-300">Digital Milestones</div>
                  <div className="text-[10px] text-gray-300 mt-0.5">National impact</div>
                </div>
                <div className="rounded-xl p-3 bg-gradient-to-br from-emerald-500/15 to-transparent border border-emerald-400/30 text-center">
                  <div className="text-xl mb-1">🥂</div>
                  <div className="text-xs font-bold text-emerald-300">Grand Celebrations</div>
                  <div className="text-[10px] text-gray-300 mt-0.5">Live up to 15/11/2026</div>
                </div>
              </div>

              {/* Wishes Feed & Interactive Form Split */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 my-4 relative z-10">
                
                {/* Left: Live Wall of Birthday Greetings */}
                <div className="rounded-2xl bg-white/[0.04] p-4 border border-white/10 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between pb-2 mb-3 border-b border-white/10">
                      <span className="text-xs font-bold uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
                        <Heart className="w-3.5 h-3.5 text-pink-400 fill-pink-400" />
                        Tributes & Well-Wishes
                      </span>
                      <span className="text-[10px] text-gray-400 font-mono">
                        {wishes.length} messages
                      </span>
                    </div>

                    <div className="space-y-2.5 max-h-52 overflow-y-auto pr-1">
                      {wishes.map((item) => (
                        <div 
                          key={item.id} 
                          className="rounded-xl p-2.5 bg-white/[0.03] border border-white/5 hover:border-amber-400/30 transition-colors"
                        >
                          <div className="flex items-center justify-between text-xs mb-1">
                            <span className="font-bold text-white flex items-center gap-1.5">
                              <span>{item.emoji}</span>
                              <span className="text-yellow-200">{item.name}</span>
                              {item.role && (
                                <span className="text-[10px] text-gray-400 font-normal">
                                  ({item.role})
                                </span>
                              )}
                            </span>
                            <span className="text-[9px] text-gray-400">{item.timestamp}</span>
                          </div>
                          <p className="text-xs text-gray-200 leading-snug italic">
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
                      <span>{copiedGreeting ? "Copied!" : "Copy Greeting"}</span>
                    </button>
                    <button
                      onClick={handleWhatsAppShare}
                      className="flex-1 py-1.5 px-3 rounded-lg text-xs font-bold bg-[#25D366] hover:bg-[#20ba59] text-white flex items-center justify-center gap-1.5 transition-colors shadow-sm"
                    >
                      <span>Share on WhatsApp</span>
                    </button>
                  </div>
                </div>

                {/* Right: Add Your Own Greeting Form */}
                <div className="rounded-2xl bg-gradient-to-b from-white/[0.06] to-white/[0.02] p-4 border border-white/10 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between pb-2 mb-3 border-b border-white/10">
                      <span className="text-xs font-bold uppercase tracking-wider text-cyan-300 flex items-center gap-1.5">
                        <Gift className="w-3.5 h-3.5 text-cyan-400" />
                        Send Your Birthday Greeting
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
                          placeholder="Organization / Role"
                          value={senderRole}
                          onChange={(e) => setSenderRole(e.target.value)}
                          className="w-full text-xs px-3 py-2 rounded-lg bg-black/40 border border-white/15 focus:border-amber-400 focus:outline-none text-white placeholder-gray-400"
                        />
                      </div>

                      {/* Emoji Selector */}
                      <div className="flex items-center gap-1.5 overflow-x-auto py-1">
                        <span className="text-[10px] text-gray-400 font-medium mr-1">Icon:</span>
                        {EMOJI_OPTIONS.map((emoji) => (
                          <button
                            type="button"
                            key={emoji}
                            onClick={() => setSelectedEmoji(emoji)}
                            className={`p-1 text-sm rounded-md transition-all ${
                              selectedEmoji === emoji 
                                ? 'bg-amber-400/30 scale-110 border border-amber-400' 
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
                        placeholder="Write your celebratory birthday wish or blessing..."
                        value={customWish}
                        onChange={(e) => setCustomWish(e.target.value)}
                        className="w-full text-xs px-3 py-2 rounded-lg bg-black/40 border border-white/15 focus:border-amber-400 focus:outline-none text-white placeholder-gray-400 resize-none"
                      />

                      <button
                        type="submit"
                        className="w-full py-2 px-4 rounded-xl golden-shimmer-btn text-xs font-black uppercase tracking-wider flex items-center justify-center gap-2 hover:scale-[1.01] active:scale-[0.99] transition-transform"
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>Post Birthday Wish</span>
                      </button>
                    </form>

                    {hasSubmitted && (
                      <div className="mt-2 p-2 rounded-lg bg-emerald-500/20 border border-emerald-400/40 text-[11px] text-emerald-300 text-center font-medium animate-fadeIn">
                        ✨ Thank you! Your warm wishes have been added to the celebration wall!
                      </div>
                    )}
                  </div>

                  <div className="mt-3 pt-2 text-[10px] text-gray-400 text-center">
                    Celebrating leadership, innovation & the collective journey of SAMNVYA IMS
                  </div>
                </div>

              </div>

              {/* Bottom Dismiss / Explore Button */}
              <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-4 border-t border-white/10 relative z-10">
                <div className="text-xs text-gray-400 flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
                  <span>Active Celebration: <strong>Live up to 15/11/2026</strong></span>
                </div>

                <div className="flex items-center gap-2.5 w-full sm:w-auto">
                  <button
                    onClick={triggerConfettiShow}
                    className="flex-1 sm:flex-initial px-4 py-2 rounded-xl text-xs font-bold bg-white/10 hover:bg-white/20 text-white border border-white/15 transition-all flex items-center justify-center gap-1.5"
                  >
                    <PartyPopper className="w-3.5 h-3.5 text-amber-300" />
                    <span>Celebrate with Confetti</span>
                  </button>

                  <button
                    onClick={handleDismiss}
                    className="flex-1 sm:flex-initial px-5 py-2 rounded-xl text-xs font-black uppercase tracking-wider bg-gradient-to-r from-amber-400 to-orange-500 text-slate-950 hover:brightness-110 active:scale-95 transition-all shadow-[0_0_20px_rgba(255,180,0,0.5)]"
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
export default BirthdayWishModal;
