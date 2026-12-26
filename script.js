/**
 * ABDULREHMAN PORTFOLIO - SCRIPT ENGINE
 * Handles:
 * 1. Live Special Effect Canvas (Neural Mesh, Warp Speed, Cyber Waves)
 * 2. Web Audio UI Sound Synthesizer
 * 3. Typewriter Effect
 * 4. 3D Tilt for Profile Card
 * 5. Interactive Project Filters & Modal Preview
 * 6. Form Validation & Celebration Confetti
 * 7. Stats Counter & Scroll Animations
 */

document.addEventListener('DOMContentLoaded', () => {
  initBackgroundCanvas();
  initSoundEngine();
  initTypewriter();
  initProfile3DTilt();
  initStatsCounter();
  initProjectsFilter();
  initProjectModal();
  initContactForm();
  initNavigation();
  initCursorGlow();
  initCardCanvases();
});

/* ==========================================================================
   1. LIVE SPECIAL EFFECT BACKGROUND CANVAS
   ========================================================================== */
function initBackgroundCanvas() {
  const canvas = document.getElementById('bg-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  let width = (canvas.width = window.innerWidth);
  let height = (canvas.height = window.innerHeight);

  let currentMode = 'neural'; // 'neural', 'warp', 'waves'
  const modeSelect = document.getElementById('effect-mode');
  if (modeSelect) {
    modeSelect.addEventListener('change', (e) => {
      currentMode = e.target.value;
      resetEffects();
      playSynthSound(440, 'triangle', 0.1);
    });
  }

  // Mouse tracking
  const mouse = {
    x: width / 2,
    y: height / 2,
    radius: 160,
    isActive: false
  };

  window.addEventListener('mousemove', (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
    mouse.isActive = true;
  });

  window.addEventListener('mouseleave', () => {
    mouse.isActive = false;
  });

  window.addEventListener('resize', () => {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
    resetEffects();
  });

  // Shockwaves on click
  const shockwaves = [];
  window.addEventListener('click', (e) => {
    // Only if not clicking buttons or interactive elements
    shockwaves.push({
      x: e.clientX,
      y: e.clientY,
      radius: 5,
      maxRadius: 180,
      opacity: 0.8,
      speed: 4
    });
    playSynthSound(580, 'sine', 0.08);
  });

  /* ---- MODE 1: NEURAL MESH PARTICLES ---- */
  const particleCount = Math.min(Math.floor((width * height) / 10000), 120);
  let particles = [];

  class Particle {
    constructor() {
      this.x = Math.random() * width;
      this.y = Math.random() * height;
      this.vx = (Math.random() - 0.5) * 0.9;
      this.vy = (Math.random() - 0.5) * 0.9;
      this.radius = Math.random() * 2 + 1.2;
      this.color = Math.random() > 0.4 ? '#00f0ff' : '#9d4edd';
      this.baseAlpha = Math.random() * 0.5 + 0.3;
    }

    update() {
      this.x += this.vx;
      this.y += this.vy;

      if (this.x < 0 || this.x > width) this.vx *= -1;
      if (this.y < 0 || this.y > height) this.vy *= -1;

      // Mouse interaction
      if (mouse.isActive) {
        const dx = mouse.x - this.x;
        const dy = mouse.y - this.y;
        const dist = Math.hypot(dx, dy);

        if (dist < mouse.radius) {
          const force = (mouse.radius - dist) / mouse.radius;
          const angle = Math.atan2(dy, dx);
          this.x -= Math.cos(angle) * force * 2;
          this.y -= Math.sin(angle) * force * 2;
        }
      }
    }

    draw() {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
      ctx.fillStyle = this.color;
      ctx.shadowBlur = 8;
      ctx.shadowColor = this.color;
      ctx.fill();
      ctx.shadowBlur = 0;
    }
  }

  function initNeural() {
    particles = [];
    for (let i = 0; i < particleCount; i++) {
      particles.push(new Particle());
    }
  }

  function drawNeural() {
    // Clear canvas with subtle trail
    ctx.fillStyle = 'rgba(6, 9, 19, 0.25)';
    ctx.fillRect(0, 0, width, height);

    // Connect particles
    for (let i = 0; i < particles.length; i++) {
      particles[i].update();
      particles[i].draw();

      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const dist = Math.hypot(dx, dy);

        if (dist < 120) {
          const alpha = 1 - dist / 120;
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.strokeStyle = `rgba(0, 240, 255, ${alpha * 0.22})`;
          ctx.lineWidth = 0.8;
          ctx.stroke();
        }
      }

      // Connect to mouse cursor
      if (mouse.isActive) {
        const dx = mouse.x - particles[i].x;
        const dy = mouse.y - particles[i].y;
        const dist = Math.hypot(dx, dy);

        if (dist < mouse.radius) {
          const alpha = 1 - dist / mouse.radius;
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(mouse.x, mouse.y);
          ctx.strokeStyle = `rgba(0, 240, 255, ${alpha * 0.45})`;
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      }
    }
  }

  /* ---- MODE 2: WARP SPEED STARFIELD ---- */
  const starCount = 350;
  let stars = [];

  class Star {
    constructor() {
      this.reset();
    }
    reset() {
      this.x = (Math.random() - 0.5) * width;
      this.y = (Math.random() - 0.5) * height;
      this.z = Math.random() * width;
      this.pz = this.z;
    }
    update(speed) {
      this.z -= speed;
      if (this.z <= 0) {
        this.reset();
        this.z = width;
        this.pz = this.z;
      }
    }
    draw() {
      const cx = width / 2;
      const cy = height / 2;

      const k = 128 / this.z;
      const px = this.x * k + cx;
      const py = this.y * k + cy;

      const pk = 128 / this.pz;
      const prevX = this.x * pk + cx;
      const prevY = this.y * pk + cy;

      this.pz = this.z;

      if (px >= 0 && px <= width && py >= 0 && py <= height) {
        const size = (1 - this.z / width) * 2.8;
        const alpha = (1 - this.z / width);

        ctx.beginPath();
        ctx.moveTo(prevX, prevY);
        ctx.lineTo(px, py);
        ctx.strokeStyle = `rgba(0, 240, 255, ${alpha})`;
        ctx.lineWidth = size;
        ctx.stroke();
      }
    }
  }

  function initWarp() {
    stars = [];
    for (let i = 0; i < starCount; i++) {
      stars.push(new Star());
    }
  }

  function drawWarp() {
    ctx.fillStyle = 'rgba(6, 9, 19, 0.4)';
    ctx.fillRect(0, 0, width, height);

    const speed = mouse.isActive ? 16 : 8;
    for (let s of stars) {
      s.update(speed);
      s.draw();
    }
  }

  /* ---- MODE 3: CYBER WAVES ---- */
  let waveStep = 0;
  function drawWaves() {
    ctx.fillStyle = 'rgba(6, 9, 19, 0.2)';
    ctx.fillRect(0, 0, width, height);

    waveStep += 0.02;
    const lines = 7;
    const segmentWidth = 25;

    for (let l = 0; l < lines; l++) {
      ctx.beginPath();
      const baseY = height * 0.4 + l * 40;
      const color = l % 2 === 0 ? 'rgba(0, 240, 255,' : 'rgba(157, 78, 221,';

      for (let x = 0; x <= width + segmentWidth; x += segmentWidth) {
        const mouseFactor = mouse.isActive
          ? Math.max(0, 1 - Math.hypot(x - mouse.x, baseY - mouse.y) / 250) * 45
          : 0;

        const y = baseY + Math.sin(x * 0.005 + waveStep + l * 0.4) * 35 +
                          Math.cos(x * 0.01 + waveStep * 0.8) * 20 - mouseFactor;

        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }

      ctx.strokeStyle = `${color} 0.45)`;
      ctx.lineWidth = 1.6;
      ctx.shadowBlur = 10;
      ctx.shadowColor = l % 2 === 0 ? '#00f0ff' : '#9d4edd';
      ctx.stroke();
      ctx.shadowBlur = 0;
    }
  }

  /* ---- SHOCKWAVES HANDLER ---- */
  function drawShockwaves() {
    for (let i = shockwaves.length - 1; i >= 0; i--) {
      const sw = shockwaves[i];
      sw.radius += sw.speed;
      sw.opacity -= 0.015;

      if (sw.opacity <= 0 || sw.radius >= sw.maxRadius) {
        shockwaves.splice(i, 1);
        continue;
      }

      ctx.beginPath();
      ctx.arc(sw.x, sw.y, sw.radius, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(0, 240, 255, ${sw.opacity})`;
      ctx.lineWidth = 2.5;
      ctx.shadowBlur = 15;
      ctx.shadowColor = '#00f0ff';
      ctx.stroke();
      ctx.shadowBlur = 0;
    }
  }

  function resetEffects() {
    if (currentMode === 'neural') initNeural();
    if (currentMode === 'warp') initWarp();
  }

  // Animation Loop
  initNeural();
  function animate() {
    if (currentMode === 'neural') {
      drawNeural();
    } else if (currentMode === 'warp') {
      drawWarp();
    } else if (currentMode === 'waves') {
      drawWaves();
    }

    drawShockwaves();
    requestAnimationFrame(animate);
  }
  animate();
}

/* ==========================================================================
   2. WEB AUDIO UI SOUND SYNTHESIZER
   ========================================================================== */
let audioCtx = null;
let soundEnabled = true;

function initSoundEngine() {
  const soundToggleBtn = document.getElementById('sound-toggle-btn');
  const soundIcon = document.getElementById('sound-icon');

  if (soundToggleBtn) {
    soundToggleBtn.addEventListener('click', () => {
      soundEnabled = !soundEnabled;
      if (soundEnabled) {
        soundToggleBtn.classList.add('active');
        soundIcon.className = 'fa-solid fa-volume-high';
        playSynthSound(600, 'sine', 0.1);
      } else {
        soundToggleBtn.classList.remove('active');
        soundIcon.className = 'fa-solid fa-volume-xmark';
      }
    });
  }

  // Attach hover sounds to buttons
  const interactiveBtns = document.querySelectorAll('.btn, .filter-btn, .nav-link, .social-btn, .ctrl-btn');
  interactiveBtns.forEach(btn => {
    btn.addEventListener('mouseenter', () => {
      if (soundEnabled) playSynthSound(750, 'sine', 0.03, 0.06);
    });
    btn.addEventListener('click', () => {
      if (soundEnabled) playSynthSound(420, 'triangle', 0.06, 0.1);
    });
  });
}

function playSynthSound(freq = 440, type = 'sine', duration = 0.08, volume = 0.08) {
  if (!soundEnabled) return;
  try {
    if (!audioCtx) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (AudioContextClass) audioCtx = new AudioContextClass();
    }
    if (!audioCtx) return;
    if (audioCtx.state === 'suspended') {
      audioCtx.resume();
    }

    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, audioCtx.currentTime);

    gain.gain.setValueAtTime(volume, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + duration);

    osc.connect(gain);
    gain.connect(audioCtx.destination);

    osc.start();
    osc.stop(audioCtx.currentTime + duration);
  } catch (err) {
    // Audio context may be restricted by browser until user gesture
  }
}

/* ==========================================================================
   3. TYPEWRITER EFFECT
   ========================================================================== */
function initTypewriter() {
  const typewriterElement = document.getElementById('typewriter');
  if (!typewriterElement) return;

  const words = [
    'Web Development Solutions.',
    'WordPress Custom Sites & Themes.',
    'Pixel-Perfect HTML & Modern CSS.',
    'AI-Powered Smart Web Experiences.',
    'Fast & Mobile Responsive Platforms.'
  ];

  let wordIndex = 0;
  let charIndex = 0;
  let isDeleting = false;
  const typingSpeed = 90;
  const deletingSpeed = 45;
  const pauseEnd = 1600;

  function type() {
    const currentWord = words[wordIndex];

    if (!isDeleting) {
      typewriterElement.textContent = currentWord.substring(0, charIndex + 1);
      charIndex++;

      if (charIndex === currentWord.length) {
        isDeleting = true;
        setTimeout(type, pauseEnd);
        return;
      }
      setTimeout(type, typingSpeed);
    } else {
      typewriterElement.textContent = currentWord.substring(0, charIndex - 1);
      charIndex--;

      if (charIndex === 0) {
        isDeleting = false;
        wordIndex = (wordIndex + 1) % words.length;
        setTimeout(type, 300);
        return;
      }
      setTimeout(type, deletingSpeed);
    }
  }

  type();
}

/* ==========================================================================
   4. 3D TILT EFFECT FOR PROFILE CARD
   ========================================================================== */
function initProfile3DTilt() {
  const card = document.getElementById('profile-card');
  if (!card) return;

  card.addEventListener('mousemove', (e) => {
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    const rotateX = ((y - centerY) / centerY) * -12;
    const rotateY = ((x - centerX) / centerX) * 12;

    card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.02, 1.02, 1.02)`;
  });

  card.addEventListener('mouseleave', () => {
    card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)';
  });
}

/* ==========================================================================
   5. STATS COUNTER ANIMATION
   ========================================================================== */
function initStatsCounter() {
  const statNumbers = document.querySelectorAll('.stat-number');
  if (!statNumbers.length) return;

  let hasAnimated = false;
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersectEvent || entry.isIntersecting) {
        if (!hasAnimated) {
          hasAnimated = true;
          statNumbers.forEach(num => {
            const target = parseInt(num.getAttribute('data-target'), 10);
            animateNumber(num, target, 1800);
          });
        }
      }
    });
  }, { threshold: 0.3 });

  const statsContainer = document.querySelector('.hero-stats');
  if (statsContainer) observer.observe(statsContainer);
}

