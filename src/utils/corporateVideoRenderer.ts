import { Muxer, ArrayBufferTarget } from 'mp4-muxer';
import {
  CORPORATE_CONTACT_INFO,
  CORPORATE_VIDEO_DURATION,
  CORPORATE_VIDEO_SCENES,
  VideoScene,
  getSceneAtTime,
} from './corporateVideoData';

export interface VideoAssets {
  logoImg: HTMLImageElement | null;
  brochureImg: HTMLImageElement | null;
}

function easeOutCubic(x: number): number {
  const t = Math.max(0, Math.min(1, x));
  return 1 - Math.pow(1 - t, 3);
}

function easeInOutQuad(x: number): number {
  const t = Math.max(0, Math.min(1, x));
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function wrapTextLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.split(' ');
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && current) {
      lines.push(current);
      current = word;
    } else {
      current = test;
    }
  }
  if (current) lines.push(current);
  return lines;
}

function drawCircularLogoEmblem(
  ctx: CanvasRenderingContext2D,
  logoImg: HTMLImageElement | null,
  cx: number,
  cy: number,
  radius: number,
  timeSec: number,
  metallicProgress: number // 0 = glossy, 1 = brushed gold metallic sheen
) {
  ctx.save();

  // Soft studio drop shadow
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(cx, cy + radius * 1.05, radius * 0.78, radius * 0.14, 0, 0, Math.PI * 2);
  const shadowGrad = ctx.createRadialGradient(
    cx,
    cy + radius * 1.05,
    radius * 0.1,
    cx,
    cy + radius * 1.05,
    radius * 0.85
  );
  shadowGrad.addColorStop(0, 'rgba(10, 22, 54, 0.38)');
  shadowGrad.addColorStop(1, 'rgba(10, 22, 54, 0)');
  ctx.fillStyle = shadowGrad;
  ctx.fill();
  ctx.restore();

  // Metallic gold outer halo glow when metallicProgress > 0
  if (metallicProgress > 0.02) {
    const halo = ctx.createRadialGradient(cx, cy, radius * 0.85, cx, cy, radius * 1.35);
    halo.addColorStop(0, `rgba(212, 175, 55, ${0.42 * metallicProgress})`);
    halo.addColorStop(0.6, `rgba(91, 16, 114, ${0.22 * metallicProgress})`);
    halo.addColorStop(1, 'rgba(212, 175, 55, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(cx, cy, radius * 1.35, 0, Math.PI * 2);
    ctx.fill();
  }

  // Brushed gold rim bevel
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, radius * 1.04, 0, Math.PI * 2);
  const rimGrad = ctx.createLinearGradient(cx - radius, cy - radius, cx + radius, cy + radius);
  rimGrad.addColorStop(0, '#FFF3B0');
  rimGrad.addColorStop(0.35, '#D4AF37');
  rimGrad.addColorStop(0.7, '#9A7209');
  rimGrad.addColorStop(1, '#FFE885');
  ctx.fillStyle = rimGrad;
  ctx.fill();
  ctx.restore();

  // Clip circle for official logo image
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.clip();

  if (logoImg && logoImg.complete && logoImg.naturalWidth > 0) {
    ctx.drawImage(logoImg, cx - radius, cy - radius, radius * 2, radius * 2);
  } else {
    ctx.fillStyle = '#4A0E4E';
    ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(cx, cy, radius * 0.72, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#111827';
    ctx.font = `900 ${Math.round(radius * 0.28)}px "Plus Jakarta Sans", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('SAMNVYA', cx, cy);
  }

  // Brushed Gold Metallic Sheen Overlay (animated transformation)
  if (metallicProgress > 0.01) {
    ctx.globalCompositeOperation = 'color-dodge';
    const sweepPos = ((timeSec * 0.55) % 2.4) - 1.2;
    const sweepX = cx + sweepPos * radius * 1.6;
    const sheenGrad = ctx.createLinearGradient(
      sweepX - radius * 0.5,
      cy - radius,
      sweepX + radius * 0.5,
      cy + radius
    );
    sheenGrad.addColorStop(0, 'rgba(255, 223, 128, 0)');
    sheenGrad.addColorStop(0.45, `rgba(255, 225, 130, ${0.45 * metallicProgress})`);
    sheenGrad.addColorStop(0.5, `rgba(255, 250, 210, ${0.75 * metallicProgress})`);
    sheenGrad.addColorStop(0.55, `rgba(212, 175, 55, ${0.45 * metallicProgress})`);
    sheenGrad.addColorStop(1, 'rgba(212, 175, 55, 0)');
    ctx.fillStyle = sheenGrad;
    ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);

    // Subtle warm gold tint on central emblem lettering during metallic transform
    ctx.globalCompositeOperation = 'source-atop';
    const centerGoldGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius * 0.72);
    centerGoldGrad.addColorStop(0, `rgba(212, 175, 55, ${0.24 * metallicProgress})`);
    centerGoldGrad.addColorStop(1, 'rgba(212, 175, 55, 0)');
    ctx.fillStyle = centerGoldGrad;
    ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);
  }
  ctx.restore();

  // Jewel-toned star sparkles orbiting perimeter
  const jewelColors = ['#EC4899', '#2563EB', '#06B6D4', '#22C55E', '#EAB308', '#F97316', '#EF4444'];
  for (let i = 0; i < 7; i++) {
    const angle = -Math.PI * 0.9 + (i / 6) * Math.PI * 0.8 + Math.sin(timeSec * 1.2 + i) * 0.03;
    const dist = radius * 1.16;
    const sx = cx + Math.cos(angle) * dist;
    const sy = cy + Math.sin(angle) * dist;
    const pulse = 0.65 + 0.35 * Math.sin(timeSec * 3.5 + i * 1.3);
    ctx.save();
    ctx.fillStyle = jewelColors[i];
    ctx.globalAlpha = pulse * (0.4 + 0.6 * metallicProgress);
    ctx.beginPath();
    ctx.arc(sx, sy, 3.5 + pulse * 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  ctx.restore();
}

function drawBrochurePanel(
  ctx: CanvasRenderingContext2D,
  brochureImg: HTMLImageElement | null,
  panelIndex: number,
  x: number,
  y: number,
  w: number,
  h: number,
  localTime: number,
  accentColor: string
) {
  ctx.save();

  // Outer studio elevation shadow
  ctx.shadowColor = 'rgba(2, 12, 34, 0.35)';
  ctx.shadowBlur = 28;
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 14;

  drawRoundedRect(ctx, x, y, w, h, 18);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;

  // Clip panel area
  ctx.save();
  drawRoundedRect(ctx, x + 5, y + 5, w - 10, h - 10, 14);
  ctx.clip();

  if (brochureImg && brochureImg.complete && brochureImg.naturalWidth > 0) {
    const col = panelIndex % 4;
    const row = Math.floor(panelIndex / 4);
    const sx = col * (brochureImg.naturalWidth / 4);
    const sy = row * (brochureImg.naturalHeight / 2);
    const sw = brochureImg.naturalWidth / 4;
    const sh = brochureImg.naturalHeight / 2;

    // Gentle Ken Burns zoom inside brochure panel
    const zoom = 1.02 + 0.04 * Math.sin(localTime * 0.5);
    const drawW = (w - 10) * zoom;
    const drawH = (h - 10) * zoom;
    const dx = x + 5 - (drawW - (w - 10)) / 2;
    const dy = y + 5 - (drawH - (h - 10)) / 2;

    ctx.drawImage(brochureImg, sx, sy, sw, sh, dx, dy, drawW, drawH);
  } else {
    ctx.fillStyle = '#0F172A';
    ctx.fillRect(x, y, w, h);
  }
  ctx.restore();

  // Hairline metallic border
  drawRoundedRect(ctx, x, y, w, h, 18);
  ctx.strokeStyle = accentColor;
  ctx.lineWidth = 2.5;
  ctx.stroke();

  ctx.restore();
}

function drawBackgroundForScene(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  scene: VideoScene,
  timeSec: number
) {
  ctx.save();

  if (scene.themeMode === 'endcard-white') {
    const grad = ctx.createRadialGradient(w * 0.5, h * 0.4, 50, w * 0.5, h * 0.5, w * 0.8);
    grad.addColorStop(0, '#FFFFFF');
    grad.addColorStop(0.75, '#F8FAFC');
    grad.addColorStop(1, '#E2E8F0');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
  } else if (scene.themeMode === 'studio-light') {
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, '#FFFFFF');
    grad.addColorStop(0.55, '#EFF6FF');
    grad.addColorStop(1, '#0F3482');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Subtle soft studio glow
    const glow = ctx.createRadialGradient(w * 0.38, h * 0.45, 20, w * 0.38, h * 0.45, w * 0.45);
    glow.addColorStop(0, 'rgba(212, 175, 55, 0.16)');
    glow.addColorStop(1, 'rgba(212, 175, 55, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, w, h);
  } else {
    // Rich Royal Blue / Navy / Gold Studio Gradient
    const grad = ctx.createLinearGradient(0, 0, w, h);
    if (scene.themeMode === 'temple-gold') {
      grad.addColorStop(0, '#1B0E2E');
      grad.addColorStop(0.5, '#3B1954');
      grad.addColorStop(1, '#78350F');
    } else if (scene.themeMode === 'impact-gold') {
      grad.addColorStop(0, '#071636');
      grad.addColorStop(0.6, '#0F2963');
      grad.addColorStop(1, '#1E1B4B');
    } else {
      grad.addColorStop(0, '#061539');
      grad.addColorStop(0.55, '#0B2D73');
      grad.addColorStop(1, '#081C4A');
    }
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Subtle architectural grid lines
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.04)';
    ctx.lineWidth = 1;
    const gridStep = 64;
    for (let gx = 0; gx < w; gx += gridStep) {
      ctx.beginPath();
      ctx.moveTo(gx, 0);
      ctx.lineTo(gx, h);
      ctx.stroke();
    }
    for (let gy = 0; gy < h; gy += gridStep) {
      ctx.beginPath();
      ctx.moveTo(0, gy);
      ctx.lineTo(w, gy);
      ctx.stroke();
    }

    // Floating holographic network lines
    ctx.strokeStyle = 'rgba(212, 175, 55, 0.15)';
    ctx.lineWidth = 1.2;
    for (let i = 0; i < 10; i++) {
      const x1 = ((i * 173 + timeSec * 18) % (w + 200)) - 100;
      const y1 = (Math.sin(i * 1.4 + timeSec * 0.4) * 0.35 + 0.5) * h;
      const x2 = x1 + 160;
      const y2 = (Math.cos(i * 1.1 + timeSec * 0.35) * 0.35 + 0.5) * h;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();

      ctx.fillStyle = 'rgba(253, 224, 71, 0.45)';
      ctx.beginPath();
      ctx.arc(x1, y1, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.restore();
}

function drawSceneVisualGraphic(
  ctx: CanvasRenderingContext2D,
  scene: VideoScene,
  localTime: number,
  w: number,
  h: number
) {
  ctx.save();
  const baseX = w * 0.06;
  const baseY = h * 0.52;

  if (scene.id === 2) {
    // Glowing Lightbulb & Journey Milestones
    const pulse = 0.8 + 0.2 * Math.sin(localTime * 3);
    const bulbX = baseX + 420;
    const bulbY = baseY + 115;
    const glow = ctx.createRadialGradient(bulbX, bulbY, 5, bulbX, bulbY, 70 * pulse);
    glow.addColorStop(0, 'rgba(253, 224, 71, 0.55)');
    glow.addColorStop(1, 'rgba(253, 224, 71, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(bulbX, bulbY, 70 * pulse, 0, Math.PI * 2);
    ctx.fill();

    // Timeline bar: 2009 -> 2020 -> 2026
    ctx.fillStyle = 'rgba(255,255,255,0.12)';
    drawRoundedRect(ctx, baseX, baseY + 95, 360, 44, 10);
    ctx.fill();
    ctx.fillStyle = '#FDE047';
    ctx.font = '800 15px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('2009 Founded   •   2020 Incorporated   •   58+ Clients', baseX + 18, baseY + 123);
  } else if (scene.id === 3) {
    // Education Technology Modules
    const modules = ['Institutional ERP', 'Digital Library (10+)', 'Alumni Network'];
    modules.forEach((m, idx) => {
      const bx = baseX + idx * 175;
      const by = baseY + 98 + Math.sin(localTime * 2 + idx) * 4;
      ctx.fillStyle = 'rgba(255, 255, 255, 0.12)';
      drawRoundedRect(ctx, bx, by, 162, 46, 10);
      ctx.fill();
      ctx.strokeStyle = 'rgba(245, 158, 11, 0.65)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.fillStyle = '#FEF3C7';
      ctx.font = '700 13px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(m, bx + 14, by + 28);
    });
  } else if (scene.id === 4) {
    // Security Shield & Cloud Bars
    const sx = baseX + 20;
    const sy = baseY + 98;
    ctx.fillStyle = 'rgba(14, 165, 233, 0.2)';
    drawRoundedRect(ctx, sx, sy, 500, 46, 10);
    ctx.fill();
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.6)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = '#E0F2FE';
    ctx.font = '700 14px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Visitor Master  |  Enterprise Security Shield  |  AI Cloud Roadmap', sx + 18, sy + 28);
  } else if (scene.id === 5) {
    // Live Darshan Badge
    const bx = baseX;
    const by = baseY + 98;
    ctx.fillStyle = 'rgba(234, 88, 12, 0.25)';
    drawRoundedRect(ctx, bx, by, 490, 46, 10);
    ctx.fill();
    ctx.strokeStyle = '#FB923C';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = '#EF4444';
    ctx.beginPath();
    ctx.arc(bx + 24, by + 23, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFEDD5';
    ctx.font = '800 14px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('LIVE STREAMING  •  Daily Aarti, Temples & Cultural Broadcasts', bx + 42, by + 28);
  } else if (scene.id === 6) {
    // TAX Wooden Block Badges & Rising Gold Bars
    const letters = ['T', 'A', 'X'];
    letters.forEach((ch, idx) => {
      const bx = baseX + idx * 48;
      const by = baseY + 96;
      ctx.fillStyle = '#F5DEB3';
      drawRoundedRect(ctx, bx, by, 40, 44, 6);
      ctx.fill();
      ctx.fillStyle = '#1E293B';
      ctx.font = '900 22px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(ch, bx + 20, by + 30);
    });
    ctx.textAlign = 'left';
    ctx.fillStyle = '#BAE6FD';
    ctx.font = '700 14px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('TRPS Compliance Hub  •  White-Label Business Portals', baseX + 165, baseY + 124);

    // Rising bar chart
    for (let b = 0; b < 4; b++) {
      const barH = (12 + b * 9) * easeOutCubic(Math.min(1, localTime / 2));
      ctx.fillStyle = '#FACC15';
      drawRoundedRect(ctx, baseX + 550 + b * 14, baseY + 140 - barH, 9, barH, 2);
      ctx.fill();
    }
  } else if (scene.id === 7) {
    // Animated Proven Impact Stat Chips (40%, 30%, +25%, 35%, +50%)
    const stats = [
      { val: '40%', lbl: 'Time Saved', color: '#F59E0B' },
      { val: '30%', lbl: 'Cost Reduced', color: '#10B981' },
      { val: '+25%', lbl: 'Growth', color: '#3B82F6' },
      { val: '35%', lbl: 'Accuracy', color: '#EAB308' },
      { val: '+50%', lbl: 'Engagement', color: '#6366F1' },
    ];
    const progress = easeOutCubic(Math.min(1, localTime / 1.8));
    stats.forEach((st, idx) => {
      const cx = baseX + 48 + idx * 112;
      const cy = baseY + 120;
      const r = 36 * progress;

      ctx.fillStyle = st.color;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = 'rgba(255,255,255,0.6)';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.fillStyle = '#FFFFFF';
      ctx.textAlign = 'center';
      ctx.font = '900 18px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(st.val, cx, cy + 5);

      ctx.fillStyle = '#FDE68A';
      ctx.font = '700 11px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(st.lbl, cx, cy + 52);
    });
    ctx.textAlign = 'left';
  }
  ctx.restore();
}

export function renderCorporateVideoFrame(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  timeSec: number,
  assets: VideoAssets,
  showSubtitles = true
) {
  const scene = getSceneAtTime(timeSec);
  const localTime = Math.max(0, timeSec - scene.startSec);
  const sceneDur = scene.endSec - scene.startSec;
  const enterProgress = easeOutCubic(Math.min(1, localTime / 0.9));
  const exitAlpha =
    localTime > sceneDur - 0.5 ? Math.max(0, (sceneDur - localTime) / 0.5) : 1;

  ctx.clearRect(0, 0, width, height);
  drawBackgroundForScene(ctx, width, height, scene, timeSec);

  ctx.save();
  ctx.globalAlpha = exitAlpha;

  if (scene.id === 1) {
    // SCENE 1: Brand Reveal & Tagline on Sleek White & Royal Blue Studio Backdrop
    const logoScale = 0.85 + 0.15 * easeOutCubic(Math.min(1, localTime / 2.2));
    const metallic = easeInOutQuad(Math.min(1, Math.max(0, (localTime - 1.5) / 4)));
    drawCircularLogoEmblem(
      ctx,
      assets.logoImg,
      width * 0.34,
      height * 0.43,
      height * 0.25 * logoScale,
      timeSec,
      metallic
    );

    // Brand Title & Tagline on right
    const rx = width * 0.55;
    ctx.textAlign = 'left';
    ctx.fillStyle = '#0F172A';
    ctx.font = '900 44px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('SAMNVYA', rx, height * 0.31);

    ctx.fillStyle = '#C2410C';
    ctx.font = '800 22px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('IMS PRIVATE LIMITED', rx, height * 0.37);

    // Royal blue pill-free highlight bar
    ctx.fillStyle = '#0B3B8C';
    drawRoundedRect(ctx, rx, height * 0.41, 460, 4, 2);
    ctx.fill();

    // Zooming Tagline: "Innovate... Transform... Grow..."
    const tagAlpha = easeOutCubic(Math.min(1, Math.max(0, (localTime - 2.0) / 1.4)));
    ctx.save();
    ctx.globalAlpha = tagAlpha * exitAlpha;
    ctx.fillStyle = '#1E3A8A';
    ctx.font = '800 28px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Innovate... Transform... Grow...', rx, height * 0.49);

    ctx.fillStyle = '#334155';
    ctx.font = '600 18px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('The Direct Digital World · Women-Led Excellence', rx, height * 0.55);
    ctx.restore();

    // Top-right mini brochure preview
    drawBrochurePanel(
      ctx,
      assets.brochureImg,
      0,
      width * 0.06,
      height * 0.14,
      width * 0.12,
      height * 0.45,
      localTime,
      '#D4AF37'
    );
  } else if (scene.id === 8) {
    // SCENE 8: Glossy-to-Metallic 3D Logo Transformation & Contact End Card on Pure White Background
    const metallicTransform = easeInOutQuad(Math.min(1, Math.max(0, (localTime - 1.2) / 5.5)));
    const logoRadius = height * 0.235;
    drawCircularLogoEmblem(
      ctx,
      assets.logoImg,
      width * 0.5,
      height * 0.33,
      logoRadius,
      timeSec,
      metallicTransform
    );

    // Top studio label
    ctx.textAlign = 'center';
    ctx.fillStyle = '#64748B';
    ctx.font = '700 14px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('THE DIRECT DIGITAL WORLD · INNOVATE · TRANSFORM · GROW', width * 0.5, height * 0.065);

    // Corporate End Card Card Container
    const cardW = width * 0.86;
    const cardH = height * 0.27;
    const cardX = (width - cardW) / 2;
    const cardY = height * 0.60;

    ctx.fillStyle = '#0B1E47';
    drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 16);
    ctx.fill();

    // Brushed Gold Border
    const borderGrad = ctx.createLinearGradient(cardX, cardY, cardX + cardW, cardY + cardH);
    borderGrad.addColorStop(0, '#D4AF37');
    borderGrad.addColorStop(0.5, '#FEF08A');
    borderGrad.addColorStop(1, '#B45309');
    ctx.strokeStyle = borderGrad;
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.fillStyle = '#FDE047';
    ctx.font = '900 24px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(CORPORATE_CONTACT_INFO.company, width * 0.5, cardY + 42);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '600 17px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(
      `Phone: ${CORPORATE_CONTACT_INFO.phones}   |   Email: ${CORPORATE_CONTACT_INFO.email}`,
      width * 0.5,
      cardY + 84
    );

    ctx.fillStyle = '#93C5FD';
    ctx.font = '700 17px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(`Web: ${CORPORATE_CONTACT_INFO.web}`, width * 0.5, cardY + 118);

    ctx.fillStyle = '#E2E8F0';
    ctx.font = '500 15px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(`Address: ${CORPORATE_CONTACT_INFO.address}`, width * 0.5, cardY + 152);
  } else {
    // SCENES 2–7: Left Structured Corporate Presentation + Right Attached Brochure Panel Showcase
    const leftX = width * 0.06;
    const slideOffset = (1 - enterProgress) * 28;

    // Top Header Bar with Small Logo Emblem
    if (assets.logoImg && assets.logoImg.complete) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(leftX + 26, height * 0.09, 24, 0, Math.PI * 2);
      ctx.clip();
      ctx.drawImage(assets.logoImg, leftX + 2, height * 0.09 - 24, 48, 48);
      ctx.restore();
    }

    ctx.textAlign = 'left';
    ctx.fillStyle = '#FDE047';
    ctx.font = '800 14px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(
      `SAMNVYA IMS PRIVATE LIMITED  ·  CHAPTER 0${scene.id}`,
      leftX + 64,
      height * 0.085
    );

    ctx.fillStyle = '#94A3B8';
    ctx.font = '600 13px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(scene.tagline.toUpperCase(), leftX + 64, height * 0.115);

    // Scene Headline
    ctx.save();
    ctx.translate(0, slideOffset);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '900 40px "Plus Jakarta Sans", sans-serif';
    const titleLines = wrapTextLines(ctx, scene.title, width * 0.52);
    titleLines.forEach((line, idx) => {
      ctx.fillText(line, leftX, height * 0.21 + idx * 46);
    });

    // Gold Accent Divider
    ctx.fillStyle = scene.accentColor;
    drawRoundedRect(ctx, leftX, height * 0.24 + (titleLines.length - 1) * 46, 90, 4, 2);
    ctx.fill();

    // Animated Bullet Points
    const bulletStartY = height * 0.30 + (titleLines.length - 1) * 40;
    scene.highlights.forEach((item, idx) => {
      const itemDelay = 0.25 + idx * 0.28;
      const itemAlpha = easeOutCubic(Math.min(1, Math.max(0, (localTime - itemDelay) / 0.5)));
      ctx.save();
      ctx.globalAlpha = itemAlpha * exitAlpha;

      // Bullet square
      ctx.fillStyle = scene.accentColor;
      drawRoundedRect(ctx, leftX, bulletStartY + idx * 44 - 13, 12, 12, 3);
      ctx.fill();

      ctx.fillStyle = '#F1F5F9';
      ctx.font = '600 19px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(item, leftX + 26, bulletStartY + idx * 44);
      ctx.restore();
    });
    ctx.restore();

    // Custom Scene Graphic (Lightbulb, Edu Pills, Security, Live, TAX, 58+ Impact Charts)
    drawSceneVisualGraphic(ctx, scene, localTime, width, height);

    // Right Column: Brochure Panel Card from Attached Image
    const panelW = width * 0.28;
    const panelH = height * 0.72;
    const panelX = width * 0.66 + (1 - enterProgress) * 40;
    const panelY = height * 0.11;
    drawBrochurePanel(
      ctx,
      assets.brochureImg,
      scene.brochurePanelIndex,
      panelX,
      panelY,
      panelW,
      panelH,
      localTime,
      scene.accentColor
    );
  }

  ctx.restore();

  // Lower-third Synchronized Narration Subtitle Bar (High Contrast, Clean)
  if (showSubtitles) {
    const subH = 62;
    const subY = height - subH - 14;
    const subX = width * 0.06;
    const subW = width * 0.88;

    ctx.save();
    ctx.fillStyle = scene.id === 8 ? 'rgba(11, 30, 71, 0.92)' : 'rgba(4, 10, 26, 0.84)';
    drawRoundedRect(ctx, subX, subY, subW, subH, 12);
    ctx.fill();
    ctx.strokeStyle = 'rgba(212, 175, 55, 0.45)';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '600 16px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    const subLines = wrapTextLines(ctx, scene.voiceover, subW - 44);
    const startLineY = subLines.length > 1 ? subY + 25 : subY + 37;
    subLines.slice(0, 2).forEach((l, i) => {
      ctx.fillText(l, width * 0.5, startLineY + i * 22);
    });
    ctx.restore();
  }

  // Thin Progress Bar at very bottom edge
  const pct = Math.max(0, Math.min(1, timeSec / CORPORATE_VIDEO_DURATION));
  ctx.fillStyle = 'rgba(255,255,255,0.18)';
  ctx.fillRect(0, height - 4, width, 4);
  ctx.fillStyle = '#D4AF37';
  ctx.fillRect(0, height - 4, width * pct, 4);
}

/**
 * Generates a rich 140-second stereo corporate soundtrack buffer using OfflineAudioContext.
 * Uplifting D-major corporate ambient pads, gentle arpeggio, soft pulse & scene chimes.
 */
export async function generateCorporateSoundtrackBuffer(
  durationSec = CORPORATE_VIDEO_DURATION,
  sampleRate = 44100
): Promise<AudioBuffer> {
  const OfflineCtx =
    window.OfflineAudioContext ||
    (window as unknown as { webkitOfflineAudioContext: typeof OfflineAudioContext }).webkitOfflineAudioContext;
  const ctx = new OfflineCtx(2, Math.ceil(durationSec * sampleRate), sampleRate);

  // Master compressor/gain for clean studio loudness
  const masterGain = ctx.createGain();
  masterGain.gain.value = 0.55;
  masterGain.connect(ctx.destination);

  // Uplifting Corporate Progression: Dmaj -> A -> Bm -> G (4s per chord = 16s loop)
  const chords = [
    [146.83, 220.0, 293.66, 369.99], // D major
    [110.0, 220.0, 277.18, 329.63],  // A major
    [123.47, 246.94, 293.66, 369.99], // B minor
    [98.0, 196.0, 246.94, 293.66],   // G major
  ];

  const chordStep = 4.0;
  for (let t = 0; t < durationSec; t += chordStep) {
    const chord = chords[Math.floor(t / chordStep) % chords.length];
    const dur = Math.min(chordStep, durationSec - t);

    chord.forEach((freq) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);

      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(0.065, t + 0.6);
      gain.gain.setValueAtTime(0.065, Math.max(t + 0.6, t + dur - 0.8));
      gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);

      osc.connect(gain);
      gain.connect(masterGain);
      osc.start(t);
      osc.stop(t + dur + 0.05);
    });
  }

  // Gentle Digital Corporate Marimba Arpeggio (every 0.5s)
  const arpScale = [587.33, 739.99, 880.0, 1174.66, 880.0, 739.99]; // D5, F#5, A5, D6
  for (let t = 0; t < durationSec - 0.5; t += 0.5) {
    const stepIdx = Math.floor(t * 2);
    const freq = arpScale[stepIdx % arpScale.length];
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, t);

    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(0.045, t + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.42);

    osc.connect(gain);
    gain.connect(masterGain);
    osc.start(t);
    osc.stop(t + 0.45);
  }

  // Soft Warm Chimes at each Scene Boundary
  CORPORATE_VIDEO_SCENES.forEach((scene) => {
    const t = scene.startSec;
    if (t >= durationSec) return;
    [587.33, 880.0, 1174.66].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t + idx * 0.09);

      gain.gain.setValueAtTime(0.0001, t + idx * 0.09);
      gain.gain.linearRampToValueAtTime(0.11, t + idx * 0.09 + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + idx * 0.09 + 1.1);

      osc.connect(gain);
      gain.connect(masterGain);
      osc.start(t + idx * 0.09);
      osc.stop(t + idx * 0.09 + 1.2);
    });
  });

  return await ctx.startRendering();
}

/**
 * Fast-renders the full 140s 1280x720 HD Corporate Profile Video with Soundtrack.
 * Uses WebCodecs (MP4 H.264 + AAC) when supported for ~8 second export,
 * and falls back seamlessly to MediaRecorder (WebM) if WebCodecs is unavailable.
 */
export async function exportCorporateProfileVideo(
  assets: VideoAssets,
  onProgress: (pct: number, status: string) => void
): Promise<{ blob: Blob; filename: string }> {
  const width = 1280;
  const height = 720;
  const fps = 24;
  const totalFrames = CORPORATE_VIDEO_DURATION * fps;

  onProgress(0.03, 'Synthesizing corporate studio soundtrack...');
  const audioBuffer = await generateCorporateSoundtrackBuffer(CORPORATE_VIDEO_DURATION, 44100);

  // Check WebCodecs VideoEncoder support
  const hasWebCodecs =
    typeof VideoEncoder !== 'undefined' && typeof VideoFrame !== 'undefined';

  if (hasWebCodecs) {
    try {
      const candidateCodecs = ['avc1.42001f', 'avc1.4d001f', 'avc1.64001f'];
      let supportedVideoCodec: string | null = null;
      for (const codec of candidateCodecs) {
        const res = await VideoEncoder.isConfigSupported({
          codec,
          width,
          height,
          bitrate: 2_800_000,
          framerate: fps,
        });
        if (res.supported) {
          supportedVideoCodec = codec;
          break;
        }
      }

      if (supportedVideoCodec) {
        let useAudioEncoder = false;
        if (typeof AudioEncoder !== 'undefined' && typeof AudioData !== 'undefined') {
          try {
            const aRes = await AudioEncoder.isConfigSupported({
              codec: 'mp4a.40.2',
              sampleRate: 44100,
              numberOfChannels: 2,
              bitrate: 128_000,
            });
            useAudioEncoder = Boolean(aRes.supported);
          } catch {
            useAudioEncoder = false;
          }
        }

        const muxer = new Muxer({
          target: new ArrayBufferTarget(),
          video: {
            codec: 'avc',
            width,
            height,
          },
          audio: useAudioEncoder
            ? {
                codec: 'aac',
                numberOfChannels: 2,
                sampleRate: 44100,
              }
            : undefined,
          fastStart: 'in-memory',
        });

        const videoEncoder = new VideoEncoder({
          output: (chunk, meta) => muxer.addVideoChunk(chunk, meta),
          error: (e) => console.error('VideoEncoder error:', e),
        });

        videoEncoder.configure({
          codec: supportedVideoCodec,
          width,
          height,
          bitrate: 2_800_000,
          framerate: fps,
        });

        let audioEncoder: AudioEncoder | null = null;
        if (useAudioEncoder) {
          audioEncoder = new AudioEncoder({
            output: (chunk, meta) => muxer.addAudioChunk(chunk, meta),
            error: (e) => console.error('AudioEncoder error:', e),
          });
          audioEncoder.configure({
            codec: 'mp4a.40.2',
            sampleRate: 44100,
            numberOfChannels: 2,
            bitrate: 128_000,
          });

          onProgress(0.08, 'Encoding stereo corporate soundtrack...');
          const left = audioBuffer.getChannelData(0);
          const right = audioBuffer.getChannelData(1);
          const chunkFrames = 44100; // 1 second chunks
          for (let offset = 0; offset < left.length; offset += chunkFrames) {
            const len = Math.min(chunkFrames, left.length - offset);
            const interleaved = new Float32Array(len * 2);
            for (let i = 0; i < len; i++) {
              interleaved[i * 2] = left[offset + i];
              interleaved[i * 2 + 1] = right[offset + i];
            }
            const audioData = new AudioData({
              format: 'f32',
              sampleRate: 44100,
              numberOfFrames: len,
              numberOfChannels: 2,
              timestamp: Math.round((offset / 44100) * 1_000_000),
              data: interleaved,
            });
            audioEncoder.encode(audioData);
            audioData.close();
          }
        }

        const offscreen = document.createElement('canvas');
        offscreen.width = width;
        offscreen.height = height;
        const ctx = offscreen.getContext('2d')!;

        for (let frameIdx = 0; frameIdx < totalFrames; frameIdx++) {
          const timeSec = frameIdx / fps;
          renderCorporateVideoFrame(ctx, width, height, timeSec, assets, true);

          const frame = new VideoFrame(offscreen, {
            timestamp: Math.round((frameIdx / fps) * 1_000_000),
            duration: Math.round((1 / fps) * 1_000_000),
          });

          videoEncoder.encode(frame, { keyFrame: frameIdx % (fps * 2) === 0 });
          frame.close();

          if (videoEncoder.encodeQueueSize > 8) {
            await new Promise((r) => setTimeout(r, 8));
          } else if (frameIdx % 24 === 0) {
            const pct = 0.1 + 0.85 * (frameIdx / totalFrames);
            const sec = Math.floor(timeSec);
            onProgress(pct, `Rendering HD Scene Frame (${sec}s / ${CORPORATE_VIDEO_DURATION}s)...`);
            await new Promise((r) => setTimeout(r, 0));
          }
        }

        onProgress(0.96, 'Finalizing MP4 video container...');
        await videoEncoder.flush();
        if (audioEncoder) {
          await audioEncoder.flush();
        }
        muxer.finalize();

        const { buffer } = muxer.target;
        return {
          blob: new Blob([buffer], { type: 'video/mp4' }),
          filename: 'SAMNVYA_IMS_Corporate_Profile_2026.mp4',
        };
      }
    } catch (err) {
      console.warn('WebCodecs MP4 export failed, switching to MediaRecorder WebM fallback:', err);
    }
  }

  // Fallback: MediaRecorder real-time capture (WebM)
  onProgress(0.1, 'Preparing browser video recorder (WebM)...');
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;
  const stream = canvas.captureStream(24);

  const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  const audioCtx = new AudioCtx();
  const dest = audioCtx.createMediaStreamDestination();
  const src = audioCtx.createBufferSource();
  src.buffer = audioBuffer;
  src.connect(dest);
  dest.stream.getAudioTracks().forEach((t) => stream.addTrack(t));

  const mime = MediaRecorder.isTypeSupported('video/webm;codecs=vp9,opus')
    ? 'video/webm;codecs=vp9,opus'
    : 'video/webm';
  const recorder = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 2_500_000 });
  const chunks: Blob[] = [];
  recorder.ondataavailable = (e) => {
    if (e.data.size > 0) chunks.push(e.data);
  };

  return await new Promise((resolve) => {
    recorder.onstop = () => {
      audioCtx.close();
      resolve({
        blob: new Blob(chunks, { type: mime }),
        filename: 'SAMNVYA_IMS_Corporate_Profile_2026.webm',
      });
    };

    const startTime = performance.now();
    recorder.start(500);
    src.start();

    const tick = () => {
      const elapsed = (performance.now() - startTime) / 1000;
      if (elapsed >= CORPORATE_VIDEO_DURATION) {
        recorder.stop();
        return;
      }
      renderCorporateVideoFrame(ctx, width, height, elapsed, assets, true);
      onProgress(
        0.1 + 0.88 * (elapsed / CORPORATE_VIDEO_DURATION),
        `Recording WebM (${Math.floor(elapsed)}s / ${CORPORATE_VIDEO_DURATION}s)...`
      );
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
}
