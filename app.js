(function () {
  const cfg = window.BIRTHDAY_CONFIG || {};

  const confettiCanvas = document.getElementById("confetti-canvas");
  const ctx = confettiCanvas.getContext("2d");
  let confettiPieces = [];
  let confettiFrame = null;

  function resizeCanvas() {
    const dpr = window.devicePixelRatio || 1;
    confettiCanvas.width = window.innerWidth * dpr;
    confettiCanvas.height = window.innerHeight * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  window.addEventListener("resize", resizeCanvas);
  resizeCanvas();

  function launchConfetti(count, originX, originY) {
    const colors = ["#d81b60", "#7a0d38", "#ffc2da", "#ffffff", "#f06292"];
    const cx = originX !== undefined ? originX : window.innerWidth / 2;
    const cy = originY !== undefined ? originY : window.innerHeight * 0.4;

    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 4 + Math.random() * 9;
      confettiPieces.push({
        x: cx,
        y: cy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 4,
        size: 6 + Math.random() * 6,
        color: colors[Math.floor(Math.random() * colors.length)],
        rotation: Math.random() * 360,
        vr: (Math.random() - 0.5) * 12,
        life: 1
      });
    }

    confettiCanvas.classList.add("is-active");
    if (!confettiFrame) animateConfetti();
  }

  function animateConfetti() {
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    confettiPieces = confettiPieces.filter((p) => p.life > 0 && p.y < window.innerHeight + 40);

    for (const p of confettiPieces) {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.22;
      p.vx *= 0.99;
      p.rotation += p.vr;
      p.life -= 0.008;

      ctx.save();
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.translate(p.x, p.y);
      ctx.rotate((p.rotation * Math.PI) / 180);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
      ctx.restore();
    }

    if (confettiPieces.length > 0) {
      confettiFrame = requestAnimationFrame(animateConfetti);
    } else {
      confettiFrame = null;
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      confettiCanvas.classList.remove("is-active");
    }
  }

  const audioEl = document.getElementById("bg-audio");
  const musicToggleBtn = document.getElementById("music-toggle-btn");
  let isPlayingMusic = false;
  let synthCtx = null;
  let synthTimer = null;

  const happyBirthdayNotes = [
    [261.63, 0.25], [261.63, 0.25], [293.66, 0.5], [261.63, 0.5], [349.23, 0.5], [329.63, 0.9],
    [261.63, 0.25], [261.63, 0.25], [293.66, 0.5], [261.63, 0.5], [392.0, 0.5], [349.23, 0.9],
    [261.63, 0.25], [261.63, 0.25], [523.25, 0.5], [440.0, 0.5], [349.23, 0.5], [329.63, 0.5], [293.66, 0.8],
    [466.16, 0.25], [466.16, 0.25], [440.0, 0.5], [349.23, 0.5], [392.0, 0.5], [349.23, 1.0]
  ];

  function playSynthLoop() {
    if (!isPlayingMusic) return;
    if (!synthCtx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      synthCtx = new AudioCtx();
    }
    if (synthCtx.state === "suspended") synthCtx.resume();

    let time = synthCtx.currentTime + 0.05;
    for (const [freq, dur] of happyBirthdayNotes) {
      const osc = synthCtx.createOscillator();
      const gain = synthCtx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, time);
      gain.gain.setValueAtTime(0.001, time);
      gain.gain.exponentialRampToValueAtTime(0.12, time + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, time + dur * 0.92);
      osc.connect(gain);
      gain.connect(synthCtx.destination);
      osc.start(time);
      osc.stop(time + dur);
      time += dur;
    }

    const totalMs = happyBirthdayNotes.reduce((sum, n) => sum + n[1], 0) * 1000 + 600;
    synthTimer = setTimeout(playSynthLoop, totalMs);
  }

  function startMusic() {
    isPlayingMusic = true;
    musicToggleBtn.textContent = "Tắt nhạc";
    if (cfg.musicUrl) {
      audioEl.src = cfg.musicUrl;
      audioEl.play().catch(() => {});
    } else {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        if (!synthCtx) synthCtx = new AudioCtx();
        if (synthCtx.state === "suspended") synthCtx.resume().catch(() => {});
      }
      clearTimeout(synthTimer);
      playSynthLoop();
    }
  }

  function stopMusic() {
    isPlayingMusic = false;
    musicToggleBtn.textContent = "Bật nhạc";
    if (cfg.musicUrl) audioEl.pause();
    clearTimeout(synthTimer);
    if (synthCtx) {
      synthCtx.close().catch(() => {});
      synthCtx = null;
    }
  }

  musicToggleBtn.addEventListener("click", () => {
    if (isPlayingMusic) stopMusic();
    else startMusic();
  });

  const pages = Array.from(document.querySelectorAll(".story-page"));
  const progressDots = document.getElementById("progress-dots");
  const progressText = document.getElementById("progress-text");
  let currentIndex = 0;

  function renderDots() {
    progressDots.innerHTML = "";
    pages.forEach((_, idx) => {
      const dot = document.createElement("button");
      dot.type = "button";
      dot.className = "progress-dot" + (idx === currentIndex ? " is-current" : "");
      dot.setAttribute("aria-label", `Chuyển đến trang ${idx + 1}`);
      dot.addEventListener("click", () => goToPage(idx));
      progressDots.appendChild(dot);
    });
  }

  function goToPage(targetIndex) {
    if (targetIndex < 0 || targetIndex >= pages.length || targetIndex === currentIndex) return;
    const direction = targetIndex > currentIndex ? "next" : "prev";

    pages[currentIndex].hidden = true;
    pages[currentIndex].classList.remove("is-active", "is-entering-next", "is-entering-prev");

    currentIndex = targetIndex;
    const nextEl = pages[currentIndex];
    nextEl.hidden = false;
    nextEl.classList.add("is-active", direction === "next" ? "is-entering-next" : "is-entering-prev");

    progressText.textContent = `${currentIndex + 1} / ${pages.length}`;
    Array.from(progressDots.children).forEach((dot, idx) => {
      dot.classList.toggle("is-current", idx === currentIndex);
    });

    if (currentIndex === pages.length - 1) {
      launchConfetti(110, window.innerWidth / 2, window.innerHeight * 0.4);
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  document.getElementById("open-gift-btn").addEventListener("click", () => {
    launchConfetti(90, window.innerWidth / 2, window.innerHeight * 0.45);
    if (!isPlayingMusic) startMusic();
    goToPage(1);
  });

  document.querySelectorAll("[data-action]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const act = btn.getAttribute("data-action");
      if (act === "next") goToPage(currentIndex + 1);
      else if (act === "prev") goToPage(currentIndex - 1);
      else if (act === "restart") goToPage(0);
    });
  });

  document.querySelectorAll("[data-lightbox-index]").forEach((btn) => {
    btn.addEventListener("click", () => {
      openLightbox(Number(btn.getAttribute("data-lightbox-index")) || 0);
    });
  });

  document.getElementById("finale-confetti-btn").addEventListener("click", () => {
    launchConfetti(120, window.innerWidth / 2, window.innerHeight * 0.4);
  });

  document.addEventListener("keydown", (e) => {
    if (!lightbox.hidden) {
      if (e.key === "Escape") lightbox.hidden = true;
      else if (e.key === "ArrowRight") stepLightbox(1);
      else if (e.key === "ArrowLeft") stepLightbox(-1);
      return;
    }
    if (e.key === "ArrowRight") goToPage(currentIndex + 1);
    else if (e.key === "ArrowLeft") goToPage(currentIndex - 1);
  });

  let touchStartX = 0;
  let touchStartY = 0;
  const bookStage = document.getElementById("book-stage");
  bookStage.addEventListener("touchstart", (e) => {
    touchStartX = e.changedTouches[0].clientX;
    touchStartY = e.changedTouches[0].clientY;
  }, { passive: true });

  bookStage.addEventListener("touchend", (e) => {
    const dx = e.changedTouches[0].clientX - touchStartX;
    const dy = e.changedTouches[0].clientY - touchStartY;
    if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      if (dx < 0) goToPage(currentIndex + 1);
      else goToPage(currentIndex - 1);
    }
  }, { passive: true });

  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightbox-img");
  const lightboxCounter = document.getElementById("lightbox-counter");
  const lightboxFrame = document.getElementById("lightbox-frame");
  let lightboxList = [];
  let lightboxIndex = 0;

  function renderLightboxImage() {
    const item = lightboxList[lightboxIndex];
    if (!item) return;
    lightboxImg.src = item.image;
    lightboxImg.alt = item.alt || `Ảnh ${lightboxIndex + 1}`;
    lightboxCounter.textContent = `${lightboxIndex + 1} / ${lightboxList.length}`;
  }

  function openLightbox(index) {
    lightboxList = cfg.albumPhotos || [];
    if (!lightboxList.length) return;
    lightboxIndex = Math.max(0, Math.min(lightboxList.length - 1, index));
    renderLightboxImage();
    lightbox.hidden = false;
  }

  function stepLightbox(delta) {
    if (!lightboxList.length) return;
    lightboxIndex = (lightboxIndex + delta + lightboxList.length) % lightboxList.length;
    renderLightboxImage();
  }

  document.getElementById("lightbox-prev").addEventListener("click", () => stepLightbox(-1));
  document.getElementById("lightbox-next").addEventListener("click", () => stepLightbox(1));

  document.getElementById("lightbox-close").addEventListener("click", () => {
    lightbox.hidden = true;
  });

  lightbox.addEventListener("click", (e) => {
    if (e.target === lightbox) lightbox.hidden = true;
  });

  let lbTouchX = 0;
  lightboxFrame.addEventListener("touchstart", (e) => {
    lbTouchX = e.changedTouches[0].clientX;
  }, { passive: true });

  lightboxFrame.addEventListener("touchend", (e) => {
    const dx = e.changedTouches[0].clientX - lbTouchX;
    if (Math.abs(dx) > 45) {
      stepLightbox(dx < 0 ? 1 : -1);
    }
  }, { passive: true });

  function populateConfig() {
    const name = cfg.friendName || "Trần Trang";
    const nick = cfg.nickname || "Bốp";
    const date = cfg.birthdayDate || "22/12/2005";

    document.title = `Happy ${cfg.age || 21}st Birthday · ${nick}`;
    document.getElementById("top-wordmark").textContent = `${nick.toUpperCase()} · ${date}`;
    document.getElementById("cover-line-1").textContent = cfg.coverLine1 || `GỬI ${nick.toUpperCase()}`;
    document.getElementById("cover-line-2").textContent = cfg.coverLine2 || name.toUpperCase();
    document.getElementById("cover-subtitle").textContent = cfg.coverSubtitle || "";

    document.getElementById("hero-line-1").textContent = cfg.heroLine1 || `${nick.toUpperCase()} TUỔI ${cfg.age || 21}`;
    const h2 = document.getElementById("hero-line-2");
    const heroL2 = cfg.heroLine2 || name.toUpperCase();
    h2.textContent = heroL2;
    h2.setAttribute("data-text", heroL2);
    document.getElementById("greeting-text").textContent = cfg.greetingText || "";

    if (cfg.coverLeftPhoto) document.getElementById("cover-left-img").src = cfg.coverLeftPhoto;
    if (cfg.coverRightPhoto) document.getElementById("cover-right-img").src = cfg.coverRightPhoto;

    document.getElementById("wish1-title").textContent = cfg.wish1Title || "";
    document.getElementById("wish1-text").textContent = cfg.wish1Text || "";
    if (cfg.wish1Photo) {
      const img1 = document.getElementById("wish1-img");
      img1.src = cfg.wish1Photo.image;
      img1.alt = cfg.wish1Photo.alt || "";
      document.getElementById("wish1-caption").textContent = cfg.wish1Photo.caption || "";
      document.getElementById("wish1-photo-btn").addEventListener("click", () => openLightbox(0));
    }

    document.getElementById("wish2-title").textContent = cfg.wish2Title || "";
    const wish2El = document.getElementById("wish2-text");
    wish2El.textContent = "";
    const wish2Parts = (cfg.wish2Text || "").split("{{cake}}");
    wish2Parts.forEach((part, idx) => {
      wish2El.appendChild(document.createTextNode(part));
      if (idx < wish2Parts.length - 1) {
        const cakeIcon = document.createElement("img");
        cakeIcon.src = "assets/icons/cake.png";
        cakeIcon.alt = "Bánh sinh nhật";
        cakeIcon.className = "fb-icon fb-icon--inline";
        cakeIcon.width = 24;
        cakeIcon.height = 24;
        wish2El.appendChild(cakeIcon);
      }
    });
    const trio = document.getElementById("wish2-photos");
    trio.innerHTML = "";
    (cfg.albumPhotos || []).forEach((item, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "photo-card";
      btn.setAttribute("aria-label", `Xem ảnh ${idx + 1}`);
      btn.innerHTML = `<img src="${item.image}" alt="${item.alt || ""}" width="400" height="400" loading="lazy" />`;
      btn.addEventListener("click", () => openLightbox(idx));
      trio.appendChild(btn);
    });

    document.getElementById("finale-line-1").textContent = cfg.finaleLine1 || "Happy Birthday!";
    const finaleL2 = document.getElementById("finale-line-2");
    finaleL2.textContent = cfg.finaleLine2 !== undefined ? cfg.finaleLine2 : "";
    finaleL2.hidden = !finaleL2.textContent;
    document.getElementById("finale-text").textContent = cfg.finaleText || "";
  }

  const candlesRow = document.getElementById("candles-row");
  const candleStatus = document.getElementById("candle-status");
  const blowAllBtn = document.getElementById("blow-all-btn");
  const relightBtn = document.getElementById("relight-btn");
  const totalCandles = Math.max(1, Math.min(7, cfg.candleCount || 5));
  let litCount = totalCandles;

  function renderCandles() {
    candlesRow.innerHTML = "";
    litCount = totalCandles;
    blowAllBtn.hidden = false;
    relightBtn.hidden = true;
    candleStatus.textContent = "Chạm vào từng ngọn nến hoặc bấm nút bên dưới để thổi tắt.";

    for (let i = 0; i < totalCandles; i++) {
      const candle = document.createElement("button");
      candle.type = "button";
      candle.className = "candle";
      candle.setAttribute("aria-label", `Thổi tắt ngọn nến thứ ${i + 1}`);
      candle.innerHTML = '<span class="flame"></span>';
      candle.addEventListener("click", () => extinguishCandle(candle));
      candlesRow.appendChild(candle);
    }
  }

  function extinguishCandle(candleEl) {
    if (candleEl.classList.contains("is-out")) return;
    candleEl.classList.add("is-out");
    litCount -= 1;

    if (litCount === 0) {
      candleStatus.textContent = cfg.blownMessage || "Chúc mừng sinh nhật!";
      blowAllBtn.hidden = true;
      relightBtn.hidden = false;
      launchConfetti(130, window.innerWidth / 2, window.innerHeight * 0.45);
    } else {
      candleStatus.textContent = `Còn ${litCount} ngọn nến đang cháy.`;
    }
  }

  blowAllBtn.addEventListener("click", () => {
    const litCandles = Array.from(candlesRow.querySelectorAll(".candle:not(.is-out)"));
    litCandles.forEach((c, idx) => {
      setTimeout(() => extinguishCandle(c), idx * 120);
    });
  });

  relightBtn.addEventListener("click", renderCandles);

  populateConfig();
  renderDots();
  renderCandles();
})();