function animateNumber(element, target, duration) {
  let start = 0;
  const startTime = performance.now();

  function updateCount(currentTime) {
    const elapsed = currentTime - startTime;
    const progress = Math.min(elapsed / duration, 1);
    // EaseOutQuad
    const current = Math.floor(progress * (2 - progress) * target);
    element.textContent = current;

    if (progress < 1) {
      requestAnimationFrame(updateCount);
    } else {
      element.textContent = target;
    }
  }

  requestAnimationFrame(updateCount);
}

/* ==========================================================================
   6. PROJECT FILTERS & MODAL
   ========================================================================== */
function initProjectsFilter() {
  const filterBtns = document.querySelectorAll('.filter-btn');
  const projectCards = document.querySelectorAll('.project-card');

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const filterValue = btn.getAttribute('data-filter');

      projectCards.forEach(card => {
        const category = card.getAttribute('data-category');
        if (filterValue === 'all' || category === filterValue) {
          card.style.display = 'flex';
          card.style.opacity = '0';
          card.style.transform = 'scale(0.95)';
          setTimeout(() => {
            card.style.transition = 'all 0.35s ease';
            card.style.opacity = '1';
            card.style.transform = 'scale(1)';
          }, 50);
        } else {
          card.style.display = 'none';
        }
      });
    });
  });
}

