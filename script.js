(() => {
  const canvas = document.getElementById("confetti-canvas");
  const ctx = canvas.getContext("2d");
  const celebrateBtn = document.getElementById("celebrate-btn");
  const catBtn = document.getElementById("cat-btn");
  const catNote = document.getElementById("cat-note");
  const reelVideo = document.getElementById("birthday-reel");

  // Clock wish elements
  const clockButtons = Array.from(document.querySelectorAll(".clock-btn"));
  const hourHand = document.getElementById("clock-hour-hand");
  const minuteHand = document.getElementById("clock-minute-hand");
  const wishPanel = document.getElementById("wish-reveal-panel");
  const wishTimePill = document.getElementById("wish-time-pill");
  const wishCounter = document.getElementById("wish-counter");
  const wishRevealUse = document.getElementById("wish-reveal-use");
  const wishRevealTitle = document.getElementById("wish-reveal-title");
  const wishRevealText = document.getElementById("wish-reveal-text");
  const nextWishBtn = document.getElementById("next-wish-btn");
  const toggleAllWishesBtn = document.getElementById("toggle-all-wishes-btn");
  const allWishesList = document.getElementById("all-wishes-list");

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Vintage golden firework & glowing heart sparkle palette
  const sparkPalette = ["#d99b38", "#f3c76b", "#b97327", "#c96e78", "#e8a87c", "#9b6423"];
  const heartPalette = ["#c96e78", "#d99b38", "#b95c68", "#e2b25c"];
  let particles = [];
  let animationFrameId = null;

  function resizeCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = window.innerWidth * dpr;
    canvas.height = window.innerHeight * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  resizeCanvas();
  window.addEventListener("resize", resizeCanvas);

  function drawGlowingHeart(x, y, size, rotation, strokeColor, fillColor, alpha) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(x, y);
    ctx.rotate(rotation);
    ctx.scale(size / 14, size / 14);
    ctx.shadowColor = "rgba(229, 174, 72, 0.85)";
    ctx.shadowBlur = 10;

    ctx.beginPath();
    ctx.moveTo(0, 4.5);
    ctx.bezierCurveTo(-1, 2.2, -6.5, -0.5, -6.5, -4);
    ctx.bezierCurveTo(-6.5, -7, -2.8, -8, 0, -5);
    ctx.bezierCurveTo(2.8, -8, 6.5, -7, 6.5, -4);
    ctx.bezierCurveTo(6.5, -0.5, 1, 2.2, 0, 4.5);
    ctx.closePath();

    ctx.fillStyle = fillColor;
    ctx.fill();
    ctx.lineWidth = 1.6;
    ctx.strokeStyle = strokeColor;
    ctx.stroke();
    ctx.restore();
  }

  function drawSparkleStar(x, y, size, rotation, color, alpha) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(x, y);
    ctx.rotate(rotation);
    ctx.shadowColor = "rgba(229, 174, 72, 0.8)";
    ctx.shadowBlur = 8;
    ctx.fillStyle = color;
    ctx.beginPath();
    for (let i = 0; i < 4; i += 1) {
      const a = (i * Math.PI) / 2;
      ctx.lineTo(Math.cos(a) * size, Math.sin(a) * size);
      ctx.lineTo(Math.cos(a + Math.PI / 4) * (size * 0.28), Math.sin(a + Math.PI / 4) * (size * 0.28));
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function spawnConfetti(originX, originY, count = 44) {
    if (prefersReducedMotion) {
      return;
    }

    const rayCount = Math.max(8, Math.round(count / 4));

    // Radial golden firework rays with glowing hearts & trailing embers
    for (let r = 0; r < rayCount; r += 1) {
      const baseAngle = (Math.PI * 2 * r) / rayCount + (Math.random() - 0.5) * 0.28;
      const raySpeed = 4.2 + Math.random() * 4.8;

      // Glowing heart spark shooting along the ray
      particles.push({
        kind: "heart",
        x: originX,
        y: originY,
        prevX: originX,
        prevY: originY,
        vx: Math.cos(baseAngle) * raySpeed,
        vy: Math.sin(baseAngle) * raySpeed - 0.6,
        gravity: 0.055,
        drag: 0.968,
        size: 6.5 + Math.random() * 5.5,
        rotation: (Math.random() - 0.5) * 0.45,
        rotationSpeed: (Math.random() - 0.5) * 0.04,
        color: heartPalette[r % heartPalette.length],
        glowStroke: "#f9df9b",
        alpha: 1,
        decay: 0.013 + Math.random() * 0.005,
        twinklePhase: Math.random() * Math.PI * 2,
      });

      // Glittering amber stardust sparks trailing along the same ray
      const trailSparks = 4;
      for (let t = 0; t < trailSparks; t += 1) {
        const speedFactor = 0.32 + (t / trailSparks) * 0.68;
        const spread = (Math.random() - 0.5) * 0.16;
        particles.push({
          kind: "ember",
          x: originX,
          y: originY,
          prevX: originX,
          prevY: originY,
          vx: Math.cos(baseAngle + spread) * raySpeed * speedFactor,
          vy: Math.sin(baseAngle + spread) * raySpeed * speedFactor - 0.4,
          gravity: 0.075,
          drag: 0.962,
          size: 1.4 + Math.random() * 2.2,
          color: sparkPalette[Math.floor(Math.random() * sparkPalette.length)],
          alpha: 0.95,
          decay: 0.016 + Math.random() * 0.008,
          twinklePhase: Math.random() * Math.PI * 2,
        });
      }
    }

    // Scattered tiny floating heart & 4-point star glints
    const extraGlints = Math.max(8, Math.round(count * 0.35));
    for (let i = 0; i < extraGlints; i += 1) {
      const angle = Math.random() * Math.PI * 2;
      const dist = 10 + Math.random() * 55;
      const speed = 1.1 + Math.random() * 2.8;
      const isHeart = Math.random() > 0.48;
      particles.push({
        kind: isHeart ? "heart" : "star",
        x: originX + Math.cos(angle) * dist * 0.25,
        y: originY + Math.sin(angle) * dist * 0.25,
        prevX: originX,
        prevY: originY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 0.5,
        gravity: 0.035,
        drag: 0.975,
        size: isHeart ? 4 + Math.random() * 3.5 : 3.5 + Math.random() * 4,
        rotation: Math.random() * Math.PI,
        rotationSpeed: (Math.random() - 0.5) * 0.06,
        color: isHeart
          ? heartPalette[Math.floor(Math.random() * heartPalette.length)]
          : sparkPalette[Math.floor(Math.random() * sparkPalette.length)],
        glowStroke: "#fce8b2",
        alpha: 0.95,
        decay: 0.012 + Math.random() * 0.006,
        twinklePhase: Math.random() * Math.PI * 2,
      });
    }

    if (!animationFrameId) {
      animationFrameId = requestAnimationFrame(renderParticles);
    }
  }

  function renderParticles() {
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    particles = particles.filter((p) => p.alpha > 0.03 && p.y < window.innerHeight + 40);

    for (const p of particles) {
      p.prevX = p.x;
      p.prevY = p.y;
      p.x += p.vx;
      p.y += p.vy;
      p.vy += p.gravity;
      p.vx *= p.drag;
      p.vy *= p.drag;
      p.alpha -= p.decay;
      p.twinklePhase += 0.24;

      if (p.rotationSpeed) {
        p.rotation += p.rotationSpeed;
      }

      const twinkle = 0.72 + 0.28 * Math.sin(p.twinklePhase);
      const drawAlpha = Math.max(0, Math.min(1, p.alpha * twinkle));

      if (p.kind === "ember") {
        ctx.save();
        ctx.globalAlpha = drawAlpha;
        ctx.strokeStyle = p.color;
        ctx.shadowColor = "rgba(217, 155, 56, 0.75)";
        ctx.shadowBlur = 6;
        ctx.lineWidth = p.size;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(p.prevX, p.prevY);
        ctx.lineTo(p.x, p.y);
        ctx.stroke();
        ctx.restore();
      } else if (p.kind === "heart") {
        drawGlowingHeart(
          p.x,
          p.y,
          p.size,
          p.rotation,
          p.glowStroke,
          p.color,
          drawAlpha
        );
      } else {
        drawSparkleStar(p.x, p.y, p.size, p.rotation, p.color, drawAlpha);
      }
    }

    if (particles.length > 0) {
      animationFrameId = requestAnimationFrame(renderParticles);
    } else {
      animationFrameId = null;
    }
  }

  // Gentle welcome firework burst on initial load
  window.addEventListener("load", () => {
    setTimeout(() => {
      spawnConfetti(window.innerWidth / 2, window.innerHeight * 0.24, 48);
    }, 350);
  });

  celebrateBtn?.addEventListener("click", () => {
    const rect = celebrateBtn.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    spawnConfetti(cx, cy, 56);
    setTimeout(() => spawnConfetti(cx - 140, cy + 40, 36), 140);
    setTimeout(() => spawnConfetti(cx + 140, cy + 40, 36), 240);
  });

  const catMessages = [
    "Meow! Official birthday cake inspector reporting for duty.",
    "Purr... just making sure Miftahul gets the biggest slice.",
    "The cat sends birthday wishes too (and maybe wants one bite of cake).",
  ];
  let catClickCount = 0;

  catBtn?.addEventListener("click", () => {
    const message = catMessages[catClickCount % catMessages.length];
    catClickCount += 1;
    catNote.textContent = message;
    catNote.classList.add("is-visible");

    const rect = catBtn.getBoundingClientRect();
    spawnConfetti(rect.left + rect.width / 2, rect.top, 22);
  });

  reelVideo?.addEventListener("ended", () => {
    const rect = reelVideo.getBoundingClientRect();
    spawnConfetti(rect.left + rect.width / 2, rect.top + rect.height / 2, 48);
  });

  // Vintage Wish Clock data & interaction
  const clockWishes = [
    {
      time: "9:00 AM",
      title: "Morning Softness",
      text: "A day that feels as soft and happy as your laugh.",
      iconId: "#icon-tulip",
      hourAngle: 270,
    },
    {
      time: "1:00 PM",
      title: "Sweet Celebration",
      text: "Cake that's extra sweet, and a slice that nobody steals (except maybe that cat).",
      iconId: "#icon-cake-slice",
      hourAngle: 30,
    },
    {
      time: "4:00 PM",
      title: "Afternoon Hopes",
      text: "Everything you've been hoping for, getting a little closer every day.",
      iconId: "#icon-star",
      hourAngle: 120,
    },
    {
      time: "7:00 PM",
      title: "The Little Things",
      text: "Someone who notices the little things about you, the way I always do.",
      iconId: "#icon-heart",
      hourAngle: 210,
    },
    {
      time: "11:00 PM",
      title: "Peaceful Dreams",
      text: "Sleep that's peaceful, and dreams that are sweet.",
      iconId: "#icon-moon",
      hourAngle: 330,
    },
  ];

  const openedIndices = new Set();
  let activeIndex = -1;
  let currentHourDeg = 300;
  let currentMinuteDeg = 0;

  function shortestHourRotation(currentDeg, targetModDeg) {
    const normalized = ((currentDeg % 360) + 360) % 360;
    let delta = targetModDeg - normalized;
    if (delta > 180) delta -= 360;
    if (delta < -180) delta += 360;
    return currentDeg + delta;
  }

  function openClockWish(index, triggerButton) {
    const wish = clockWishes[index];
    if (!wish) return;

    activeIndex = index;
    openedIndices.add(index);

    // Move vintage clock hands
    currentHourDeg = shortestHourRotation(currentHourDeg, wish.hourAngle);
    currentMinuteDeg += 360;
    if (hourHand) hourHand.style.transform = `rotate(${currentHourDeg}deg)`;
    if (minuteHand) minuteHand.style.transform = `rotate(${currentMinuteDeg}deg)`;

    // Update active/opened button states
    clockButtons.forEach((btn, idx) => {
      const isActive = idx === index;
      btn.classList.toggle("is-active", isActive);
      btn.classList.toggle("is-opened", openedIndices.has(idx));
      btn.setAttribute("aria-pressed", String(isActive));
    });

    // Populate revealed wish card
    wishTimePill.textContent = wish.time;
    wishCounter.textContent = `${openedIndices.size} of ${clockWishes.length} opened`;
    wishRevealTitle.textContent = wish.title;
    wishRevealText.textContent = wish.text;
    wishRevealUse?.setAttribute("href", wish.iconId);

    wishPanel.classList.remove("is-popping");
    void wishPanel.offsetWidth;
    wishPanel.classList.add("is-popping");

    if (nextWishBtn) {
      nextWishBtn.textContent =
        openedIndices.size === clockWishes.length
          ? "Replay clock wishes →"
          : "Open next clock time →";
    }

    if (triggerButton) {
      const rect = triggerButton.getBoundingClientRect();
      spawnConfetti(rect.left + rect.width / 2, rect.top + rect.height / 2, 18);
    }
  }

  clockButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const idx = Number(btn.dataset.wishIndex);
      openClockWish(idx, btn);
    });
  });

  nextWishBtn?.addEventListener("click", () => {
    const nextIdx = activeIndex < 0 ? 0 : (activeIndex + 1) % clockWishes.length;
    openClockWish(nextIdx, clockButtons[nextIdx]);
  });

  toggleAllWishesBtn?.addEventListener("click", () => {
    const isHidden = allWishesList.hasAttribute("hidden");
    if (isHidden) {
      allWishesList.removeAttribute("hidden");
      toggleAllWishesBtn.setAttribute("aria-expanded", "true");
      toggleAllWishesBtn.textContent = "Hide full list";
    } else {
      allWishesList.setAttribute("hidden", "");
      toggleAllWishesBtn.setAttribute("aria-expanded", "false");
      toggleAllWishesBtn.textContent = "View all 5 wishes";
    }
  });
})();
