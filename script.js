/* ============================================
   LUMINA NOIR — Portfolio JavaScript
   Tech-Noir Interactions & Cinematic Motion
   ============================================ */

document.addEventListener('DOMContentLoaded', () => {

  // Mark loading
  document.body.classList.add('loading');

  // ============================================
  // 1. PAGE LOADER
  // ============================================
  const pageLoader = document.getElementById('pageLoader');

  function dismissLoader() {
    pageLoader.classList.add('done');
    document.body.classList.remove('loading');
    setTimeout(() => {
      pageLoader.classList.add('hidden');
    }, 1200);
  }

  setTimeout(dismissLoader, 2600);

  // ============================================
  // 2. CUSTOM CURSOR — ELECTRIC LENS
  // ============================================
  const cursor       = document.getElementById('cursor');
  const cursorInner  = document.getElementById('cursorDotInner');

  if (window.matchMedia('(hover: hover) and (min-width: 769px)').matches && cursor && cursorInner) {
    let mouseX = 0, mouseY = 0;
    let cx = 0, cy = 0;    // cursor ring
    let dx = 0, dy = 0;    // dot

    // Trail dots
    const TRAIL_COUNT = 6;
    const trailDots = [];
    const trailPos  = [];

    for (let i = 0; i < TRAIL_COUNT; i++) {
      const dot = document.createElement('div');
      const size = Math.max(1.5, 3.5 - i * 0.35);
      dot.style.cssText = `
        position: fixed;
        width: ${size}px;
        height: ${size}px;
        background: rgba(0, 240, 255, ${0.22 - i * 0.03});
        border-radius: 50%;
        pointer-events: none;
        z-index: 99996;
        transform: translate(-50%, -50%);
        will-change: left, top;
      `;
      document.body.appendChild(dot);
      trailDots.push(dot);
      trailPos.push({ x: 0, y: 0 });
    }

    document.addEventListener('mousemove', e => {
      mouseX = e.clientX;
      mouseY = e.clientY;
    });

    document.addEventListener('mousedown', () => cursor.classList.add('clicking'));
    document.addEventListener('mouseup',   () => cursor.classList.remove('clicking'));

    // Hover states
    document.querySelectorAll('a, button, [data-tilt], .project-card, .skill-card, .contact-card, .chip, .skill-chip').forEach(el => {
      el.addEventListener('mouseenter', () => cursor.classList.add('hovering'));
      el.addEventListener('mouseleave', () => cursor.classList.remove('hovering'));
    });

    function animateCursor() {
      cx += (mouseX - cx) * 0.1;
      cy += (mouseY - cy) * 0.1;
      dx += (mouseX - dx) * 0.2;
      dy += (mouseY - dy) * 0.2;

      cursor.style.left = cx + 'px';
      cursor.style.top  = cy + 'px';
      cursorInner.style.left = dx + 'px';
      cursorInner.style.top  = dy + 'px';

      // Trail cascade
      for (let i = trailDots.length - 1; i > 0; i--) {
        trailPos[i].x = trailPos[i - 1].x;
        trailPos[i].y = trailPos[i - 1].y;
      }
      trailPos[0].x = dx;
      trailPos[0].y = dy;

      trailDots.forEach((dot, i) => {
        dot.style.left = trailPos[i].x + 'px';
        dot.style.top  = trailPos[i].y + 'px';
      });

      requestAnimationFrame(animateCursor);
    }
    animateCursor();
  }

  // ============================================
  // 3. PARTICLE CONSTELLATION — HERO CANVAS
  // ============================================
  const canvas = document.getElementById('heroParticles');

  if (canvas) {
    const ctx = canvas.getContext('2d');
    let particles = [];
    let canvasMouseX = 0, canvasMouseY = 0;

    function resizeCanvas() {
      const hero = canvas.parentElement;
      canvas.width  = hero.offsetWidth;
      canvas.height = hero.offsetHeight;
    }

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    class Particle {
      constructor() { this.reset(); }

      reset() {
        this.x  = Math.random() * canvas.width;
        this.y  = Math.random() * canvas.height;
        this.vx = (Math.random() - 0.5) * 0.25;
        this.vy = (Math.random() - 0.5) * 0.25;
        this.r  = Math.random() * 1.2 + 0.4;
        this.op = Math.random() * 0.25 + 0.05;
        this.ph = Math.random() * Math.PI * 2;
        this.ps = Math.random() * 0.02 + 0.005;
        // Randomly electric-blue or acid-lime
        this.isLime = Math.random() < 0.2;
      }

      update() {
        this.x  += this.vx;
        this.y  += this.vy;
        this.ph += this.ps;

        // Repel from mouse
        const ddx  = this.x - canvasMouseX;
        const ddy  = this.y - canvasMouseY;
        const dist = Math.sqrt(ddx * ddx + ddy * ddy);

        if (dist < 100) {
          const f = (100 - dist) / 100;
          this.vx += (ddx / dist) * f * 0.015;
          this.vy += (ddy / dist) * f * 0.015;
        }

        // Damping
        this.vx *= 0.992;
        this.vy *= 0.992;

        // Wrap
        if (this.x < 0)             this.x = canvas.width;
        if (this.x > canvas.width)  this.x = 0;
        if (this.y < 0)             this.y = canvas.height;
        if (this.y > canvas.height) this.y = 0;
      }

      draw() {
        const pulse  = Math.sin(this.ph) * 0.2 + 0.8;
        const color  = this.isLime ? '204, 255, 0' : '0, 240, 255';
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.r * pulse, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${color}, ${this.op * pulse})`;
        ctx.fill();
      }
    }

    const count = Math.min(55, Math.floor((canvas.width * canvas.height) / 14000));
    for (let i = 0; i < count; i++) particles.push(new Particle());

    canvas.addEventListener('mousemove', e => {
      const rect = canvas.getBoundingClientRect();
      canvasMouseX = e.clientX - rect.left;
      canvasMouseY = e.clientY - rect.top;
    });

    function drawConnections() {
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const ddx  = particles[i].x - particles[j].x;
          const ddy  = particles[i].y - particles[j].y;
          const dist = Math.sqrt(ddx * ddx + ddy * ddy);

          if (dist < 130) {
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            const alpha = (1 - dist / 130) * 0.07;
            ctx.strokeStyle = `rgba(0, 240, 255, ${alpha})`;
            ctx.lineWidth   = 0.5;
            ctx.stroke();
          }
        }
      }
    }

    function animateParticles() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach(p => { p.update(); p.draw(); });
      drawConnections();
      requestAnimationFrame(animateParticles);
    }

    setTimeout(animateParticles, 2700);
  }

  // ============================================
  // 4. SCROLL PROGRESS BAR
  // ============================================
  const scrollProgress = document.getElementById('scrollProgress');

  function updateScrollProgress() {
    const scrollTop   = window.scrollY;
    const docHeight   = document.documentElement.scrollHeight - window.innerHeight;
    const percent     = (scrollTop / docHeight) * 100;

    if (scrollProgress) scrollProgress.style.width = percent + '%';

    const circle = document.querySelector('.btt-ring circle');
    if (circle) {
      const offset = 125.6 - (percent / 100) * 125.6;
      circle.style.strokeDashoffset = offset;
    }
  }

  window.addEventListener('scroll', updateScrollProgress, { passive: true });

  // ============================================
  // 5. NAVBAR — HIDE/SHOW & SCROLL EFFECT
  // ============================================
  const navbar     = document.getElementById('navbar');
  let lastScrollY  = window.scrollY;
  let navTicking   = false;
  let scrollDir    = 'down';

  function updateNavbar() {
    const scrollY = window.scrollY;

    // Add scrolled class for background
    if (scrollY > 50) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }

    // Determine scroll direction with hysteresis to prevent flicker
    const delta = scrollY - lastScrollY;
    if (Math.abs(delta) > 3) {
      scrollDir = delta > 0 ? 'down' : 'up';
    }

    // Hide on scroll down (only after 200px), show on scroll up or near top
    if (scrollY < 100) {
      navbar.classList.remove('nav-hidden');
    } else if (scrollDir === 'down' && scrollY > 200) {
      navbar.classList.add('nav-hidden');
    } else if (scrollDir === 'up') {
      navbar.classList.remove('nav-hidden');
    }

    lastScrollY = scrollY;
    navTicking  = false;
  }

  window.addEventListener('scroll', () => {
    if (!navTicking) {
      requestAnimationFrame(updateNavbar);
      navTicking = true;
    }
  }, { passive: true });

  // ============================================
  // 6. MOBILE NAV TOGGLE
  // ============================================
  const hamburger  = document.getElementById('hamburger');
  const mobileMenu = document.getElementById('mobileMenu');

  function openMobile() {
    hamburger.classList.add('active');
    mobileMenu.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeMobile() {
    hamburger.classList.remove('active');
    mobileMenu.classList.remove('open');
    document.body.style.overflow = '';
  }

  if (hamburger) {
    hamburger.addEventListener('click', () => {
      mobileMenu.classList.contains('open') ? closeMobile() : openMobile();
    });
  }

  if (mobileMenu) {
    mobileMenu.querySelectorAll('.mobile-nav-link').forEach(link => {
      link.addEventListener('click', closeMobile);
    });
  }

  // ============================================
  // 7. SMOOTH SCROLL
  // ============================================
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      e.preventDefault();
      const id = this.getAttribute('href');
      if (id === '#') { window.scrollTo({ top: 0, behavior: 'smooth' }); return; }

      const target = document.querySelector(id);
      if (target) {
        const offset = navbar ? navbar.offsetHeight : 72;
        const top    = target.getBoundingClientRect().top + window.scrollY - offset - 20;
        window.scrollTo({ top, behavior: 'smooth' });
        closeMobile();
      }
    });
  });

  // ============================================
  // 8. UNIVERSAL REVEAL OBSERVER
  // ============================================
  const revealEls = document.querySelectorAll('.reveal-clip, .reveal-blur, .reveal-slide, .reveal-up');

  const revealObs = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

  revealEls.forEach(el => revealObs.observe(el));

  // ============================================
  // 9. STAGGERED CARD ENTRANCES
  // ============================================
  const animCards = document.querySelectorAll('.project-card, .skill-card, .contact-card');

  const cardObs = new IntersectionObserver((entries) => {
    const visible = entries.filter(e => e.isIntersecting);
    visible.forEach((entry, index) => {
      setTimeout(() => {
        entry.target.style.opacity    = '1';
        entry.target.style.transform  = 'translateY(0) rotate(0)';
        entry.target.style.filter     = 'blur(0)';
      }, index * 110);
      cardObs.unobserve(entry.target);
    });
  }, { threshold: 0.05, rootMargin: '0px 0px -20px 0px' });

  animCards.forEach(card => {
    card.style.opacity   = '0';
    card.style.transform = 'translateY(50px) rotate(0.5deg)';
    card.style.filter    = 'blur(8px)';
    card.style.transition= 'opacity 0.8s cubic-bezier(0.16, 1, 0.3, 1), transform 0.8s cubic-bezier(0.16, 1, 0.3, 1), filter 0.8s ease';
    cardObs.observe(card);
  });

  // ============================================
  // 10. COUNT-UP ANIMATION
  // ============================================
  const statEls = document.querySelectorAll('.stat-value');

  function easeOutExpo(t) {
    return t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
  }

  const countObs = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el      = entry.target;
        const target  = parseInt(el.getAttribute('data-count') || '0');
        const dur     = 1800;
        const start   = performance.now();

        function tick(now) {
          const elapsed  = now - start;
          const progress = Math.min(elapsed / dur, 1);
          const val      = Math.round(easeOutExpo(progress) * target);
          el.textContent = val + '+';
          if (progress < 1) requestAnimationFrame(tick);
        }

        requestAnimationFrame(tick);
        countObs.unobserve(el);
      }
    });
  }, { threshold: 0.15 });

  statEls.forEach(s => countObs.observe(s));

  // ============================================
  // 11. TYPED BADGE TEXT
  // ============================================
  const badge = document.getElementById('badgeText');
  if (badge) {
    const text = 'Available for Freelance Work';
    badge.textContent = '';
    let i = 0;

    function typeChar() {
      if (i < text.length) {
        badge.textContent += text[i];
        i++;
        setTimeout(typeChar, 35 + Math.random() * 20);
      }
    }
    setTimeout(typeChar, 3400);
  }

  // ============================================
  // 12. 3D TILT — CARDS
  // ============================================
  const tiltCards = document.querySelectorAll('[data-tilt]');

  if (window.matchMedia('(hover: hover)').matches) {
    tiltCards.forEach(card => {
      const glowEl = card.querySelector('.project-card-glow');

      card.addEventListener('mousemove', e => {
        const rect    = card.getBoundingClientRect();
        const x       = e.clientX - rect.left;
        const y       = e.clientY - rect.top;
        const cx      = rect.width  / 2;
        const cy_     = rect.height / 2;
        const rotX    = ((y - cy_) / cy_) * -6;
        const rotY    = ((x - cx)  / cx)  *  6;

        card.style.transform = `perspective(900px) rotateX(${rotX}deg) rotateY(${rotY}deg) translateY(-6px)`;

        if (glowEl) {
          glowEl.style.left = x + 'px';
          glowEl.style.top  = y + 'px';
        }
      });

      card.addEventListener('mouseleave', () => {
        card.style.transform = '';
        card.style.transition = 'transform 0.6s cubic-bezier(0.34, 1.56, 0.64, 1)';
        setTimeout(() => { card.style.transition = ''; }, 600);
      });
    });
  }

  // ============================================
  // 13. TIMELINE LINE FILL ON SCROLL
  // ============================================
  const timelineFill = document.getElementById('timelineFill');
  const timelineEl   = document.querySelector('.timeline');

  if (timelineFill && timelineEl) {
    window.addEventListener('scroll', () => {
      const rect     = timelineEl.getBoundingClientRect();
      const viewH    = window.innerHeight;
      const visible  = Math.max(0, viewH - rect.top);
      const total    = rect.height;
      const pct      = Math.min((visible / total) * 100, 100);
      timelineFill.style.height = pct + '%';
    }, { passive: true });
  }

  // ============================================
  // 14. BACK TO TOP
  // ============================================
  const backToTop = document.getElementById('backToTop');

  window.addEventListener('scroll', () => {
    if (window.scrollY > 600) {
      backToTop.classList.add('visible');
    } else {
      backToTop.classList.remove('visible');
    }
  }, { passive: true });

  backToTop.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  // ============================================
  // 15. CONTACT CARD SPOTLIGHT HOVER
  // ============================================
  const contactCards = document.querySelectorAll('.contact-card');

  contactCards.forEach(card => {
    card.addEventListener('mousemove', e => {
      const rect    = card.getBoundingClientRect();
      const x       = e.clientX - rect.left;
      const y       = e.clientY - rect.top;
      const cx      = rect.width  / 2;
      const cy_     = rect.height / 2;
      const rotX    = ((y - cy_) / cy_) * -8;
      const rotY    = ((x - cx)  / cx)  *  8;
      card.style.transform = `perspective(800px) rotateX(${rotX}deg) rotateY(${rotY}deg) translateY(-6px)`;
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  });

  // ============================================
  // 16. SKILL CHIP HOVER WAVE
  // ============================================
  const skillCards = document.querySelectorAll('.skill-card');

  skillCards.forEach(card => {
    const chips = card.querySelectorAll('.skill-chip');

    card.addEventListener('mouseenter', () => {
      chips.forEach((chip, i) => {
        setTimeout(() => {
          chip.style.borderColor  = 'var(--acid-lime)';
          chip.style.color        = 'var(--acid-lime)';
          chip.style.background   = 'rgba(204, 255, 0, 0.05)';
          chip.style.transform    = 'translateY(-3px)';
        }, i * 45);
      });
    });

    card.addEventListener('mouseleave', () => {
      chips.forEach((chip, i) => {
        setTimeout(() => {
          chip.style.borderColor  = '';
          chip.style.color        = '';
          chip.style.background   = '';
          chip.style.transform    = '';
        }, i * 30);
      });
    });
  });

  // ============================================
  // 17. PARALLAX — HERO SCROLL (rAF-throttled for smoothness)
  // ============================================
  const heroContent      = document.getElementById('heroContent');
  const heroImageWrapper = document.getElementById('heroImageWrapper');
  let   parallaxTicking  = false;

  function updateParallax() {
    const scrolled = window.scrollY;
    const heroEl   = document.querySelector('.hero');
    if (!heroEl) { parallaxTicking = false; return; }
    const heroH = heroEl.offsetHeight;

    if (scrolled < heroH) {
      if (heroContent) {
        heroContent.style.transform = `translateY(${scrolled * 0.08}px)`;
        // Keep opacity high so stats remain clearly visible
        heroContent.style.opacity   = 1 - (scrolled / heroH) * 0.3;
      }
      if (heroImageWrapper) {
        heroImageWrapper.style.transform = `translateY(${scrolled * 0.04}px)`;
      }
    } else {
      if (heroContent)      { heroContent.style.transform = ''; heroContent.style.opacity = ''; }
      if (heroImageWrapper) { heroImageWrapper.style.transform = ''; }
    }
    parallaxTicking = false;
  }

  window.addEventListener('scroll', () => {
    if (!parallaxTicking) {
      requestAnimationFrame(updateParallax);
      parallaxTicking = true;
    }
  }, { passive: true });

  // ============================================
  // 18. CERT ITEM STAGGER
  // ============================================
  const certItems = document.querySelectorAll('.cert-item');
  const certObs = new IntersectionObserver((entries) => {
    const vis = entries.filter(e => e.isIntersecting);
    vis.forEach((entry, i) => {
      const el = entry.target;
      el.style.opacity   = '0';
      el.style.transform = 'translateX(-20px)';
      el.style.transition= 'opacity 0.5s ease, transform 0.5s cubic-bezier(0.16, 1, 0.3, 1)';
      setTimeout(() => {
        el.style.opacity   = '1';
        el.style.transform = 'translateX(0)';
      }, i * 90);
      certObs.unobserve(el);
    });
  }, { threshold: 0.3 });

  certItems.forEach(item => certObs.observe(item));

  // ============================================
  // 19. CHIP STAGGER IN TIMELINE
  // ============================================
  const tagRows = document.querySelectorAll('.tag-row');
  const tagObs  = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.querySelectorAll('.chip').forEach((chip, i) => {
          chip.style.opacity   = '0';
          chip.style.transform = 'translateY(10px) scale(0.9)';
          chip.style.transition= 'opacity 0.5s ease, transform 0.5s cubic-bezier(0.34, 1.56, 0.64, 1)';
          setTimeout(() => {
            chip.style.opacity   = '1';
            chip.style.transform = 'translateY(0) scale(1)';
          }, 80 + i * 60);
        });
        tagObs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });

  tagRows.forEach(row => tagObs.observe(row));

  // ============================================
  // 20. HERO IMAGE 3D TILT
  // ============================================
  const imageFrame = document.querySelector('.hero-image-frame');

  if (imageFrame && window.matchMedia('(hover: hover)').matches) {
    imageFrame.addEventListener('mousemove', e => {
      const rect = imageFrame.getBoundingClientRect();
      const x    = (e.clientX - rect.left) / rect.width;
      const y    = (e.clientY - rect.top)  / rect.height;
      const rX   = (0.5 - y) * 14;
      const rY   = (x - 0.5) * 14;
      imageFrame.style.transform = `perspective(700px) rotateX(${rX}deg) rotateY(${rY}deg) scale(1.02)`;
    });

    imageFrame.addEventListener('mouseleave', () => {
      imageFrame.style.transform  = '';
      imageFrame.style.transition = 'transform 0.6s cubic-bezier(0.34, 1.56, 0.64, 1)';
      setTimeout(() => { imageFrame.style.transition = ''; }, 600);
    });
  }

  // ============================================
  // 21. SECTION ACCENT — Active Nav Highlight
  // ============================================
  const sectionIds = ['about', 'experience', 'projects', 'skills', 'contact'];
  const navLinks   = document.querySelectorAll('.navbar-links a');

  const sectionObs = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.id;
        navLinks.forEach(a => {
          a.style.color = a.getAttribute('href') === `#${id}` ? 'var(--on-surface)' : '';
        });
      }
    });
  }, { threshold: 0.4 });

  sectionIds.forEach(id => {
    const el = document.getElementById(id);
    if (el) sectionObs.observe(el);
  });

  // ============================================
  // 22. REDUCED MOTION SUPPORT
  // ============================================
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    document.querySelectorAll('*').forEach(el => {
      el.style.animationDuration    = '0.01ms';
      el.style.animationIterationCount = '1';
      el.style.transitionDuration   = '0.01ms';
    });
  }

  // ============================================
  // 23. EASTER EGG — KONAMI CODE
  // ============================================
  const KONAMI = ['ArrowUp','ArrowUp','ArrowDown','ArrowDown','ArrowLeft','ArrowRight','ArrowLeft','ArrowRight','b','a'];
  let ki = 0;

  document.addEventListener('keydown', e => {
    if (e.key === KONAMI[ki]) {
      ki++;
      if (ki === KONAMI.length) {
        // Confetti burst with electric-blue & acid-lime
        for (let i = 0; i < 60; i++) {
          const c = document.createElement('div');
          const colors = ['#00F0FF', '#CCFF00', '#c7c3e2', '#ffffff'];
          c.style.cssText = `
            position: fixed;
            width: ${Math.random() * 8 + 3}px;
            height: ${Math.random() * 8 + 3}px;
            background: ${colors[Math.floor(Math.random() * colors.length)]};
            left: ${Math.random() * 100}vw;
            top: -10px;
            z-index: 100000;
            border-radius: ${Math.random() > 0.5 ? '50%' : '1px'};
            pointer-events: none;
            animation: confettiFall ${Math.random() * 2 + 1.5}s ease-in forwards;
          `;
          document.body.appendChild(c);
          setTimeout(() => c.remove(), 3600);
        }
        const style = document.createElement('style');
        style.textContent = `
          @keyframes confettiFall {
            0%   { transform: translateY(0) rotate(0deg); opacity: 1; }
            100% { transform: translateY(100vh) rotate(720deg); opacity: 0; }
          }
        `;
        document.head.appendChild(style);
        ki = 0;
      }
    } else {
      ki = 0;
    }
  });

});