const projectData = {
  'ai-nexus': {
    title: 'Nexus AI Intelligence Platform',
    category: 'AI & Modern Web Application',
    client: 'SaaS Innovators',
    duration: '3 Weeks',
    overview: 'An advanced web portal that couples client-side state handling with high-speed LLM APIs. Users can generate creative copy, transform raw text, format code snippets, and review insights via modern cybernetic UI dashboards.',
    highlights: [
      'Real-time streaming text generation with zero lag',
      'Futuristic dark mode interface with responsive typography',
      'Custom prompt library and API rate-limit management',
      'Fully responsive for mobile, tablet, and widescreen monitors'
    ],
    tech: 'HTML5, Modern CSS, Web APIs, LLM Integration, Responsive Grid'
  },
  'luxestore': {
    title: 'LuxeStore E-Commerce Brand',
    category: 'WordPress & WooCommerce Architecture',
    client: 'Luxe Global Retail',
    duration: '4 Weeks',
    overview: 'A high-converting online fashion store developed on WordPress with custom Elementor Pro designs and a streamlined WooCommerce checkout funnel optimized for 99+ PageSpeed score.',
    highlights: [
      'Tailored product filtering by color, size, and category',
      'Integration with Stripe, PayPal, and Apple Pay',
      'Micro-animations on cart interactions and checkout transitions',
      'SEO-structured schema markup for rich Google search cards'
    ],
    tech: 'WordPress, WooCommerce, Elementor Pro, Custom CSS, Redis Cache'
  },
  'apex-agency': {
    title: 'Apex Agency Corporate Showcase',
    category: 'HTML5 & CSS3 Keyframe Animations',
    client: 'Apex Creative Studio',
    duration: '2 Weeks',
    overview: 'A breathtaking corporate portfolio website built with pure semantic HTML5 and cutting-edge CSS animations. Crafted without heavy JS libraries for instantaneous page loads.',
    highlights: [
      'Hardware-accelerated CSS 3D transforms & glassmorphism',
      'Fully accessible semantic structure with perfect Lighthouse score',
      'Adaptive layouts for mobile, tablets, and 4K desktop screens',
      'Interactive work showcase with smooth tab navigation'
    ],
    tech: 'HTML5 Semantic, CSS3 Flexbox & Grid, CSS Keyframes, SVG Graphics'
  },
  'neuro-chat': {
    title: 'NeuroChat Conversational Agent',
    category: 'AI Assistant & Frontend Interface',
    client: 'NextGen Support',
    duration: '2.5 Weeks',
    overview: 'A conversational AI interface designed to streamline customer support and lead capture. Features typing stream simulations, interactive quick-action buttons, and session memory.',
    highlights: [
      'Dynamic message streaming with audio-haptic feedback',
      'Customizable color themes and prompt personality presets',
      'Lightweight vanilla JavaScript architecture for ultra-fast performance',
      'Secure API proxy handling to prevent key exposure'
    ],
    tech: 'JavaScript ES6+, Modern CSS, Web Audio API, AI APIs'
  },
  'wp-estate': {
    title: 'UrbanNest Real Estate Hub',
    category: 'WordPress Custom CMS & Post Types',
    client: 'UrbanNest Properties',
    duration: '3.5 Weeks',
    overview: 'A robust property marketplace built on WordPress featuring custom post types, interactive map markers, and customizable mortgage calculators for real estate buyers.',
    highlights: [
      'Advanced custom fields (ACF) for property specifications',
      'Fast Ajax property filters for instant price and location updates',
      'Automated email lead notifications to realtors',
      'Optimized media delivery for high-res property photo galleries'
    ],
    tech: 'WordPress CMS, ACF Pro, Ajax Filtering, Custom CSS Grid'
  },
  'cyber-grid': {
    title: 'CyberGrid Interactive Showcase',
    category: 'HTML5 & Modern CSS3 FX',
    client: 'Personal & Creative Portfolio',
    duration: '1.5 Weeks',
    overview: 'A futuristic cyber-aesthetic showcase leveraging canvas mesh animations, glassmorphic UI cards, synthesized audio feedback, and dynamic responsive layouts.',
    highlights: [
      'Custom HTML5 canvas particle physics with mouse repulsion',
      'Neon glow typography with layered SVG drop shadows',
      'Full responsive touch support for mobile & tablet users',
      'Modular CSS architecture for seamless scalability'
    ],
    tech: 'HTML5 Canvas, CSS3 Custom Properties, Web Audio API, Vanilla JS'
  }
};

