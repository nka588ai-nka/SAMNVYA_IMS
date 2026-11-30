import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  X,
  Play,
  Pause,
  RotateCcw,
  Download,
  Volume2,
  VolumeX,
  Maximize2,
  Minimize2,
  Subtitles,
  Film,
  CheckCircle2,
  Loader2,
  FileImage,
} from 'lucide-react';
import {
  BRAND_LOGO_PATH,
  BROCHURE_IMAGE_PATH,
  CORPORATE_CONTACT_INFO,
  CORPORATE_VIDEO_DURATION,
  CORPORATE_VIDEO_SCENES,
  getSceneAtTime,
} from '../utils/corporateVideoData';
import {
  VideoAssets,
  exportCorporateProfileVideo,
  generateCorporateSoundtrackBuffer,
  renderCorporateVideoFrame,
} from '../utils/corporateVideoRenderer';

interface CorporateVideoModalProps {
  externalOpenRequest?: number;
  onClose?: () => void;
}

function formatTime(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const mins = Math.floor(s / 60);
  const rem = s % 60;
  return `${mins}:${rem.toString().padStart(2, '0')}`;
}

export const CorporateVideoModal: React.FC<CorporateVideoModalProps> = ({
  externalOpenRequest = 0,
  onClose,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isPlaying, setIsPlaying] = useState(true);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [showSubtitles, setShowSubtitles] = useState(true);
  const [currentTime, setCurrentTime] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [assetsLoaded, setAssetsLoaded] = useState(false);

  // Video export state
  const [isExporting, setIsExporting] = useState(false);
  const [exportProgress, setExportProgress] = useState(0);
  const [exportStatus, setExportStatus] = useState('');
  const [exportDoneMessage, setExportDoneMessage] = useState<string | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const playerContainerRef = useRef<HTMLDivElement | null>(null);
  const assetsRef = useRef<VideoAssets>({ logoImg: null, brochureImg: null });

  // Playback timing refs
  const currentTimeRef = useRef(0);
  const lastRafTimeRef = useRef<number | null>(null);
  const lastSpokenSceneIdRef = useRef<number | null>(null);

  // Audio refs
  const audioCtxRef = useRef<AudioContext | null>(null);
  const audioBufferRef = useRef<AudioBuffer | null>(null);
  const audioSourceRef = useRef<AudioBufferSourceNode | null>(null);

  // Preload official logo & brochure images
  useEffect(() => {
    let mounted = true;
    const logo = new Image();
    const brochure = new Image();
    logo.crossOrigin = 'anonymous';
    brochure.crossOrigin = 'anonymous';

    let loadedCount = 0;
    const checkDone = () => {
      loadedCount += 1;
      if (loadedCount >= 2 && mounted) {
        assetsRef.current = { logoImg: logo, brochureImg: brochure };
        setAssetsLoaded(true);
      }
    };

    logo.onload = checkDone;
    logo.onerror = checkDone;
    brochure.onload = checkDone;
    brochure.onerror = checkDone;

    logo.src = BRAND_LOGO_PATH;
    brochure.src = BROCHURE_IMAGE_PATH;

    return () => {
      mounted = false;
    };
  }, []);

  // Auto-open on first visit to front page
  useEffect(() => {
    const hasSeen = sessionStorage.getItem('samnvya_corp_video_seen');
    if (!hasSeen) {
      const timer = setTimeout(() => {
        setIsOpen(true);
        setIsPlaying(true);
      }, 550);
      return () => clearTimeout(timer);
    }
  }, []);

  // Handle explicit external trigger (e.g. Hero "Watch Corporate Film" button)
  useEffect(() => {
    if (externalOpenRequest > 0) {
      setIsOpen(true);
      setIsPlaying(true);
      setSoundEnabled(true);
    }
  }, [externalOpenRequest]);

  // Stop speech & Web Audio cleanly
  const stopAudio = useCallback(() => {
    if (audioSourceRef.current) {
      try {
        audioSourceRef.current.stop();
        audioSourceRef.current.disconnect();
      } catch {
        // Ignore already stopped
      }
      audioSourceRef.current = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }, []);

  // Speak voiceover for a given scene using best Indian English voice available
  const speakSceneVoiceover = useCallback((sceneId: number) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const scene = CORPORATE_VIDEO_SCENES.find((s) => s.id === sceneId);
    if (!scene) return;

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(scene.voiceover);
    const voices = window.speechSynthesis.getVoices();

    const preferredVoice =
      voices.find(
        (v) =>
          v.lang.toLowerCase().includes('en-in') &&
          (v.name.toLowerCase().includes('heera') ||
            v.name.toLowerCase().includes('neerja') ||
            v.name.toLowerCase().includes('female') ||
            v.name.toLowerCase().includes('google'))
      ) ||
      voices.find((v) => v.lang.toLowerCase().includes('en-in')) ||
      voices.find((v) => v.lang.toLowerCase().startsWith('en'));

    if (preferredVoice) {
      utterance.voice = preferredVoice;
    }
    utterance.lang = 'en-IN';
    utterance.rate = 0.96;
    utterance.pitch = 1.04;
    utterance.volume = 0.95;

    window.speechSynthesis.speak(utterance);
  }, []);

  // Start WebAudio corporate music synced to time offset
  const startMusicAt = useCallback(async (offsetSec: number) => {
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;

      if (!audioCtxRef.current) {
        audioCtxRef.current = new AudioCtx();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') {
        await ctx.resume();
      }

      if (!audioBufferRef.current) {
        audioBufferRef.current = await generateCorporateSoundtrackBuffer(
          CORPORATE_VIDEO_DURATION,
          44100
        );
      }

      if (audioSourceRef.current) {
        try {
          audioSourceRef.current.stop();
        } catch {
          // ignore
        }
      }

      const source = ctx.createBufferSource();
      source.buffer = audioBufferRef.current;

      const gainNode = ctx.createGain();
      gainNode.gain.value = 0.28; // Balanced under voiceover
      source.connect(gainNode);
      gainNode.connect(ctx.destination);

      const safeOffset = Math.max(0, Math.min(CORPORATE_VIDEO_DURATION - 0.5, offsetSec));
      source.start(0, safeOffset);
      audioSourceRef.current = source;
    } catch {
      // Gracefully continue silently if audio context blocked
    }
  }, []);

  // Sync audio & voiceover whenever isOpen, isPlaying, or soundEnabled changes
  useEffect(() => {
    if (!isOpen || !isPlaying || !soundEnabled) {
      stopAudio();
      return;
    }

    startMusicAt(currentTimeRef.current);
    const activeScene = getSceneAtTime(currentTimeRef.current);
    lastSpokenSceneIdRef.current = activeScene.id;
    speakSceneVoiceover(activeScene.id);

    return () => {
      stopAudio();
    };
  }, [isOpen, isPlaying, soundEnabled, startMusicAt, speakSceneVoiceover, stopAudio]);

  // Main Canvas Animation Loop
  useEffect(() => {
    if (!isOpen) return;

    let rafId = 0;

    const tick = (now: number) => {
      if (lastRafTimeRef.current === null) {
        lastRafTimeRef.current = now;
      }
      const dt = Math.min(0.1, (now - lastRafTimeRef.current) / 1000);
      lastRafTimeRef.current = now;

      if (isPlaying) {
        let nextTime = currentTimeRef.current + dt;
        if (nextTime >= CORPORATE_VIDEO_DURATION) {
          nextTime = CORPORATE_VIDEO_DURATION;
          setIsPlaying(false);
          stopAudio();
        }
        currentTimeRef.current = nextTime;
        setCurrentTime(nextTime);

        const activeScene = getSceneAtTime(nextTime);
        if (soundEnabled && lastSpokenSceneIdRef.current !== activeScene.id) {
          lastSpokenSceneIdRef.current = activeScene.id;
          speakSceneVoiceover(activeScene.id);
        }
      }

      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          renderCorporateVideoFrame(
            ctx,
            canvas.width,
            canvas.height,
            currentTimeRef.current,
            assetsRef.current,
            showSubtitles
          );
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    lastRafTimeRef.current = performance.now();
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      lastRafTimeRef.current = null;
    };
  }, [isOpen, isPlaying, soundEnabled, showSubtitles, assetsLoaded, speakSceneVoiceover, stopAudio]);

  const handleSeek = (newTimeSec: number) => {
    const clamped = Math.max(0, Math.min(CORPORATE_VIDEO_DURATION - 0.1, newTimeSec));
    currentTimeRef.current = clamped;
    setCurrentTime(clamped);

    const activeScene = getSceneAtTime(clamped);
    lastSpokenSceneIdRef.current = activeScene.id;

    if (isPlaying && soundEnabled) {
      startMusicAt(clamped);
      speakSceneVoiceover(activeScene.id);
    }
  };

  const handleTogglePlay = () => {
    if (currentTimeRef.current >= CORPORATE_VIDEO_DURATION - 0.2) {
      handleSeek(0);
      setIsPlaying(true);
      return;
    }
    setIsPlaying((prev) => !prev);
  };

  const handleToggleSound = () => {
    setSoundEnabled((prev) => !prev);
  };

  const handleRestart = () => {
    handleSeek(0);
    setIsPlaying(true);
    setSoundEnabled(true);
  };

  const handleDismiss = () => {
    sessionStorage.setItem('samnvya_corp_video_seen', 'true');
    stopAudio();
    setIsOpen(false);
    setIsPlaying(false);
    if (onClose) onClose();
  };

  const handleReopenFromLauncher = () => {
    setIsOpen(true);
    setIsPlaying(true);
    setSoundEnabled(true);
  };

  const handleToggleFullscreen = () => {
    if (!playerContainerRef.current) return;
    if (!document.fullscreenElement) {
      playerContainerRef.current.requestFullscreen().then(() => setIsFullscreen(true)).catch(() => {});
    } else {
      document.exitFullscreen().then(() => setIsFullscreen(false)).catch(() => {});
    }
  };

  // Download HD Video Handler
  const handleDownloadVideo = async () => {
    if (isExporting) return;
    setIsExporting(true);
    setExportDoneMessage(null);
    setExportProgress(0.02);
    setExportStatus('Initializing HD video studio renderer...');

    // Pause live playback & voice during export for maximum CPU speed
    const wasPlaying = isPlaying;
    setIsPlaying(false);
    stopAudio();

    try {
      const { blob, filename } = await exportCorporateProfileVideo(
        assetsRef.current,
        (pct, status) => {
          setExportProgress(pct);
          setExportStatus(status);
        }
      );

      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 10_000);

      setExportProgress(1);
      setExportStatus('Completed');
      setExportDoneMessage(`Downloaded ${filename} (${(blob.size / (1024 * 1024)).toFixed(1)} MB)`);
    } catch (err) {
      console.error('Video export error:', err);
      setExportStatus('Export encountered an error. Please try again.');
    } finally {
      setIsExporting(false);
      if (wasPlaying) {
        setIsPlaying(true);
      }
    }
  };

  const handleDownloadBrochure = () => {
    const a = document.createElement('a');
    a.href = BROCHURE_IMAGE_PATH;
    a.download = 'SAMNVYA_IMS_Official_Brochure.png';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const currentScene = getSceneAtTime(currentTime);

  return (
    <>
      {/* Persistent Floating Bottom-Right Video Launcher (when modal closed) */}
      {!isOpen && (
        <button
          onClick={handleReopenFromLauncher}
          aria-label="Watch & Download SAMNVYA Corporate Profile Video"
          className="fixed bottom-6 right-6 z-40 flex items-center gap-3 px-4 py-3 rounded-xl bg-[#0B2D73] hover:bg-[#103A91] text-white font-bold text-xs shadow-2xl border border-[#D4AF37]/60 transition-all duration-200 hover:-translate-y-0.5 whitespace-nowrap"
        >
          <Film className="w-4 h-4 text-[#FDE047] shrink-0" />
          <span className="tracking-wide uppercase text-[11px] font-extrabold">
            Corporate Profile Film
          </span>
          <span className="text-[11px] font-mono tabular-nums text-[#FDE047] border-l border-white/20 pl-2.5">
            2:20 HD
          </span>
        </button>
      )}

      {/* Front-Page Corporate Commercial Video Modal */}
      {isOpen && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-5 bg-slate-950/88 backdrop-blur-md overflow-y-auto animate-fadeIn"
          role="dialog"
          aria-modal="true"
          aria-labelledby="corp-video-modal-title"
        >
          <div className="relative w-full max-w-5xl my-auto rounded-2xl bg-[#071433] border border-[#D4AF37]/45 shadow-2xl overflow-hidden text-white">
            {/* Top Header Strip */}
            <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 bg-[#040D24] border-b border-white/10">
              <div className="flex items-center gap-3 min-w-0">
                <img
                  src={BRAND_LOGO_PATH}
                  alt="SAMNVYA IMS Logo"
                  className="w-9 h-9 rounded-full object-cover border border-[#D4AF37]/60 shrink-0"
                />
                <div className="min-w-0">
                  <h2
                    id="corp-video-modal-title"
                    className="text-sm sm:text-base font-extrabold tracking-tight text-white truncate"
                  >
                    SAMNVYA IMS Private Limited — Corporate Profile (2:20)
                  </h2>
                  <p className="text-xs text-slate-300 truncate">
                    The Direct Digital World · Brochure & Services Showcase · Downloadable HD Video
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={handleDownloadBrochure}
                  className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-white/10 hover:bg-white/15 text-slate-100 border border-white/15 transition-colors whitespace-nowrap"
                >
                  <FileImage className="w-3.5 h-3.5 text-[#FDE047]" />
                  <span>Brochure</span>
                </button>

                <button
                  onClick={handleDownloadVideo}
                  disabled={isExporting}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-extrabold bg-[#D4AF37] hover:bg-[#EAB308] text-slate-950 transition-colors disabled:opacity-60 whitespace-nowrap shadow-sm"
                >
                  {isExporting ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span className="tabular-nums">
                        Rendering {Math.round(exportProgress * 100)}%
                      </span>
                    </>
                  ) : (
                    <>
                      <Download className="w-3.5 h-3.5" />
                      <span>Download Video</span>
                    </>
                  )}
                </button>

                <button
                  onClick={handleDismiss}
                  aria-label="Close Corporate Profile Video"
                  className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-slate-200 hover:text-white transition-colors border border-white/10"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Video Stage */}
            <div ref={playerContainerRef} className="relative bg-black">
              <div className="relative w-full aspect-video bg-[#061539]">
                <canvas
                  ref={canvasRef}
                  width={1280}
                  height={720}
                  onClick={handleTogglePlay}
                  className="w-full h-full object-contain cursor-pointer block"
                />

                {/* Unmute Voiceover & Sound Callout (when muted on first popup load) */}
                {!soundEnabled && !isExporting && (
                  <button
                    onClick={() => setSoundEnabled(true)}
                    className="absolute top-4 right-4 flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-950/85 hover:bg-[#D4AF37] text-white hover:text-slate-950 border border-[#D4AF37]/70 text-xs font-bold transition-all shadow-lg"
                  >
                    <Volume2 className="w-4 h-4" />
                    <span>Enable Voiceover & Sound</span>
                  </button>
                )}

                {/* Export Progress Overlay */}
                {isExporting && (
                  <div className="absolute inset-0 bg-slate-950/85 backdrop-blur-sm flex flex-col items-center justify-center p-6 text-center z-20">
                    <Loader2 className="w-10 h-10 text-[#FDE047] animate-spin mb-3" />
                    <div className="text-base font-extrabold text-white mb-1">
                      Preparing Your Downloadable Corporate Video
                    </div>
                    <div className="text-xs text-slate-300 mb-4 max-w-md">
                      {exportStatus}
                    </div>
                    <div className="w-full max-w-md h-2.5 bg-white/15 rounded-full overflow-hidden mb-2">
                      <div
                        className="h-full bg-gradient-to-r from-[#D4AF37] to-[#FDE047] transition-all duration-150"
                        style={{ width: `${Math.round(exportProgress * 100)}%` }}
                      />
                    </div>
                    <div className="text-xs font-mono tabular-nums text-[#FDE047]">
                      {Math.round(exportProgress * 100)}% Complete
                    </div>
                  </div>
                )}
              </div>

              {/* Video Controls Bar */}
              <div className="px-4 sm:px-5 py-3 bg-[#06112C] border-t border-white/10 space-y-3">
                {/* Timeline Scrubber */}
                <div className="flex items-center gap-3">
                  <span className="text-xs font-mono tabular-nums text-slate-300 w-10 shrink-0">
                    {formatTime(currentTime)}
                  </span>
                  <input
                    type="range"
                    min={0}
                    max={CORPORATE_VIDEO_DURATION}
                    step={0.1}
                    value={currentTime}
                    onChange={(e) => handleSeek(parseFloat(e.target.value))}
                    aria-label="Video timeline"
                    className="flex-1 accent-[#D4AF37] h-1.5 bg-white/20 rounded-lg cursor-pointer"
                  />
                  <span className="text-xs font-mono tabular-nums text-slate-400 w-10 text-right shrink-0">
                    {formatTime(CORPORATE_VIDEO_DURATION)}
                  </span>
                </div>

                {/* Action Controls Row */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <button
                      onClick={handleTogglePlay}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-white text-slate-950 hover:bg-[#FDE047] text-xs font-extrabold transition-colors whitespace-nowrap"
                    >
                      {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                      <span>{isPlaying ? 'Pause' : 'Play'}</span>
                    </button>

                    <button
                      onClick={handleRestart}
                      title="Restart Film"
                      className="p-2 rounded-lg bg-white/10 hover:bg-white/15 text-slate-200 transition-colors border border-white/10"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                    </button>

                    <button
                      onClick={handleToggleSound}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors whitespace-nowrap ${
                        soundEnabled
                          ? 'bg-[#D4AF37]/20 border-[#D4AF37] text-[#FDE047]'
                          : 'bg-white/10 border-white/15 text-slate-300 hover:text-white'
                      }`}
                    >
                      {soundEnabled ? (
                        <Volume2 className="w-3.5 h-3.5" />
                      ) : (
                        <VolumeX className="w-3.5 h-3.5" />
                      )}
                      <span>{soundEnabled ? 'Voice & Music On' : 'Sound Muted'}</span>
                    </button>

                    <button
                      onClick={() => setShowSubtitles((s) => !s)}
                      title="Toggle Narration Captions"
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors whitespace-nowrap ${
                        showSubtitles
                          ? 'bg-sky-500/20 border-sky-400/50 text-sky-200'
                          : 'bg-white/10 border-white/15 text-slate-300'
                      }`}
                    >
                      <Subtitles className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">Captions</span>
                    </button>
                  </div>

                  <div className="flex items-center gap-2 text-xs text-slate-300">
                    <span className="hidden md:inline font-semibold text-[#FDE047]">
                      Scene {currentScene.id}/8: {currentScene.title}
                    </span>
                    <button
                      onClick={handleToggleFullscreen}
                      aria-label="Toggle Fullscreen"
                      className="p-2 rounded-lg bg-white/10 hover:bg-white/15 text-slate-200 border border-white/10 transition-colors"
                    >
                      {isFullscreen ? (
                        <Minimize2 className="w-3.5 h-3.5" />
                      ) : (
                        <Maximize2 className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* 8-Scene Interactive Chapter Navigation */}
            <div className="px-4 sm:px-5 py-3.5 bg-[#040D24] border-t border-white/10">
              <div className="flex items-center justify-between gap-2 mb-2.5">
                <span className="text-xs font-bold text-slate-300">
                  Explore Services by Chapter
                </span>
                {exportDoneMessage && (
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-300">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>{exportDoneMessage}</span>
                  </span>
                )}
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-1.5">
                {CORPORATE_VIDEO_SCENES.map((scene) => {
                  const active = currentScene.id === scene.id;
                  return (
                    <button
                      key={scene.id}
                      onClick={() => {
                        handleSeek(scene.startSec + 0.05);
                        setIsPlaying(true);
                      }}
                      className={`text-left px-2.5 py-2 rounded-lg border transition-colors ${
                        active
                          ? 'bg-[#D4AF37]/20 border-[#D4AF37] text-[#FDE047]'
                          : 'bg-white/[0.04] border-white/10 text-slate-300 hover:bg-white/10 hover:text-white'
                      }`}
                    >
                      <div className="text-[11px] font-bold truncate">
                        {scene.shortLabel}
                      </div>
                      <div className="text-[10px] font-mono tabular-nums text-slate-400">
                        {formatTime(scene.startSec)} – {formatTime(scene.endSec)}
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Bottom Contact Bar & Enter Website CTA */}
              <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-3 mt-3 border-t border-white/10 text-xs text-slate-300">
                <div className="text-center sm:text-left">
                  <strong className="text-white">{CORPORATE_CONTACT_INFO.company}</strong>
                  <span className="mx-2 text-slate-500">·</span>
                  <span>{CORPORATE_CONTACT_INFO.phones}</span>
                  <span className="mx-2 text-slate-500 hidden md:inline">·</span>
                  <span className="hidden md:inline">{CORPORATE_CONTACT_INFO.address}</span>
                </div>

                <div className="flex items-center gap-2.5 shrink-0">
                  <button
                    onClick={handleDownloadVideo}
                    disabled={isExporting}
                    className="px-4 py-2 rounded-lg text-xs font-bold bg-white/10 hover:bg-white/20 text-white border border-white/15 transition-colors whitespace-nowrap"
                  >
                    {isExporting ? 'Rendering HD...' : 'Save Video to Device'}
                  </button>
                  <button
                    onClick={handleDismiss}
                    className="px-5 py-2 rounded-lg text-xs font-extrabold bg-[#D4AF37] hover:bg-[#EAB308] text-slate-950 transition-colors whitespace-nowrap"
                  >
                    Enter Samnvya Website
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default CorporateVideoModal;
