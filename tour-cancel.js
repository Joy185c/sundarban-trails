document.addEventListener('DOMContentLoaded', () => {
  const canvas = document.getElementById('posterCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const SIZE = 1080;

  const CAPTION_BANK = {
    'টাকা নাই ভাই!': [
      'পকেট খালি, কিন্তু\nঅজুহাতের অভাব নাই!',
      'ট্যুরের সময় টাকা নাই,\nকিন্তু বিরিয়ানির সময় ঠিকই আছে!'
    ],
    'পরীক্ষা সামনে!': [
      'বই খোলে না সারাবছর,\nট্যুরের সময়ই যত পড়াশোনা!',
      'পরীক্ষার দোহাই দিয়ে\nপাহাড় দেখা মিস করলো!'
    ],
    'বাসায় যেতে দিচ্ছে না!': [
      'বয়স ২৫+, তবুও নাকি\nআম্মু-আব্বু পারমিশন দেয় না!',
      'গেট পর্যন্ত এসেও\nবাসার কলে ইউ-টার্ন!'
    ],
    'ঘুম থেকে উঠতে পারবো না!': [
      'সকাল ৬টার বাস মিস,\nকারণ ঘুমই নাকি আসল ট্যুর!',
      '১০টা অ্যালার্ম দিয়েও\nউঠতে পারলো না বীর!'
    ],
    'আব্বু ডাকছে!': [
      'ব্যাগ কাঁধে নিয়েও\nআব্বুর এক ডাকেই গায়েব!',
      'ট্যুরের দিনেই নাকি\nবাসার সব জরুরি কাজ!'
    ],
    'পরে জানাবো!': [
      '"পরে জানাবো" বলেই\nপুরো ট্যুরটাই ভ্যানিশ!',
      'রিপ্লাই দেয় ৩ দিন পর,\nযখন সবাই ফিরে এসেছে!'
    ],
    'শরীর ভালো না!': [
      'ট্যুরের আগের রাতেই\nরহস্যময় জ্বর আসে!',
      'বাস ছাড়ার পরই নাকি\nএকদম সুস্থ হয়ে যায়!'
    ],
    '__custom__': [
      'ব্যাগ গুছিয়ে রাখলাম,\nআর উনি লাস্ট মিনিটে গায়েব!',
      'প্ল্যানিংয়ে সবার আগে,\nযাওয়ার দিনে নিখোঁজ!'
    ]
  };

  let state = {
    img: null,
    zoom: 1,
    panX: 0,
    panY: 0,
    name: '',
    excuse: 'টাকা নাই ভাই!',
    customExcuse: '',
    captionIndex: 0,
    caption: CAPTION_BANK['টাকা নাই ভাই!'][0]
  };

  const dropZone = document.getElementById('dropZone');
  const photoInput = document.getElementById('photoInput');
  const fileErr = document.getElementById('fileErr');
  const zoomRange = document.getElementById('zoomRange');
  const panXRange = document.getElementById('panXRange');
  const panYRange = document.getElementById('panYRange');
  const friendName = document.getElementById('friendName');
  const customWrap = document.getElementById('customExcuseWrap');
  const customInput = document.getElementById('customExcuse');
  const customCount = document.getElementById('customCount');
  const captionInput = document.getElementById('captionInput');
  const tryCaptionBtn = document.getElementById('tryCaptionBtn');
  const resetPosterBtn = document.getElementById('resetPosterBtn');
  const downloadBtn = document.getElementById('downloadBtn');
  const shareBtn = document.getElementById('shareBtn');
  const joinBtn = document.getElementById('joinBtn');

  const consentBackdrop = document.getElementById('consentBackdrop');
  const closeConsent = document.getElementById('closeConsent');
  const cancelConsent = document.getElementById('cancelConsent');
  const consentForm = document.getElementById('consentForm');
  const consentStatus = document.getElementById('consentStatus');
  const publicNameInput = document.getElementById('publicName');

  captionInput.value = state.caption;

  // Photo box geometry inside tilted frame
  const FRAME_CX = SIZE / 2;
  const FRAME_CY = 468;
  const FRAME_W = 460;
  const FRAME_H = 440;
  const FRAME_ANGLE = -0.032;

  function wrapLines(c, text, maxW) {
    const words = String(text || '').split(/\s+/);
    const lines = [];
    let cur = '';
    for (const w of words) {
      const test = cur ? cur + ' ' + w : w;
      if (c.measureText(test).width > maxW && cur) {
        lines.push(cur);
        cur = w;
      } else {
        cur = test;
      }
    }
    if (cur) lines.push(cur);
    return lines;
  }

  function drawBrushStroke(c, cx, cy, w, h, color, tilt = -0.015) {
    c.save();
    c.translate(cx, cy);
    c.rotate(tilt);
    c.fillStyle = color;
    c.beginPath();
    c.moveTo(-w / 2 + 12, -h / 2 + 4);
    c.quadraticCurveTo(0, -h / 2 - 4, w / 2 - 8, -h / 2 + 2);
    c.quadraticCurveTo(w / 2 + 8, 0, w / 2 - 14, h / 2 - 2);
    c.quadraticCurveTo(0, h / 2 + 5, -w / 2 + 10, h / 2 - 3);
    c.quadraticCurveTo(-w / 2 - 8, 0, -w / 2 + 12, -h / 2 + 4);
    c.closePath();
    c.fill();
    c.restore();
  }

  // 1. Background: Warm ivory / cream paper + subtle natural grain
  function drawBackground() {
    ctx.fillStyle = '#faf5e8';
    ctx.fillRect(0, 0, SIZE, SIZE);

    const grad = ctx.createRadialGradient(SIZE / 2, SIZE / 2, 180, SIZE / 2, SIZE / 2, 740);
    grad.addColorStop(0, 'rgba(255,255,255,0.45)');
    grad.addColorStop(1, 'rgba(226,214,186,0.35)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, SIZE, SIZE);

    ctx.save();
    ctx.fillStyle = 'rgba(16, 59, 44, 0.028)';
    for (let i = 0; i < 420; i++) {
      const rx = (i * 173 + 29) % SIZE;
      const ry = (i * 271 + 47) % SIZE;
      ctx.fillRect(rx, ry, 2, 2);
    }
    ctx.restore();

    // Subtle vintage inner border
    ctx.strokeStyle = 'rgba(16, 59, 44, 0.14)';
    ctx.lineWidth = 2;
    ctx.strokeRect(24, 24, SIZE - 48, SIZE - 48);
  }

  // 2. Top-left Sundarban Trails logo + Top-right handwritten tagline & birds
  function drawLogo() {
    ctx.save();
    // Small mountain/mangrove travel illustration above logo
    ctx.strokeStyle = '#103b2c';
    ctx.lineWidth = 2.4;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(56, 78);
    ctx.lineTo(74, 54);
    ctx.lineTo(88, 70);
    ctx.lineTo(100, 58);
    ctx.lineTo(116, 78);
    ctx.stroke();

    ctx.fillStyle = '#e2b73f';
    ctx.beginPath();
    ctx.arc(106, 52, 6, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#103b2c';
    ctx.textAlign = 'left';
    ctx.font = '800 17px Manrope, sans-serif';
    ctx.fillText('SUNDARBAN TRAILS', 54, 100);
    ctx.fillStyle = '#5f7a58';
    ctx.font = '600 11px Manrope, sans-serif';
    ctx.fillText('TRAVEL WITH NATURE', 54, 116);

    // Top-right handwritten message + minimal birds
    ctx.textAlign = 'right';
    ctx.fillStyle = '#103b2c';
    ctx.font = '700 28px Caveat, cursive';
    ctx.fillText('Explore Bangladesh With Us', SIZE - 52, 76);

    ctx.strokeStyle = '#43564a';
    ctx.lineWidth = 2;
    const drawBird = (bx, by, s) => {
      ctx.beginPath();
      ctx.moveTo(bx - 10 * s, by + 3 * s);
      ctx.quadraticCurveTo(bx - 4 * s, by - 4 * s, bx, by + 2 * s);
      ctx.quadraticCurveTo(bx + 4 * s, by - 4 * s, bx + 10 * s, by + 3 * s);
      ctx.stroke();
    };
    drawBird(SIZE - 135, 98, 1);
    drawBird(SIZE - 105, 110, 0.8);
    drawBird(SIZE - 80, 94, 0.7);
    ctx.restore();
  }

  // 3. Main Headline: Large bold brush-style "WANTED!"
  function drawHeadline() {
    ctx.save();
    ctx.textAlign = 'center';
    ctx.fillStyle = '#103b2c';
    ctx.font = '400 108px "Permanent Marker", Manrope, sans-serif';
    ctx.fillText('WANTED!', SIZE / 2, 168);
    ctx.restore();
  }

  // 4. Subheadline: "Tour Cancel Suspect" on mustard-yellow brush-stroke
  function drawSubheadline() {
    drawBrushStroke(ctx, SIZE / 2, 212, 390, 48, '#e2b73f', -0.01);
    ctx.save();
    ctx.textAlign = 'center';
    ctx.fillStyle = '#08291e';
    ctx.font = '700 34px Caveat, Manrope, cursive';
    ctx.fillText('Tour Cancel Suspect', SIZE / 2, 223);
    ctx.restore();
  }

  // 5. Center Photo Frame: Slightly tilted white frame with soft shadow & clipped photo
  function drawPhotoFrame() {
    ctx.save();
    ctx.translate(FRAME_CX, FRAME_CY);
    ctx.rotate(FRAME_ANGLE);

    ctx.shadowColor = 'rgba(11, 43, 29, 0.22)';
    ctx.shadowBlur = 26;
    ctx.shadowOffsetX = 4;
    ctx.shadowOffsetY = 12;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-FRAME_W / 2 - 18, -FRAME_H / 2 - 18, FRAME_W + 36, FRAME_H + 54);
    ctx.shadowColor = 'transparent';

    ctx.strokeStyle = 'rgba(16, 59, 44, 0.14)';
    ctx.lineWidth = 2;
    ctx.strokeRect(-FRAME_W / 2 - 18, -FRAME_H / 2 - 18, FRAME_W + 36, FRAME_H + 54);

    // Clip photo inside frame
    ctx.beginPath();
    ctx.rect(-FRAME_W / 2, -FRAME_H / 2, FRAME_W, FRAME_H);
    ctx.clip();

    if (!state.img) {
      ctx.fillStyle = '#e6ede2';
      ctx.fillRect(-FRAME_W / 2, -FRAME_H / 2, FRAME_W, FRAME_H);
      ctx.fillStyle = '#103b2c';
      ctx.textAlign = 'center';
      ctx.font = '600 26px "Hind Siliguri", sans-serif';
      ctx.fillText('বন্ধুর ছবি আপলোড করুন', 0, -8);
      ctx.font = '400 18px "Hind Siliguri", sans-serif';
      ctx.fillStyle = '#5c6b60';
      ctx.fillText('(JPG, PNG, WebP · সর্বোচ্চ ৮ MB)', 0, 26);
    } else {
      const iw = state.img.naturalWidth;
      const ih = state.img.naturalHeight;
      const baseScale = Math.max(FRAME_W / iw, FRAME_H / ih);
      const scale = baseScale * state.zoom;
      const dw = iw * scale;
      const dh = ih * scale;
      const maxShiftX = Math.max(0, (dw - FRAME_W) / 2);
      const maxShiftY = Math.max(0, (dh - FRAME_H) / 2);
      const dx = -dw / 2 + (state.panX / 100) * Math.max(maxShiftX, FRAME_W * 0.25);
      const dy = -dh / 2 + (state.panY / 100) * Math.max(maxShiftY, FRAME_H * 0.25);
      ctx.drawImage(state.img, dx, dy, dw, dh);
    }
    ctx.restore();
  }

  // 6. CANCELLED Stamp: Upper-right of photo, slightly rotated red rectangular stamp
  function drawCancelledStamp() {
    ctx.save();
    ctx.translate(718, 290);
    ctx.rotate(0.18);

    ctx.fillStyle = 'rgba(250, 245, 232, 0.85)';
    ctx.fillRect(-108, -32, 216, 64);

    ctx.strokeStyle = '#b91c1c';
    ctx.lineWidth = 5;
    ctx.strokeRect(-108, -32, 216, 64);
    ctx.lineWidth = 1.5;
    ctx.strokeRect(-101, -25, 202, 50);

    ctx.fillStyle = '#b91c1c';
    ctx.textAlign = 'center';
    ctx.font = '800 32px Manrope, sans-serif';
    ctx.fillText('CANCELLED', 0, 11);

    // Subtle distressed stamp specks
    ctx.fillStyle = 'rgba(250, 245, 232, 0.45)';
    for (let i = 0; i < 36; i++) {
      ctx.fillRect(((i * 37) % 190) - 95, ((i * 19) % 44) - 22, 3, 2);
    }
    ctx.restore();
  }

  // 7. Left Photo Annotation: Name + curved hand-drawn arrow
  function drawNameAnnotation() {
    const nameText = state.name.trim() || 'The Mystery Friend';
    ctx.save();
    ctx.textAlign = 'left';
    ctx.fillStyle = '#5f7a58';
    ctx.font = '700 30px Caveat, cursive';
    ctx.fillText('Name:', 52, 390);

    ctx.fillStyle = '#103b2c';
    ctx.font = '700 28px "Hind Siliguri", Caveat, sans-serif';
    const lines = wrapLines(ctx, nameText, 210);
    lines.slice(0, 2).forEach((ln, i) => ctx.fillText(ln, 52, 428 + i * 34));

    // Curved hand-drawn arrow pointing right toward photo
    ctx.strokeStyle = '#103b2c';
    ctx.lineWidth = 2.8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(155, 476);
    ctx.quadraticCurveTo(215, 504, 268, 472);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(256, 466);
    ctx.lineTo(270, 471);
    ctx.lineTo(261, 484);
    ctx.stroke();
    ctx.restore();
  }

  // 8. Right Photo Annotation: Reason + mustard-yellow highlight
  function drawExcuseAnnotation() {
    const activeExcuse = state.excuse === '__custom__'
      ? (state.customExcuse.trim() || 'কোনো একটা অজুহাত!')
      : state.excuse;

    ctx.save();
    ctx.textAlign = 'left';
    ctx.fillStyle = '#5f7a58';
    ctx.font = '700 30px Caveat, cursive';
    ctx.fillText('Reason:', 812, 412);

    ctx.font = '700 24px "Hind Siliguri", sans-serif';
    const lines = wrapLines(ctx, activeExcuse, 224).slice(0, 3);
    lines.forEach((ln, i) => {
      const ly = 452 + i * 38;
      const lw = Math.min(230, ctx.measureText(ln).width + 24);
      drawBrushStroke(ctx, 812 + lw / 2 - 8, ly - 8, lw, 30, '#e2b73f', 0.01);
      ctx.fillStyle = '#08291e';
      ctx.fillText(ln, 812, ly);
    });

    // Small curved arrow pointing left toward photo
    ctx.strokeStyle = '#103b2c';
    ctx.lineWidth = 2.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(824, 386);
    ctx.quadraticCurveTo(796, 368, 768, 384);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(778, 374);
    ctx.lineTo(766, 385);
    ctx.lineTo(781, 390);
    ctx.stroke();
    ctx.restore();
  }

  // 9. Lower Main Caption: Warm cream torn-paper strip + 2-line Bengali caption
  function drawFunnyCaption() {
    ctx.save();
    ctx.shadowColor = 'rgba(11, 43, 29, 0.14)';
    ctx.shadowBlur = 18;
    ctx.shadowOffsetY = 6;
    ctx.fillStyle = '#f3ebda';

    const topY = 724;
    const botY = 892;
    ctx.beginPath();
    ctx.moveTo(46, topY);
    for (let x = 70; x <= SIZE - 46; x += 28) {
      ctx.lineTo(x, topY + ((x * 13) % 7) - 3);
    }
    ctx.lineTo(SIZE - 46, botY);
    for (let x = SIZE - 70; x >= 46; x -= 28) {
      ctx.lineTo(x, botY + ((x * 17) % 7) - 3);
    }
    ctx.closePath();
    ctx.fill();
    ctx.shadowColor = 'transparent';

    ctx.strokeStyle = 'rgba(16, 59, 44, 0.12)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Render 2-line Bengali caption (line 1 forest green, line 2 deep red)
    const rawLines = state.caption.trim().split('\n').filter(Boolean);
    let line1 = rawLines[0] || '';
    let line2 = rawLines.slice(1).join(' ');
    ctx.font = '700 40px "Hind Siliguri", sans-serif';
    ctx.textAlign = 'center';

    if (!line2) {
      const wrapped = wrapLines(ctx, line1, SIZE - 160);
      line1 = wrapped[0] || '';
      line2 = wrapped.slice(1).join(' ');
    }

    if (line2) {
      ctx.fillStyle = '#103b2c';
      ctx.fillText(line1, SIZE / 2, 796);
      ctx.fillStyle = '#b91c1c';
      ctx.fillText(line2, SIZE / 2, 852);
    } else {
      ctx.fillStyle = '#103b2c';
      ctx.fillText(line1, SIZE / 2, 822);
    }
    ctx.restore();
  }

  // 10. Nature Illustrations: Muted green mangrove silhouettes + small boat & water reflection
  function drawNatureIllustrations() {
    ctx.save();
    ctx.fillStyle = 'rgba(72, 108, 78, 0.28)';

    // Left mangrove silhouette
    const drawTree = (tx, ty, s) => {
      ctx.beginPath();
      ctx.moveTo(tx - 4 * s, ty);
      ctx.lineTo(tx - 2 * s, ty - 45 * s);
      ctx.lineTo(tx + 2 * s, ty - 45 * s);
      ctx.lineTo(tx + 4 * s, ty);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(tx, ty - 55 * s, 22 * s, 0, Math.PI * 2);
      ctx.arc(tx - 16 * s, ty - 44 * s, 16 * s, 0, Math.PI * 2);
      ctx.arc(tx + 16 * s, ty - 44 * s, 16 * s, 0, Math.PI * 2);
      ctx.fill();
    };
    drawTree(84, 1052, 1.15);
    drawTree(136, 1054, 0.85);
    drawTree(SIZE - 86, 1052, 1.05);

    // Traditional boat & water reflection on lower left
    ctx.fillStyle = 'rgba(16, 59, 44, 0.42)';
    ctx.beginPath();
    ctx.moveTo(175, 1018);
    ctx.quadraticCurveTo(222, 1034, 272, 1016);
    ctx.lineTo(256, 1028);
    ctx.quadraticCurveTo(222, 1038, 188, 1028);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = 'rgba(95, 122, 88, 0.35)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(164, 1038);
    ctx.lineTo(282, 1038);
    ctx.moveTo(182, 1046);
    ctx.lineTo(264, 1046);
    ctx.stroke();
    ctx.restore();
  }

  // 11. Footer Branding: Dark forest-green brush banner + Bottom-right handwritten quote & heart
  function drawFooterBranding() {
    drawBrushStroke(ctx, SIZE / 2, 974, 490, 92, '#0c3325', 0.008);

    ctx.save();
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 25px Manrope, sans-serif';
    ctx.fillText('TOUR CANCEL DEPARTMENT', SIZE / 2, 968);
    ctx.fillStyle = '#d9ef83';
    ctx.font = '700 24px Caveat, cursive';
    ctx.fillText('— Sundarban Trails —', SIZE / 2, 1002);

    // Bottom-right handwritten message + small heart
    ctx.textAlign = 'right';
    ctx.fillStyle = '#103b2c';
    ctx.font = '700 22px Caveat, cursive';
    ctx.fillText('Because Friends Cancel...', SIZE - 52, 964);
    ctx.fillText('But Memories Stay!', SIZE - 76, 990);

    // Small hand-drawn heart
    ctx.fillStyle = '#b91c1c';
    const hx = SIZE - 58;
    const hy = 984;
    ctx.beginPath();
    ctx.moveTo(hx, hy + 6);
    ctx.bezierCurveTo(hx - 10, hy - 2, hx - 8, hy - 12, hx, hy - 5);
    ctx.bezierCurveTo(hx + 8, hy - 12, hx + 10, hy - 2, hx, hy + 6);
    ctx.fill();
    ctx.restore();
  }

  function renderPoster() {
    drawBackground();
    drawNatureIllustrations();
    drawLogo();
    drawHeadline();
    drawSubheadline();
    drawPhotoFrame();
    drawCancelledStamp();
    drawNameAnnotation();
    drawExcuseAnnotation();
    drawFunnyCaption();
    drawFooterBranding();
  }

  function handleFile(file) {
    fileErr.textContent = '';
    if (!file) return;
    const allowed = ['image/jpeg', 'image/png', 'image/webp'];
    if (!allowed.includes(file.type)) {
      fileErr.textContent = 'শুধুমাত্র JPG, JPEG, PNG বা WebP ছবি আপলোড করা যাবে।';
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      fileErr.textContent = 'ছবির সাইজ সর্বোচ্চ ৮ MB হতে পারবে।';
      return;
    }
    const reader = new FileReader();
    reader.onload = ev => {
      const im = new Image();
      im.onload = () => {
        state.img = im;
        state.zoom = 1;
        state.panX = 0;
        state.panY = 0;
        zoomRange.value = 1;
        panXRange.value = 0;
        panYRange.value = 0;
        renderPoster();
      };
      im.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  }

  dropZone.addEventListener('click', () => photoInput.click());
  photoInput.addEventListener('change', e => handleFile(e.target.files[0]));
  dropZone.addEventListener('dragover', e => { e.preventDefault(); dropZone.classList.add('drag'); });
  dropZone.addEventListener('dragleave', () => dropZone.classList.remove('drag'));
  dropZone.addEventListener('drop', e => {
    e.preventDefault();
    dropZone.classList.remove('drag');
    handleFile(e.dataTransfer.files[0]);
  });

  let dragging = false, lastX = 0, lastY = 0;
  canvas.addEventListener('pointerdown', e => {
    if (!state.img) return;
    dragging = true;
    lastX = e.clientX;
    lastY = e.clientY;
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove', e => {
    if (!dragging) return;
    const dx = e.clientX - lastX;
    const dy = e.clientY - lastY;
    lastX = e.clientX;
    lastY = e.clientY;
    state.panX = Math.max(-100, Math.min(100, state.panX + dx * 0.45));
    state.panY = Math.max(-100, Math.min(100, state.panY + dy * 0.45));
    panXRange.value = Math.round(state.panX);
    panYRange.value = Math.round(state.panY);
    renderPoster();
  });
  canvas.addEventListener('pointerup', () => { dragging = false; });

  zoomRange.addEventListener('input', () => { state.zoom = Number(zoomRange.value); renderPoster(); });
  panXRange.addEventListener('input', () => { state.panX = Number(panXRange.value); renderPoster(); });
  panYRange.addEventListener('input', () => { state.panY = Number(panYRange.value); renderPoster(); });
  friendName.addEventListener('input', () => { state.name = friendName.value; renderPoster(); });

  document.querySelectorAll('#excuseChips .tcd-chip').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#excuseChips .tcd-chip').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      state.excuse = btn.dataset.excuse;
      customWrap.hidden = state.excuse !== '__custom__';
      const bank = CAPTION_BANK[state.excuse] || CAPTION_BANK.__custom__;
      state.captionIndex = 0;
      state.caption = bank[0];
      captionInput.value = state.caption;
      renderPoster();
    });
  });

  customInput.addEventListener('input', () => {
    state.customExcuse = customInput.value.slice(0, 100);
    customCount.textContent = `${state.customExcuse.length}/100`;
    renderPoster();
  });

  captionInput.addEventListener('input', () => {
    state.caption = captionInput.value;
    renderPoster();
  });

  tryCaptionBtn.addEventListener('click', () => {
    const bank = CAPTION_BANK[state.excuse] || CAPTION_BANK.__custom__;
    state.captionIndex = (state.captionIndex + 1) % bank.length;
    state.caption = bank[state.captionIndex];
    captionInput.value = state.caption;
    renderPoster();
  });

  resetPosterBtn.addEventListener('click', () => {
    state.img = null;
    state.zoom = 1;
    state.panX = 0;
    state.panY = 0;
    state.name = '';
    state.excuse = 'টাকা নাই ভাই!';
    state.customExcuse = '';
    state.captionIndex = 0;
    state.caption = CAPTION_BANK['টাকা নাই ভাই!'][0];
    photoInput.value = '';
    fileErr.textContent = '';
    zoomRange.value = 1;
    panXRange.value = 0;
    panYRange.value = 0;
    friendName.value = '';
    customInput.value = '';
    customCount.textContent = '0/100';
    customWrap.hidden = true;
    captionInput.value = state.caption;
    document.querySelectorAll('#excuseChips .tcd-chip').forEach((b, i) => b.classList.toggle('active', i === 0));
    renderPoster();
  });

  async function downloadPoster() {
    if (document.fonts && document.fonts.ready) await document.fonts.ready;
    renderPoster();
    const a = document.createElement('a');
    a.download = 'sundarban-trails-tour-cancel-poster.png';
    a.href = canvas.toDataURL('image/png');
    a.click();
  }

  downloadBtn.addEventListener('click', downloadPoster);

  shareBtn.addEventListener('click', async () => {
    if (document.fonts && document.fonts.ready) await document.fonts.ready;
    renderPoster();
    if (navigator.share) {
      try {
        const blob = await new Promise(res => canvas.toBlob(res, 'image/png'));
        const file = new File([blob], 'sundarban-trails-tour-cancel-poster.png', { type: 'image/png' });
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          await navigator.share({
            title: 'Sundarban Trails — Tour Cancel Poster',
            text: 'Your Friend. Their Excuse. Our Poster!',
            files: [file]
          });
          return;
        }
        await navigator.share({ title: 'Tour Cancel Keno? | Sundarban Trails', url: location.href });
        return;
      } catch (_) {}
    }
    downloadPoster();
  });

  // Consent Modal
  joinBtn.addEventListener('click', () => {
    if (!state.img) {
      fileErr.textContent = 'পাবলিশ করার আগে অনুগ্রহ করে একটি ছবি আপলোড করুন।';
      dropZone.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    publicNameInput.value = state.name.trim();
    consentStatus.textContent = '';
    consentBackdrop.hidden = false;
  });
  const closeModal = () => { consentBackdrop.hidden = true; };
  closeConsent.addEventListener('click', closeModal);
  cancelConsent.addEventListener('click', closeModal);

  function optimizePosterForUpload() {
    const formats = [
      ['image/webp', 0.86],
      ['image/webp', 0.72],
      ['image/jpeg', 0.85],
      ['image/jpeg', 0.72],
      ['image/jpeg', 0.58]
    ];
    let best = canvas.toDataURL('image/jpeg', 0.82);
    for (const [mime, q] of formats) {
      const out = canvas.toDataURL(mime, q);
      if (!out.startsWith(`data:${mime};base64,`)) continue;
      const bytes = Math.round((out.length - out.indexOf(',') - 1) * 0.75);
      best = out;
      if (bytes >= 50 * 1024 && bytes <= 950 * 1024) return { dataUrl: out, bytes };
    }
    const bytes = Math.round((best.length - best.indexOf(',') - 1) * 0.75);
    return { dataUrl: best, bytes };
  }

  consentForm.addEventListener('submit', async e => {
    e.preventDefault();
    if (!document.getElementById('c1').checked || !document.getElementById('c2').checked || !document.getElementById('c3').checked) {
      consentStatus.textContent = 'অনুগ্রহ করে তিনটি সম্মতি বক্সেই টিক দিন।';
      return;
    }
    consentStatus.textContent = 'অপ্টিমাইজ ও জমা হচ্ছে...';
    if (document.fonts && document.fonts.ready) await document.fonts.ready;
    renderPoster();
    const { dataUrl: posterDataUrl, bytes } = optimizePosterForUpload();
    const kb = Math.round(bytes / 1024);
    const payload = {
      display_name: publicNameInput.value.trim(),
      excuse: state.excuse === '__custom__' ? 'Custom' : state.excuse,
      custom_excuse: state.excuse === '__custom__' ? state.customExcuse.trim() : '',
      funny_caption: state.caption.trim(),
      template: 'wanted',
      posterDataUrl,
      consent_given: true,
      subject_permission: true
    };
    try {
      const res = await fetch('/api/tcd/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        const d = await res.json();
        consentStatus.innerHTML = `সফলভাবে প্রকাশিত হয়েছে (<strong>${d.department_code}</strong> · ${kb} KB)! <a href="tour-cancel-department.html?id=${encodeURIComponent(d.department_code)}" style="text-decoration:underline;font-weight:700">এখনই দেখুন ↗</a>`;
        consentForm.reset();
        return;
      }
    } catch (_) {}
    try {
      const arr = JSON.parse(localStorage.getItem('st-tcd-posts') || '[]');
      const code = `TCD-${String(arr.length + 1).padStart(5, '0')}`;
      arr.unshift({ ...payload, department_code: code, poster_url: posterDataUrl, status: 'approved', created_at: new Date().toISOString().slice(0, 19).replace('T', ' ') });
      localStorage.setItem('st-tcd-posts', JSON.stringify(arr));
      consentStatus.innerHTML = `সরাসরি প্রকাশিত হয়েছে (<strong>${code}</strong>)! <a href="tour-cancel-department.html?id=${encodeURIComponent(code)}" style="text-decoration:underline;font-weight:700">এখনই দেখুন ↗</a>`;
      consentForm.reset();
    } catch (_) {
      consentStatus.textContent = 'প্রকাশ করা সম্ভব হয়নি—ডাউনলোড করে সংরক্ষণ করুন।';
    }
  });

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(renderPoster);
  }
  renderPoster();
});