function initProjectModal() {
  const modal = document.getElementById('project-modal');
  const modalTitle = document.getElementById('modal-title');
  const modalBody = document.getElementById('modal-body');
  const modalClose = document.getElementById('modal-close');

  if (!modal) return;

  function openModal(projectId) {
    const data = projectData[projectId] || projectData['ai-nexus'];

    modalTitle.textContent = data.title;
    modalBody.innerHTML = `
      <div class="modal-meta-grid">
        <div class="modal-meta-item">
          <strong>Category</strong>
          <span>${data.category}</span>
        </div>
        <div class="modal-meta-item">
          <strong>Client</strong>
          <span>${data.client}</span>
        </div>
        <div class="modal-meta-item">
          <strong>Timeline</strong>
          <span>${data.duration}</span>
        </div>
      </div>

      <h4><i class="fa-solid fa-file-lines"></i> Project Overview</h4>
      <p>${data.overview}</p>

      <h4><i class="fa-solid fa-list-check"></i> Key Features &amp; Deliverables</h4>
      <ul>
        ${data.highlights.map(item => `<li><i class="fa-solid fa-check" style="color: var(--cyan); margin-right: 6px;"></i> ${item}</li>`).join('')}
      </ul>

      <h4><i class="fa-solid fa-code"></i> Technologies Used</h4>
      <p style="color: var(--cyan); font-family: var(--font-code); font-size: 0.88rem;">${data.tech}</p>

      <div style="margin-top: 1.8rem; display: flex; gap: 0.85rem; flex-wrap: wrap;">
        <a href="${demoUrlMap[projectId] || 'demos/ai-nexus/index.html'}" target="_blank" class="btn btn-primary btn-sm btn-glow">
          <i class="fa-solid fa-arrow-up-right-from-square"></i> Open Live Interactive Demo
        </a>
        <a href="#contact" class="btn btn-secondary btn-sm modal-contact-trigger">
          <i class="fa-solid fa-handshake"></i> Request Similar Project
        </a>
        <button class="btn btn-outline btn-sm" onclick="document.getElementById('modal-close').click();">
          <i class="fa-solid fa-xmark"></i> Close Window
        </button>
      </div>
    `;

    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';

    // Hook contact button inside modal
    const contactTrigger = modalBody.querySelector('.modal-contact-trigger');
    if (contactTrigger) {
      contactTrigger.addEventListener('click', () => {
        closeModal();
      });
    }
  }

  const demoUrlMap = {
    'ai-nexus': 'demos/ai-nexus/index.html',
    'luxestore': 'demos/luxestore/index.html',
    'apex-agency': 'demos/apex-agency/index.html',
    'neuro-chat': 'demos/neuro-chat/index.html',
    'wp-estate': 'demos/luxestore/index.html',
    'cyber-grid': 'demos/apex-agency/index.html'
  };

  function closeModal() {
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  // Trigger buttons (Only triggers modal on details button)
  document.querySelectorAll('.project-modal-trigger').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const proj = btn.getAttribute('data-project');
      openModal(proj);
    });
  });

  if (modalClose) {
    modalClose.addEventListener('click', closeModal);
  }

  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.classList.contains('open')) {
      closeModal();
    }
  });
}

/* ==========================================================================
   7. CONTACT FORM VALIDATION & CELEBRATION CONFETTI
   ========================================================================== */
function initContactForm() {
  const form = document.getElementById('contact-form');
  const feedback = document.getElementById('form-feedback');
  if (!form) return;

  const nameInput = document.getElementById('name');
  const emailInput = document.getElementById('email');
  const messageInput = document.getElementById('message');

  const nameError = document.getElementById('name-error');
  const emailError = document.getElementById('email-error');
  const messageError = document.getElementById('message-error');

  function validateEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    let isValid = true;

    // Validate Name
    if (!nameInput.value.trim()) {
      nameError.classList.add('active');
      isValid = false;
    } else {
      nameError.classList.remove('active');
    }

    // Validate Email
    if (!emailInput.value.trim() || !validateEmail(emailInput.value.trim())) {
      emailError.classList.add('active');
      isValid = false;
    } else {
      emailError.classList.remove('active');
    }

    // Validate Message
    if (!messageInput.value.trim()) {
      messageError.classList.add('active');
      isValid = false;
    } else {
      messageError.classList.remove('active');
    }

    if (!isValid) {
      feedback.className = 'form-feedback error';
      feedback.textContent = 'Please fill out all required fields properly.';
      playSynthSound(280, 'sawtooth', 0.15, 0.1);
      return;
    }

    // Success State
    const submitBtn = document.getElementById('submit-btn');
    const originalText = submitBtn.innerHTML;
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> <span>Sending Message...</span>';

    setTimeout(() => {
      submitBtn.disabled = false;
      submitBtn.innerHTML = originalText;

      feedback.className = 'form-feedback success';
      feedback.innerHTML = `
        <i class="fa-solid fa-circle-check"></i>
        <strong>Thank You, ${nameInput.value.trim()}!</strong>
        Your message has been sent to <strong>Abdulrehman</strong>. I will get in touch with you shortly!
      `;

      // Celebration Confetti!
      triggerCelebrationConfetti();
      playSynthSound(680, 'sine', 0.25, 0.15);

      form.reset();
    }, 900);
  });
}

function triggerCelebrationConfetti() {
  if (typeof confetti === 'function') {
    // Left burst
    confetti({
      particleCount: 75,
      spread: 60,
      origin: { x: 0.2, y: 0.6 },
      colors: ['#00f0ff', '#0070f3', '#9d4edd', '#ffffff']
    });
    // Right burst
    confetti({
      particleCount: 75,
      spread: 60,
      origin: { x: 0.8, y: 0.6 },
      colors: ['#00f0ff', '#0070f3', '#9d4edd', '#ffffff']
    });
  }
}

/* ==========================================================================
   8. NAVIGATION & SCROLLSPY
   ========================================================================== */
