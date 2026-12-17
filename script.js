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

  // Vintage dusty-rose, antique brass & parchment confetti palette
  const palette = ["#c9858c", "#e4b4b6", "#d8b982", "#a95660", "#ead7b8", "#92a07c"];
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

  function spawnConfetti(originX, originY, count = 44) {
    if (prefersReducedMotion) {
      return;
    }

    for (let i = 0; i < count; i += 1) {
      const angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.9;
      const speed = 3.8 + Math.random() * 6.2;
      particles.push({
        x: originX,
        y: originY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1.4,
        size: 5 + Math.random() * 5.5,
        color: palette[Math.floor(Math.random() * palette.length)],
        rotation: Math.random() * Math.PI * 2,
        rotationSpeed: (Math.random() - 0.5) * 0.18,
        alpha: 1,
        shape: Math.random() > 0.35 ? "petal" : "circle",
      });
    }

    if (!animationFrameId) {
      animationFrameId = requestAnimationFrame(renderParticles);
    }
  }

  function renderParticles() {
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    particles = particles.filter((p) => p.alpha > 0.02 && p.y < window.innerHeight + 30);

    for (const p of particles) {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.15;
      p.vx *= 0.99;
      p.rotation += p.rotationSpeed;
      p.alpha *= 0.988;

      ctx.save();
      ctx.globalAlpha = p.alpha;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rotation);
      ctx.fillStyle = p.color;

      if (p.shape === "petal") {
        ctx.beginPath();
        ctx.ellipse(0, 0, p.size * 0.65, p.size * 0.38, 0, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.arc(0, 0, p.size * 0.38, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    }

    if (particles.length > 0) {
      animationFrameId = requestAnimationFrame(renderParticles);
    } else {
      animationFrameId = null;
    }
  }

  // Gentle welcome burst on initial load
  window.addEventListener("load", () => {
    setTimeout(() => {
      spawnConfetti(window.innerWidth / 2, window.innerHeight * 0.26, 34);
    }, 350);
  });

  celebrateBtn?.addEventListener("click", () => {
    const rect = celebrateBtn.getBoundingClientRect();
    spawnConfetti(rect.left + rect.width / 2, rect.top + rect.height / 2, 52);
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
