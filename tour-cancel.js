document.addEventListener('DOMContentLoaded', () => {
  const canvas = document.getElementById('posterCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const SIZE = 1080;

  const CAPTIONS = [
    'ব্যাগ গুছিয়ে রাখলাম, আর উনি শেষ মুহূর্তে বললেন— "ভাই, আজকে হবে না!"',
    'গ্রুপের সবার ছুটি ম্যানেজ হলো, শুধু ওনার ঘুম আর বাসার পারমিশন ম্যানেজ হলো না।',
    'ট্যুরের আগের রাতে হঠাৎ রহস্যময় জ্বর ও অদৃশ্য কাজের চাপের বিশ্বরেকর্ড!',
    'টিকিট কাটার সময় লাপাত্তা, আর ছবি আপলোডের সময় প্রথম কমেন্ট— "আমাকে নিলি না?"',
    'প্রতিবার বলে "কনফার্ম!", কিন্তু বাস ছাড়ার ২ ঘণ্টা আগে ফোন সুইচ অফ।',
    'প্ল্যানিং গ্রুপে সবচেয়ে অ্যাক্টিভ, কিন্তু যাওয়ার দিনেই সবচেয়ে বড় অজুহাত!',
    'বাজেট, ছুটি, আবহাওয়া সব ঠিক—সমস্যা শুধু এই এক বন্ধুর মুড!'
  ];

  let state = {
    img: null,
    zoom: 1,
    panX: 0,
    panY: 0,
    name: '',
    excuse: 'টাকা নাই ভাই!',
    customExcuse: '',
    template: 'wanted',
    caption: CAPTIONS[0]
  };

  // Elements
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
  const downloadBtn = document.getElementById('downloadBtn');
  const joinBtn = document.getElementById('joinBtn');

  // Modal elements
  const consentBackdrop = document.getElementById('consentBackdrop');
  const closeConsent = document.getElementById('closeConsent');
  const cancelConsent = document.getElementById('cancelConsent');
  const consentForm = document.getElementById('consentForm');
  const consentStatus = document.getElementById('consentStatus');
  const publicNameInput = document.getElementById('publicName');

  captionInput.value = state.caption;

  // Helpers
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

  function drawCoverPhoto(c, x, y, w, h) {
    c.save();
    c.beginPath();
    c.rect(x, y, w, h);
    c.clip();

    if (!state.img) {
      c.fillStyle = '#dce5d9';
      c.fillRect(x, y, w, h);
      c.fillStyle = '#43564a';
      c.textAlign = 'center';
      c.font = '600 28px "Hind Siliguri", sans-serif';
      c.fillText('বন্ধুর ছবি আপলোড করুন', x + w / 2, y + h / 2 - 12);
      c.font = '400 20px "Hind Siliguri", sans-serif';
      c.fillStyle = '#68776c';
      c.fillText('(JPG, PNG, WebP · সর্বোচ্চ ৮ MB)', x + w / 2, y + h / 2 + 26);
      c.restore();
      return;
    }

    const iw = state.img.naturalWidth;
    const ih = state.img.naturalHeight;
    const baseScale = Math.max(w / iw, h / ih);
    const scale = baseScale * state.zoom;
    const dw = iw * scale;
    const dh = ih * scale;
    const maxShiftX = Math.max(0, (dw - w) / 2);
    const maxShiftY = Math.max(0, (dh - h) / 2);
    const dx = x + (w - dw) / 2 + (state.panX / 100) * Math.max(maxShiftX, w * 0.25);
    const dy = y + (h - dh) / 2 + (state.panY / 100) * Math.max(maxShiftY, h * 0.25);
    c.drawImage(state.img, dx, dy, dw, dh);
    c.restore();
  }

  function drawPaperSpecks(c, alpha) {
    c.save();
    c.fillStyle = `rgba(16, 59, 44, ${alpha})`;
    for (let i = 0; i < 180; i++) {
      const rx = (i * 197) % SIZE;
      const ry = (i * 313) % SIZE;
      c.fillRect(rx, ry, 2, 2);
    }
    c.restore();
  }

  function drawPoster() {
    const activeExcuse = state.excuse === '__custom__'
      ? (state.customExcuse.trim() || 'কোনো একটা অজুহাত!')
      : state.excuse;
    const displayName = state.name.trim() || 'গোপন ট্যুর ক্যানসেলার';
    const caption = state.caption.trim();

    ctx.clearRect(0, 0, SIZE, SIZE);

    if (state.template === 'wanted') {
      // 1. WANTED — Vintage Paper + Controlled Red
      ctx.fillStyle = '#efe6d2';
      ctx.fillRect(0, 0, SIZE, SIZE);
      drawPaperSpecks(ctx, 0.045);

      ctx.strokeStyle = '#3b2c1a';
      ctx.lineWidth = 8;
      ctx.strokeRect(36, 36, SIZE - 72, SIZE - 72);
      ctx.lineWidth = 2;
      ctx.strokeRect(50, 50, SIZE - 100, SIZE - 100);

      // Header Banner
      ctx.fillStyle = '#b91c1c';
      ctx.fillRect(70, 74, SIZE - 140, 120);
      ctx.fillStyle = '#fff9f0';
      ctx.textAlign = 'center';
      ctx.font = '800 68px Manrope, Georgia, serif';
      ctx.fillText('WANTED', SIZE / 2, 146);
      ctx.font = '600 22px "Hind Siliguri", Manrope, sans-serif';
      ctx.fillStyle = '#fde68a';
      ctx.fillText('TOUR CANCEL SUSPECT · ট্যুর বাতিলকারী', SIZE / 2, 180);

      // Photo Frame
      ctx.fillStyle = '#fff';
      ctx.fillRect(150, 224, SIZE - 300, 440);
      drawCoverPhoto(ctx, 164, 238, SIZE - 328, 412);
      ctx.strokeStyle = '#3b2c1a';
      ctx.lineWidth = 4;
      ctx.strokeRect(150, 224, SIZE - 300, 440);

      // Stamp
      ctx.save();
      ctx.translate(825, 290);
      ctx.rotate(-0.22);
      ctx.strokeStyle = 'rgba(185, 28, 28, 0.85)';
      ctx.lineWidth = 5;
      ctx.strokeRect(-115, -36, 230, 72);
      ctx.fillStyle = 'rgba(185, 28, 28, 0.9)';
      ctx.font = '800 26px Manrope, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('CANCELLED', 0, 9);
      ctx.restore();

      // Name & Excuse
      ctx.textAlign = 'center';
      ctx.fillStyle = '#1b2b22';
      ctx.font = '700 42px "Hind Siliguri", sans-serif';
      ctx.fillText(displayName, SIZE / 2, 724);

      ctx.fillStyle = '#b91c1c';
      ctx.font = '700 32px "Hind Siliguri", sans-serif';
      const exLines = wrapLines(ctx, `অজুহাত: "${activeExcuse}"`, SIZE - 160);
      exLines.slice(0, 2).forEach((ln, i) => ctx.fillText(ln, SIZE / 2, 778 + i * 42));

      ctx.fillStyle = '#4a3d2d';
      ctx.font = '500 24px "Hind Siliguri", sans-serif';
      const capLines = wrapLines(ctx, caption, SIZE - 180);
      capLines.slice(0, 2).forEach((ln, i) => ctx.fillText(ln, SIZE / 2, 875 + i * 34));

      // Footer Brand
      ctx.fillStyle = '#3b2c1a';
      ctx.font = '700 18px Manrope, "Hind Siliguri", sans-serif';
      ctx.fillText('SUNDARBAN TRAILS · TOUR CANCEL DEPARTMENT', SIZE / 2, 1004);

    } else if (state.template === 'excuse_master') {
      // 2. EXCUSE MASTER — Forest Green & Mustard Gold Certificate
      ctx.fillStyle = '#08291e';
      ctx.fillRect(0, 0, SIZE, SIZE);
      ctx.strokeStyle = '#e2b73f';
      ctx.lineWidth = 6;
      ctx.strokeRect(40, 40, SIZE - 80, SIZE - 80);
      ctx.lineWidth = 1.5;
      ctx.strokeRect(56, 56, SIZE - 112, SIZE - 112);

      ctx.textAlign = 'center';
      ctx.fillStyle = '#e2b73f';
      ctx.font = '700 22px Manrope, sans-serif';
      ctx.fillText('OFFICIAL CERTIFICATE OF', SIZE / 2, 114);
      ctx.font = '800 54px Manrope, sans-serif';
      ctx.fillStyle = '#ffffff';
      ctx.fillText('EXCUSE MASTER', SIZE / 2, 174);
      ctx.font = '500 22px "Hind Siliguri", sans-serif';
      ctx.fillStyle = '#d9ef83';
      ctx.fillText('পেশাদার অজুহাত বিশেষজ্ঞ সম্মাননা', SIZE / 2, 212);

      // Circular-styled portrait frame
      ctx.fillStyle = '#e2b73f';
      ctx.fillRect(240, 244, 600, 420);
      drawCoverPhoto(ctx, 250, 254, 580, 400);

      // Gold Ribbon
      ctx.fillStyle = '#e2b73f';
      ctx.fillRect(140, 690, SIZE - 280, 62);
      ctx.fillStyle = '#08291e';
      ctx.font = '700 32px "Hind Siliguri", sans-serif';
      ctx.fillText(displayName, SIZE / 2, 732);

      ctx.fillStyle = '#d9ef83';
      ctx.font = '700 30px "Hind Siliguri", sans-serif';
      const exLines = wrapLines(ctx, `"${activeExcuse}"`, SIZE - 180);
      exLines.slice(0, 2).forEach((ln, i) => ctx.fillText(ln, SIZE / 2, 810 + i * 40));

      ctx.fillStyle = '#dce8d8';
      ctx.font = '400 23px "Hind Siliguri", sans-serif';
      const capLines = wrapLines(ctx, caption, SIZE - 180);
      capLines.slice(0, 2).forEach((ln, i) => ctx.fillText(ln, SIZE / 2, 902 + i * 32));

      ctx.fillStyle = '#9db3a0';
      ctx.font = '600 18px Manrope, sans-serif';
      ctx.fillText('SUNDARBAN TRAILS · TOUR CANCEL DEPARTMENT', SIZE / 2, 1004);

    } else if (state.template === 'breaking_news') {
      // 3. BREAKING NEWS — Red Broadcast + Warm Cream
      ctx.fillStyle = '#faf7f0';
      ctx.fillRect(0, 0, SIZE, SIZE);

      // Top News Bar
      ctx.fillStyle = '#b91c1c';
      ctx.fillRect(0, 0, SIZE, 128);
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'left';
      ctx.font = '800 50px Manrope, sans-serif';
      ctx.fillText('BREAKING NEWS', 56, 76);
      ctx.fillStyle = '#fde68a';
      ctx.font = '700 22px "Hind Siliguri", sans-serif';
      ctx.fillText('ট্যুর বাতিল সংক্রান্ত জরুরি বুলেটিন', 56, 108);

      // LIVE pill
      ctx.fillStyle = '#09291e';
      ctx.fillRect(SIZE - 220, 36, 164, 52);
      ctx.fillStyle = '#d9ef83';
      ctx.textAlign = 'center';
      ctx.font = '700 22px Manrope, sans-serif';
      ctx.fillText('● LIVE', SIZE - 138, 70);

      // Photo
      drawCoverPhoto(ctx, 56, 156, SIZE - 112, 520);
      ctx.strokeStyle = '#1b2b22';
      ctx.lineWidth = 4;
      ctx.strokeRect(56, 156, SIZE - 112, 520);

      // Lower Third
      ctx.fillStyle = '#103b2c';
      ctx.fillRect(56, 650, 360, 52);
      ctx.fillStyle = '#d9ef83';
      ctx.textAlign = 'left';
      ctx.font = '700 24px "Hind Siliguri", sans-serif';
      ctx.fillText(displayName, 76, 685);

      ctx.fillStyle = '#b91c1c';
      ctx.fillRect(56, 718, SIZE - 112, 130);
      ctx.fillStyle = '#ffffff';
      ctx.font = '700 36px "Hind Siliguri", sans-serif';
      const exLines = wrapLines(ctx, `ব্রেকিং: "${activeExcuse}"`, SIZE - 160);
      exLines.slice(0, 2).forEach((ln, i) => ctx.fillText(ln, 80, 774 + i * 46));

      ctx.fillStyle = '#1b2b22';
      ctx.font = '500 25px "Hind Siliguri", sans-serif';
      const capLines = wrapLines(ctx, caption, SIZE - 120);
      capLines.slice(0, 2).forEach((ln, i) => ctx.fillText(ln, 56, 902 + i * 36));

      // Ticker
      ctx.fillStyle = '#08291e';
      ctx.fillRect(0, SIZE - 64, SIZE, 64);
      ctx.fillStyle = '#d9ef83';
      ctx.font = '700 19px Manrope, "Hind Siliguri", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('SUNDARBAN TRAILS · TOUR CANCEL DEPARTMENT · ব্রেকিং আপডেট', SIZE / 2, SIZE - 25);

    } else {
      // 4. TRAVEL CHAOS — Editorial Cream + Mustard + Polaroid + Route
      ctx.fillStyle = '#f5f5ee';
      ctx.fillRect(0, 0, SIZE, SIZE);
      drawPaperSpecks(ctx, 0.03);

      // Dashed travel route ornament
      ctx.save();
      ctx.setLineDash([10, 10]);
      ctx.strokeStyle = '#9baa98';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(80, 140);
      ctx.quadraticCurveTo(540, 40, 980, 160);
      ctx.stroke();
      ctx.restore();

      ctx.textAlign = 'left';
      ctx.fillStyle = '#103b2c';
      ctx.font = '800 44px Manrope, sans-serif';
      ctx.fillText('TRAVEL CHAOS', 64, 108);
      ctx.fillStyle = '#5f7a58';
      ctx.font = '600 22px "Hind Siliguri", Manrope, sans-serif';
      ctx.fillText('এক বন্ধুর কারণে পুরো ট্যুর শেষ · One Friend, No Tour', 64, 144);

      // Polaroid card
      ctx.save();
      ctx.translate(SIZE / 2, 430);
      ctx.rotate(-0.025);
      ctx.fillStyle = '#ffffff';
      ctx.shadowColor = 'rgba(11, 43, 29, 0.16)';
      ctx.shadowBlur = 28;
      ctx.fillRect(-340, -250, 680, 500);
      ctx.shadowBlur = 0;
      drawCoverPhoto(ctx, -316, -226, 632, 412);
      ctx.fillStyle = '#103b2c';
      ctx.textAlign = 'center';
      ctx.font = '700 28px "Hind Siliguri", sans-serif';
      ctx.fillText(displayName, 0, 228);
      ctx.restore();

      // Mustard excuse pill
      ctx.fillStyle = '#e2b73f';
      ctx.fillRect(80, 725, SIZE - 160, 104);
      ctx.fillStyle = '#08291e';
      ctx.textAlign = 'center';
      ctx.font = '700 34px "Hind Siliguri", sans-serif';
      const exLines = wrapLines(ctx, activeExcuse, SIZE - 200);
      exLines.slice(0, 2).forEach((ln, i) => ctx.fillText(ln, SIZE / 2, 774 + i * 40));

      ctx.fillStyle = '#35463b';
      ctx.font = '500 24px "Hind Siliguri", sans-serif';
      const capLines = wrapLines(ctx, caption, SIZE - 160);
      capLines.slice(0, 2).forEach((ln, i) => ctx.fillText(ln, SIZE / 2, 885 + i * 35));

      ctx.fillStyle = '#103b2c';
      ctx.font = '700 18px Manrope, sans-serif';
      ctx.fillText('SUNDARBAN TRAILS · TOUR CANCEL DEPARTMENT', SIZE / 2, 1012);
    }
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
        drawPoster();
      };
      im.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  }

  // Drag & drop + picker
  dropZone.addEventListener('click', () => photoInput.click());
  photoInput.addEventListener('change', e => handleFile(e.target.files[0]));
  dropZone.addEventListener('dragover', e => { e.preventDefault(); dropZone.classList.add('drag'); });
  dropZone.addEventListener('dragleave', () => dropZone.classList.remove('drag'));
  dropZone.addEventListener('drop', e => {
    e.preventDefault();
    dropZone.classList.remove('drag');
    handleFile(e.dataTransfer.files[0]);
  });

  // Drag directly on canvas to reposition photo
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
    drawPoster();
  });
  canvas.addEventListener('pointerup', () => { dragging = false; });

  zoomRange.addEventListener('input', () => { state.zoom = Number(zoomRange.value); drawPoster(); });
  panXRange.addEventListener('input', () => { state.panX = Number(panXRange.value); drawPoster(); });
  panYRange.addEventListener('input', () => { state.panY = Number(panYRange.value); drawPoster(); });
  friendName.addEventListener('input', () => { state.name = friendName.value; drawPoster(); });

  // Excuse chips
  document.querySelectorAll('#excuseChips .tcd-chip').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#excuseChips .tcd-chip').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      state.excuse = btn.dataset.excuse;
      customWrap.hidden = state.excuse !== '__custom__';
      drawPoster();
    });
  });
  customInput.addEventListener('input', () => {
    state.customExcuse = customInput.value.slice(0, 100);
    customCount.textContent = `${state.customExcuse.length}/100`;
    drawPoster();
  });

  // Template buttons
  document.querySelectorAll('#templateGrid .tcd-tpl').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#templateGrid .tcd-tpl').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      state.template = btn.dataset.tpl;
      drawPoster();
    });
  });

  // Caption
  captionInput.addEventListener('input', () => { state.caption = captionInput.value; drawPoster(); });
  tryCaptionBtn.addEventListener('click', () => {
    const idx = (CAPTIONS.indexOf(state.caption) + 1) % CAPTIONS.length;
    state.caption = CAPTIONS[idx];
    captionInput.value = state.caption;
    drawPoster();
  });

  // Download 1080x1080 PNG
  downloadBtn.addEventListener('click', () => {
    drawPoster();
    const a = document.createElement('a');
    a.download = `tour-cancel-${Date.now()}.png`;
    a.href = canvas.toDataURL('image/png');
    a.click();
  });

  // Consent Modal
  const openModal = () => {
    if (!state.img) {
      fileErr.textContent = 'পাবলিশ করার আগে অনুগ্রহ করে একটি ছবি আপলোড করুন।';
      dropZone.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    publicNameInput.value = state.name.trim();
    consentStatus.textContent = '';
    consentBackdrop.hidden = false;
  };
  const closeModal = () => { consentBackdrop.hidden = true; };

  joinBtn.addEventListener('click', openModal);
  closeConsent.addEventListener('click', closeModal);
  cancelConsent.addEventListener('click', closeModal);

  consentForm.addEventListener('submit', async e => {
    e.preventDefault();
    const c1 = document.getElementById('c1').checked;
    const c2 = document.getElementById('c2').checked;
    const c3 = document.getElementById('c3').checked;
    if (!c1 || !c2 || !c3) {
      consentStatus.textContent = 'অনুগ্রহ করে তিনটি সম্মতি বক্সেই টিক দিন।';
      return;
    }
    consentStatus.textContent = 'জমা হচ্ছে...';
    drawPoster();
    const posterDataUrl = canvas.toDataURL('image/png');
    const payload = {
      display_name: publicNameInput.value.trim(),
      excuse: state.excuse === '__custom__' ? 'Custom' : state.excuse,
      custom_excuse: state.excuse === '__custom__' ? state.customExcuse.trim() : '',
      funny_caption: state.caption.trim(),
      template: state.template,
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
        consentStatus.textContent = `সফলভাবে জমা হয়েছে (${d.department_code})! অ্যাডমিন অ্যাপ্রুভ করার পর এটি Tour Cancel Department-এ দেখা যাবে।`;
        consentForm.reset();
        return;
      }
    } catch (_) {}

    // Local demo fallback (never falsely claimed as cross-user public)
    try {
      const arr = JSON.parse(localStorage.getItem('st-tcd-pending') || '[]');
      const code = `TCD-DEMO-${String(arr.length + 1).padStart(3, '0')}`;
      arr.unshift({ ...payload, department_code: code, status: 'pending', created_at: new Date().toISOString().slice(0, 19).replace('T', ' ') });
      localStorage.setItem('st-tcd-pending', JSON.stringify(arr));
      consentStatus.textContent = `লোকাল ডেমো মোডে সংরক্ষিত হয়েছে (${code})। সবার জন্য পাবলিক ফিডে দেখাতে ব্যাকএন্ড সার্ভার চালু থাকতে হবে।`;
      consentForm.reset();
    } catch (_) {
      consentStatus.textContent = 'জমা দেওয়া সম্ভব হয়নি—ডাউনলোড করে সংরক্ষণ করুন।';
    }
  });

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(drawPoster);
  }
  drawPoster();
});