function initNavigation() {
  const navbar = document.getElementById('navbar');
  const mobileToggle = document.getElementById('mobile-toggle');
  const navMenu = document.getElementById('nav-menu');
  const navLinks = document.querySelectorAll('.nav-link');
  const backToTop = document.getElementById('back-to-top');

  // Sticky Navbar on Scroll
  window.addEventListener('scroll', () => {
    if (window.scrollY > 40) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }

    // Scrollspy active section
    let current = '';
    const sections = document.querySelectorAll('section[id]');
    sections.forEach(section => {
      const sectionTop = section.offsetTop - 120;
      const sectionHeight = section.clientHeight;
      if (window.scrollY >= sectionTop && window.scrollY < sectionTop + sectionHeight) {
        current = section.getAttribute('id');
      }
    });

    navLinks.forEach(link => {
      link.classList.remove('active');
      if (link.getAttribute('href') === `#${current}`) {
        link.classList.add('active');
      }
    });
  });

  // Mobile Toggle
  if (mobileToggle && navMenu) {
    mobileToggle.addEventListener('click', () => {
      mobileToggle.classList.toggle('open');
      navMenu.classList.toggle('open');
    });

    // Close on link click
    navLinks.forEach(link => {
      link.addEventListener('click', () => {
        mobileToggle.classList.remove('open');
        navMenu.classList.remove('open');
      });
    });
  }

  // Back to Top button
  if (backToTop) {
    backToTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // CV Download simulation
  const cvBtn = document.getElementById('download-cv-btn');
  if (cvBtn) {
    cvBtn.addEventListener('click', (e) => {
      e.preventDefault();
      alert("Abdulrehman's Resume & Portfolio Profile summary is ready! Contact Abdulrehman to receive the full custom PDF.");
    });
  }
}

/* ==========================================================================
   9. INTERACTIVE CURSOR GLOW FOLLOWER
   ========================================================================== */
function initCursorGlow() {
  const glow = document.getElementById('cursor-glow');
  if (!glow || window.innerWidth < 768) return;

  let currentX = window.innerWidth / 2;
  let currentY = window.innerHeight / 2;
  let targetX = currentX;
  let targetY = currentY;

  window.addEventListener('mousemove', (e) => {
    targetX = e.clientX;
    targetY = e.clientY;
  });

  function renderCursor() {
    currentX += (targetX - currentX) * 0.12;
    currentY += (targetY - currentY) * 0.12;
    glow.style.transform = `translate(${currentX}px, ${currentY}px) translate(-50%, -50%)`;
    requestAnimationFrame(renderCursor);
  }
  renderCursor();
}

/* ==========================================================================
   10. INDIVIDUAL CARD LIVE BACKGROUND CANVASES (UNIQUE FOR EVERY BOX)
   ========================================================================== */
function initCardCanvases() {
  const canvases = document.querySelectorAll('.card-live-canvas');
  if (!canvases.length) return;

  const cardRenderers = [];

  canvases.forEach(canvas => {
    const ctx = canvas.getContext('2d');
    const fxType = canvas.getAttribute('data-fx');
    let width = (canvas.width = canvas.parentElement.offsetWidth || 300);
    let height = (canvas.height = canvas.parentElement.offsetHeight || 250);
    let isVisible = false;

    // Handle Resize
    const resizeObserver = new ResizeObserver(entries => {
      for (let entry of entries) {
        width = canvas.width = entry.contentRect.width || 300;
        height = canvas.height = entry.contentRect.height || 250;
      }
    });
    resizeObserver.observe(canvas.parentElement);

    // Visibility Observer
    const visObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        isVisible = entry.isIntersecting;
      });
    }, { threshold: 0.05 });
    visObserver.observe(canvas.parentElement);

    // Initialize state per effect type
    const state = initFxState(fxType, width, height);

    cardRenderers.push({
      canvas,
      ctx,
      fxType,
      state,
      getWidth: () => width,
      getHeight: () => height,
      getVisible: () => isVisible
    });
  });

  // State Initializer for each effect
  function initFxState(type, w, h) {
    const s = { time: 0, items: [] };

    if (type === 'html-matrix') {
      const tags = ['<div>', '<section>', '<html>', 'CSS3', '</>', '<body>', '<main>', 'Flex', '<h1/>', '<nav>'];
      const cols = Math.floor(w / 40) + 1;
      for (let i = 0; i < cols; i++) {
        s.items.push({
          x: i * 40 + 10,
          y: Math.random() * h,
          speed: Math.random() * 0.8 + 0.4,
          tag: tags[Math.floor(Math.random() * tags.length)],
          color: Math.random() > 0.5 ? '#e44d26' : '#38bdf8'
        });
      }
    } else if (type === 'css-cubes') {
      for (let i = 0; i < 4; i++) {
        s.items.push({
          x: Math.random() * w,
          y: Math.random() * h,
          size: Math.random() * 20 + 15,
          angle: Math.random() * Math.PI,
          rotSpeed: (Math.random() - 0.5) * 0.02,
          vx: (Math.random() - 0.5) * 0.4,
          vy: (Math.random() - 0.5) * 0.4
        });
      }
    } else if (type === 'neural-synapse') {
      for (let i = 0; i < 8; i++) {
        s.items.push({
          x: Math.random() * w,
          y: Math.random() * h,
          vx: (Math.random() - 0.5) * 0.5,
          vy: (Math.random() - 0.5) * 0.5,
          pulse: Math.random(),
          pulseSpeed: 0.03
        });
      }
    } else if (type === 'emerald-sparks') {
      for (let i = 0; i < 20; i++) {
        s.items.push({
          x: Math.random() * w,
          y: Math.random() * h,
          vy: Math.random() * 0.6 + 0.2,
          radius: Math.random() * 2 + 1,
          alpha: Math.random(),
          sparkle: Math.random() * 0.05
        });
      }
    } else if (type === 'binary-stream') {
      for (let i = 0; i < 16; i++) {
        s.items.push({
          x: Math.random() * w,
          y: Math.random() * h,
          vy: Math.random() * 0.5 + 0.3,
          val: Math.random() > 0.5 ? '1' : '0',
          alpha: Math.random() * 0.6 + 0.2
        });
      }
    } else if (type === 'stardust' || type === 'constellation-strip') {
      for (let i = 0; i < 18; i++) {
        s.items.push({
          x: Math.random() * w,
          y: Math.random() * h,
          r: Math.random() * 1.5 + 1,
          phase: Math.random() * Math.PI * 2
        });
      }
    } else if (type === 'bokeh-orbs') {
      for (let i = 0; i < 5; i++) {
        s.items.push({
          x: Math.random() * w,
          y: Math.random() * h,
          r: Math.random() * 35 + 25,
          vx: (Math.random() - 0.5) * 0.3,
          vy: (Math.random() - 0.5) * 0.3,
          hue: Math.random() > 0.5 ? 185 : 280
        });
      }
    } else if (type === 'cyber-rain') {
      for (let i = 0; i < 15; i++) {
        s.items.push({
          x: Math.random() * w,
          y: Math.random() * h,
          length: Math.random() * 25 + 15,
          speed: Math.random() * 2 + 1.5,
          color: Math.random() > 0.5 ? '#00f0ff' : '#ff007f'
        });
      }
    } else if (type === 'speed-streaks') {
      for (let i = 0; i < 10; i++) {
        s.items.push({
          x: Math.random() * w,
          y: Math.random() * h,
          len: Math.random() * 60 + 40,
          speed: Math.random() * 4 + 3,
          color: Math.random() > 0.5 ? '#00f0ff' : '#38bdf8'
        });
      }
    }

    return s;
  }

  // Animation Loop
  function renderAllCards(t) {
    cardRenderers.forEach(r => {
      if (!r.getVisible()) return;

      const w = r.getWidth();
      const h = r.getHeight();
      const ctx = r.ctx;
      r.state.time += 0.02;
      const tm = r.state.time;

      ctx.clearRect(0, 0, w, h);

      switch (r.fxType) {
        /* 1. BIOMETRIC ECG MESH (About Bio) */
        case 'biometric-mesh': {
          ctx.strokeStyle = 'rgba(0, 240, 255, 0.45)';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          const scanX = ((tm * 45) % (w + 100)) - 50;

          for (let x = 0; x < w; x += 4) {
            let y = h * 0.55;
            const dist = Math.abs(x - scanX);
            if (dist < 40) {
              const spike = Math.sin((dist / 40) * Math.PI) * 25;
              y += (Math.sin(x * 0.3) > 0 ? -spike : spike * 0.6);
            }
            if (x === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.stroke();

          // Blip dot
          ctx.fillStyle = '#00f0ff';
          ctx.beginPath();
          ctx.arc(Math.min(Math.max(scanX, 5), w - 5), h * 0.55, 3, 0, Math.PI * 2);
          ctx.shadowBlur = 8;
          ctx.shadowColor = '#00f0ff';
          ctx.fill();
          ctx.shadowBlur = 0;
          break;
        }

        /* 2. CIRCUIT BOARD PCB LINES (About Value Matrix) */
        case 'circuit-board': {
          ctx.strokeStyle = 'rgba(0, 240, 255, 0.2)';
          ctx.lineWidth = 1.2;
          const rows = 4;
          for (let i = 1; i <= rows; i++) {
            const y = (h / (rows + 1)) * i;
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(w * 0.4, y);
            ctx.lineTo(w * 0.55, y + (i % 2 === 0 ? 20 : -20));
            ctx.lineTo(w, y + (i % 2 === 0 ? 20 : -20));
            ctx.stroke();

            // Electric pulse dot
            const pulseProgress = ((tm * 0.4 + i * 0.25) % 1);
            const px = pulseProgress * w;
            ctx.fillStyle = i % 2 === 0 ? '#00f0ff' : '#9d4edd';
            ctx.beginPath();
            ctx.arc(px, y, 2.5, 0, Math.PI * 2);
            ctx.shadowBlur = 6;
            ctx.shadowColor = '#00f0ff';
            ctx.fill();
            ctx.shadowBlur = 0;
          }
          break;
        }

        /* 3. HTML CODE MATRIX RAIN (Skill: HTML5) */
        case 'html-matrix': {
          ctx.font = '11px "Fira Code", monospace';
          r.state.items.forEach(it => {
            it.y += it.speed;
            if (it.y > h + 20) it.y = -10;
            ctx.fillStyle = it.color;
            ctx.globalAlpha = 0.5;
            ctx.fillText(it.tag, it.x, it.y);
            ctx.globalAlpha = 1.0;
          });
          break;
        }

        /* 4. 3D FLOATING CSS CUBES (Skill: CSS3) */
        case 'css-cubes': {
          r.state.items.forEach(c => {
            c.angle += c.rotSpeed;
            c.x += c.vx;
            c.y += c.vy;
            if (c.x < 0 || c.x > w) c.vx *= -1;
            if (c.y < 0 || c.y > h) c.vy *= -1;

            ctx.save();
            ctx.translate(c.x, c.y);
            ctx.rotate(c.angle);
            ctx.strokeStyle = 'rgba(56, 189, 248, 0.4)';
            ctx.lineWidth = 1.5;
            ctx.strokeRect(-c.size / 2, -c.size / 2, c.size, c.size);
            ctx.strokeStyle = 'rgba(157, 78, 221, 0.35)';
            ctx.strokeRect(-c.size / 3, -c.size / 3, c.size * 0.7, c.size * 0.7);
            ctx.restore();
          });
          break;
        }

        /* 5. WORDPRESS ORBITAL RINGS (Skill: WordPress) */
        case 'wp-rings': {
          ctx.save();
          ctx.translate(w * 0.82, h * 0.45);
          for (let rIdx = 1; rIdx <= 3; rIdx++) {
            const rad = rIdx * 28;
            const dir = rIdx % 2 === 0 ? 1 : -1;
            ctx.beginPath();
            ctx.arc(0, 0, rad, 0, Math.PI * 2);
            ctx.strokeStyle = `rgba(56, 189, 248, ${0.12 * rIdx})`;
            ctx.lineWidth = 1;
            ctx.stroke();

            // Satellite node
            const a = tm * dir * (0.8 / rIdx);
            ctx.fillStyle = '#00f0ff';
            ctx.beginPath();
            ctx.arc(Math.cos(a) * rad, Math.sin(a) * rad, 2.5, 0, Math.PI * 2);
            ctx.shadowBlur = 6;
            ctx.shadowColor = '#00f0ff';
            ctx.fill();
            ctx.shadowBlur = 0;
          }
          ctx.restore();
          break;
        }

        /* 6. NEURAL SYNAPSE NETWORK (Skill: AI Solutions) */
        case 'neural-synapse': {
          const pts = r.state.items;
          pts.forEach(p => {
            p.x += p.vx;
            p.y += p.vy;
            if (p.x < 0 || p.x > w) p.vx *= -1;
            if (p.y < 0 || p.y > h) p.vy *= -1;
          });

          for (let i = 0; i < pts.length; i++) {
            for (let j = i + 1; j < pts.length; j++) {
              const dx = pts[i].x - pts[j].x;
              const dy = pts[i].y - pts[j].y;
              const dist = Math.hypot(dx, dy);
              if (dist < 90) {
                ctx.beginPath();
                ctx.moveTo(pts[i].x, pts[i].y);
                ctx.lineTo(pts[j].x, pts[j].y);
                ctx.strokeStyle = `rgba(157, 78, 221, ${0.45 * (1 - dist / 90)})`;
                ctx.lineWidth = 1;
                ctx.stroke();
              }
            }
            ctx.beginPath();
            ctx.arc(pts[i].x, pts[i].y, 2.5, 0, Math.PI * 2);
            ctx.fillStyle = '#9d4edd';
            ctx.fill();
          }
          break;
        }

        /* 7. DATA LASERS (Project 1: Nexus AI) */
        case 'data-lasers': {
          for (let l = 0; l < 3; l++) {
            const y = h * (0.3 + l * 0.25);
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(w, y);
            ctx.strokeStyle = 'rgba(0, 240, 255, 0.15)';
            ctx.lineWidth = 1;
            ctx.stroke();

            // Laser runner
            const lx = ((tm * 120 + l * 80) % (w + 60)) - 30;
            const grad = ctx.createLinearGradient(lx - 40, y, lx, y);
            grad.addColorStop(0, 'transparent');
            grad.addColorStop(1, '#00f0ff');
            ctx.strokeStyle = grad;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(lx - 40, y);
            ctx.lineTo(lx, y);
            ctx.stroke();
          }
          break;
        }

        /* 8. EMERALD LUXURY SPARKS (Project 2: LuxeStore) */
        case 'emerald-sparks': {
          r.state.items.forEach(p => {
            p.y -= p.vy;
            if (p.y < -5) { p.y = h + 5; p.x = Math.random() * w; }
            p.alpha = Math.abs(Math.sin(tm * 2 + p.x));
            ctx.fillStyle = `rgba(16, 185, 129, ${p.alpha * 0.5})`;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
            ctx.fill();
          });
          break;
        }

        /* 9. WIREFRAME PERSPECTIVE TERRAIN (Project 3: Apex Agency) */
        case 'wireframe-terrain': {
          ctx.strokeStyle = 'rgba(0, 240, 255, 0.25)';
          ctx.lineWidth = 1;
          const horizon = h * 0.6;
          for (let z = 0; z < 6; z++) {
            const y = horizon + Math.pow(z / 6, 2) * (h - horizon);
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(w, y);
            ctx.stroke();
          }
          for (let x = -w * 0.2; x <= w * 1.2; x += 40) {
            ctx.beginPath();
            ctx.moveTo(w * 0.5, horizon);
            ctx.lineTo(x, h);
            ctx.stroke();
          }
          break;
        }

        /* 10. AUDIO SPECTRUM EQUALIZER (Project 4: NeuroChat) */
        case 'audio-spectrum': {
          const barCount = 18;
          const barWidth = w / (barCount * 1.6);
          const gap = barWidth * 0.6;
          for (let b = 0; b < barCount; b++) {
            const barHeight = Math.abs(Math.sin(tm * 3 + b * 0.45) * Math.cos(b * 0.8)) * (h * 0.5) + 8;
            const bx = b * (barWidth + gap) + 15;
            const by = h - barHeight - 12;

            const grad = ctx.createLinearGradient(0, by, 0, h);
            grad.addColorStop(0, '#00f0ff');
            grad.addColorStop(1, 'rgba(157, 78, 221, 0.2)');
            ctx.fillStyle = grad;
            ctx.fillRect(bx, by, barWidth, barHeight);
          }
          break;
        }

        /* 11. BLUEPRINT RADAR (Project 5: WP Estate) */
        case 'blueprint-radar': {
          ctx.strokeStyle = 'rgba(34, 197, 94, 0.2)';
          ctx.lineWidth = 1;
          for (let x = 0; x < w; x += 25) {
            ctx.beginPath();
            ctx.moveTo(x, 0);
            ctx.lineTo(x, h);
            ctx.stroke();
          }
          for (let y = 0; y < h; y += 25) {
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(w, y);
            ctx.stroke();
          }
          // Scan sweep
          const sy = (tm * 25) % h;
          ctx.fillStyle = 'rgba(34, 197, 94, 0.15)';
          ctx.fillRect(0, sy - 2, w, 4);
          break;
        }

        /* 12. CYBER PHOSPHOR RAIN (Project 6: CyberGrid) */
        case 'cyber-rain': {
          r.state.items.forEach(d => {
            d.y += d.speed;
            if (d.y > h + d.length) { d.y = -d.length; d.x = Math.random() * w; }
            const grad = ctx.createLinearGradient(d.x, d.y - d.length, d.x, d.y);
            grad.addColorStop(0, 'transparent');
            grad.addColorStop(1, d.color);
            ctx.strokeStyle = grad;
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.moveTo(d.x, d.y - d.length);
            ctx.lineTo(d.x, d.y);
            ctx.stroke();
          });
          break;
        }

        /* 13. BINARY DATA STREAM (Service 1: Frontend) */
        case 'binary-stream': {
          ctx.font = '12px "Fira Code", monospace';
          r.state.items.forEach(b => {
            b.y -= b.vy;
            if (b.y < -10) { b.y = h + 10; b.x = Math.random() * w; }
            ctx.fillStyle = `rgba(0, 240, 255, ${b.alpha * 0.45})`;
            ctx.fillText(b.val, b.x, b.y);
          });
          break;
        }

        /* 14. FLOATING CYBER HONEYCOMB HEXAGONS (Service 2: WordPress) */
        case 'floating-hexagons': {
          const hexR = 24;
          const dx = hexR * 1.5;
          const dy = hexR * Math.sqrt(3);
          ctx.lineWidth = 1;

          for (let row = 0; row < 4; row++) {
            for (let col = 0; col < 6; col++) {
              const hx = col * dx + 20;
              const hy = row * dy + (col % 2 === 0 ? 0 : dy / 2) + 15;
              const pulse = Math.sin(tm * 1.5 + col + row);
              ctx.strokeStyle = `rgba(56, 189, 248, ${Math.max(0.08, pulse * 0.35)})`;

              ctx.beginPath();
              for (let a = 0; a < 6; a++) {
                const angle = (Math.PI / 3) * a;
                const px = hx + hexR * 0.55 * Math.cos(angle);
                const py = hy + hexR * 0.55 * Math.sin(angle);
                if (a === 0) ctx.moveTo(px, py);
                else ctx.lineTo(px, py);
              }
              ctx.closePath();
              ctx.stroke();
            }
          }
          break;
        }

        /* 15. QUANTUM ATOM ORBIT (Service 3: AI Integration) */
        case 'quantum-orbit': {
          ctx.save();
          ctx.translate(w * 0.78, h * 0.45);
          // Core
          ctx.fillStyle = '#9d4edd';
          ctx.beginPath();
          ctx.arc(0, 0, 5, 0, Math.PI * 2);
          ctx.shadowBlur = 10;
          ctx.shadowColor = '#9d4edd';
          ctx.fill();
          ctx.shadowBlur = 0;

          // 3 Ellipses
          for (let el = 0; el < 3; el++) {
            ctx.save();
            ctx.rotate((Math.PI / 3) * el + tm * 0.2);
            ctx.beginPath();
            ctx.ellipse(0, 0, 45, 16, 0, 0, Math.PI * 2);
            ctx.strokeStyle = 'rgba(0, 240, 255, 0.25)';
            ctx.lineWidth = 1;
            ctx.stroke();

            // Electron
            const eAngle = tm * 2 + el * 2;
            ctx.fillStyle = '#00f0ff';
            ctx.beginPath();
            ctx.arc(45 * Math.cos(eAngle), 16 * Math.sin(eAngle), 2.5, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          }
          ctx.restore();
          break;
        }

        /* 16. SPEED STREAKS (Service 4: Speed Boost) */
        case 'speed-streaks': {
          r.state.items.forEach(st => {
            st.x += st.speed;
            if (st.x > w + st.len) { st.x = -st.len; st.y = Math.random() * h; }
            const grad = ctx.createLinearGradient(st.x - st.len, st.y, st.x, st.y);
            grad.addColorStop(0, 'transparent');
            grad.addColorStop(1, st.color);
            ctx.strokeStyle = grad;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(st.x - st.len, st.y);
            ctx.lineTo(st.x, st.y);
            ctx.stroke();
          });
          break;
        }

        /* 17. STARDUST TWINKLE (Testimonial 1) */
        case 'stardust': {
          r.state.items.forEach(s => {
            s.phase += 0.03;
            const alpha = Math.sin(s.phase) * 0.5 + 0.5;
            ctx.fillStyle = `rgba(0, 240, 255, ${alpha * 0.6})`;
            ctx.beginPath();
            ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
            ctx.fill();
          });
          break;
        }

        /* 18. BOKEH LUMINESCENT ORBS (Testimonial 2) */
        case 'bokeh-orbs': {
          r.state.items.forEach(o => {
            o.x += o.vx;
            o.y += o.vy;
            if (o.x < 0 || o.x > w) o.vx *= -1;
            if (o.y < 0 || o.y > h) o.vy *= -1;

            const grad = ctx.createRadialGradient(o.x, o.y, 0, o.x, o.y, o.r);
            grad.addColorStop(0, `hsla(${o.hue}, 100%, 65%, 0.2)`);
            grad.addColorStop(1, `hsla(${o.hue}, 100%, 65%, 0)`);
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.arc(o.x, o.y, o.r, 0, Math.PI * 2);
            ctx.fill();
          });
          break;
        }

        /* 19. AURORA BOREALIS WAVES (Testimonial 3) */
        case 'aurora-waves': {
          for (let aIdx = 0; aIdx < 3; aIdx++) {
            ctx.beginPath();
            const baseY = h * 0.45 + aIdx * 18;
            for (let x = 0; x <= w; x += 15) {
              const y = baseY + Math.sin(x * 0.015 + tm + aIdx * 0.8) * 16;
              if (x === 0) ctx.moveTo(x, y);
              else ctx.lineTo(x, y);
            }
            ctx.strokeStyle = aIdx % 2 === 0 ? 'rgba(0, 240, 255, 0.35)' : 'rgba(157, 78, 221, 0.35)';
            ctx.lineWidth = 2.5;
            ctx.stroke();
          }
          break;
        }

        /* 20. RADAR BEACON PING (Contact Info Card) */
        case 'radar-beacon': {
          ctx.save();
          ctx.translate(w * 0.82, h * 0.35);
          for (let p = 0; p < 3; p++) {
            const rRad = ((tm * 20 + p * 25) % 80);
            const rAlpha = Math.max(0, 1 - rRad / 80);
            ctx.beginPath();
            ctx.arc(0, 0, rRad, 0, Math.PI * 2);
            ctx.strokeStyle = `rgba(0, 240, 255, ${rAlpha * 0.45})`;
            ctx.lineWidth = 1.5;
            ctx.stroke();
          }
          // Center Beacon
          ctx.fillStyle = '#00f0ff';
          ctx.beginPath();
          ctx.arc(0, 0, 3.5, 0, Math.PI * 2);
          ctx.shadowBlur = 8;
          ctx.shadowColor = '#00f0ff';
          ctx.fill();
          ctx.restore();
          break;
        }

        /* 21. INTERACTIVE FORM MESH (Contact Form Card) */
        case 'interactive-mesh': {
          ctx.strokeStyle = 'rgba(0, 240, 255, 0.15)';
          ctx.lineWidth = 1;
          const cols = 5;
          const rows = 4;
          for (let i = 0; i <= cols; i++) {
            const x = (w / cols) * i;
            ctx.beginPath();
            ctx.moveTo(x, 0);
            ctx.lineTo(x + Math.sin(tm + i) * 10, h);
            ctx.stroke();
          }
          for (let j = 0; j <= rows; j++) {
            const y = (h / rows) * j;
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(w, y + Math.cos(tm + j) * 8);
            ctx.stroke();
          }
          break;
        }

        /* 22. CONSTELLATION STRIP */
        case 'constellation-strip': {
          r.state.items.forEach(s => {
            s.x += 0.2;
            if (s.x > w) s.x = 0;
            ctx.fillStyle = 'rgba(0, 240, 255, 0.4)';
            ctx.beginPath();
            ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
            ctx.fill();
          });
          break;
        }
      }
    });

    requestAnimationFrame(renderAllCards);
  }

  requestAnimationFrame(renderAllCards);
}

