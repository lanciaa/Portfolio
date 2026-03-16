/* ============================================================
   MAIN.JS – Portfolio Interactions, Particles & Animations
   ============================================================ */

'use strict';

// ── PARTICLES CANVAS ──────────────────────────────────────────
(function initParticles() {
  const canvas = document.getElementById('particles-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let particles = [];
  const COUNT = 60;

  function resize() {
    canvas.width  = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  function rand(min, max) { return Math.random() * (max - min) + min; }

  function createParticle() {
    return {
      x:   rand(0, canvas.width),
      y:   rand(0, canvas.height),
      r:   rand(0.8, 2.5),
      vx:  rand(-0.3, 0.3),
      vy:  rand(-0.4, -0.1),
      alpha: rand(0.2, 0.7),
      fade: rand(0.003, 0.008),
    };
  }

  for (let i = 0; i < COUNT; i++) particles.push(createParticle());

  let mouse = { x: -9999, y: -9999 };
  document.addEventListener('mousemove', e => { mouse.x = e.clientX; mouse.y = e.clientY; });

  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw connection lines
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const a = particles[i], b = particles[j];
        const dx = a.x - b.x, dy = a.y - b.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 130) {
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.strokeStyle = `rgba(79,139,255,${0.12 * (1 - dist / 130)})`;
          ctx.lineWidth = 0.7;
          ctx.stroke();
        }
      }
    }

    // Draw & update particles
    particles.forEach((p, i) => {
      // Mouse repel
      const mx = p.x - mouse.x, my = p.y - mouse.y;
      const md = Math.sqrt(mx * mx + my * my);
      if (md < 80) {
        p.vx += (mx / md) * 0.35;
        p.vy += (my / md) * 0.35;
      }

      p.x += p.vx;
      p.y += p.vy;
      p.vx *= 0.99;
      p.vy *= 0.99;
      p.alpha -= p.fade;

      if (p.alpha <= 0 || p.x < 0 || p.x > canvas.width || p.y < 0) {
        particles[i] = createParticle();
        particles[i].y = canvas.height + 10;
        particles[i].alpha = 0;
        return;
      }

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(100,180,255,${p.alpha})`;
      ctx.fill();
    });

    requestAnimationFrame(draw);
  }
  draw();
})();


// ── NAV ───────────────────────────────────────────────────────
(function initNav() {
  const navbar    = document.getElementById('navbar');
  const hamburger = document.getElementById('hamburger');
  const navLinks  = document.getElementById('nav-links');

  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 40);
  }, { passive: true });

  hamburger?.addEventListener('click', () => {
    const open = hamburger.getAttribute('aria-expanded') === 'true';
    hamburger.setAttribute('aria-expanded', String(!open));
    hamburger.classList.toggle('active', !open);
    navLinks.classList.toggle('open', !open);
  });

  // Close menu on link click
  navLinks?.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => {
      hamburger.classList.remove('active');
      hamburger.setAttribute('aria-expanded', 'false');
      navLinks.classList.remove('open');
    });
  });

  // Active link highlighting
  const sections = document.querySelectorAll('section[id]');
  const links    = navLinks?.querySelectorAll('a[href^="#"]');
  window.addEventListener('scroll', () => {
    let current = '';
    sections.forEach(s => {
      if (window.scrollY >= s.offsetTop - 120) current = s.id;
    });
    links?.forEach(a => {
      a.classList.toggle('active', a.getAttribute('href') === '#' + current);
    });
  }, { passive: true });
})();


// ── TYPEWRITER ────────────────────────────────────────────────
(function initTypewriter() {
  const el = document.getElementById('typewriter');
  if (!el) return;
  const words = [
    'Web Applications.',
    'ML Solutions.',
    'Creative Experiences.',
    'Government Systems.',
    'Intelligent UIs.',
  ];
  let wi = 0, ci = 0, deleting = false;
  const SPEED_TYPE = 80, SPEED_DEL = 45, PAUSE = 1800, PRE_DEL = 300;

  function tick() {
    const word = words[wi];
    if (!deleting) {
      el.textContent = word.slice(0, ++ci);
      if (ci === word.length) { deleting = true; setTimeout(tick, PAUSE); return; }
      setTimeout(tick, SPEED_TYPE);
    } else {
      el.textContent = word.slice(0, --ci);
      if (ci === 0) {
        deleting = false;
        wi = (wi + 1) % words.length;
        setTimeout(tick, PRE_DEL);
        return;
      }
      setTimeout(tick, SPEED_DEL);
    }
  }
  setTimeout(tick, 1000);
})();


// ── SCROLL ANIMATIONS (AOS-like) ──────────────────────────────
(function initAOS() {
  const els = document.querySelectorAll('[data-aos]');
  const delays = { '100': 100, '150': 150, '200': 200, '300': 300 };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const delay = parseInt(entry.target.dataset.aosDelay || '0');
        setTimeout(() => {
          entry.target.classList.add('aos-animate');
        }, delay);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  els.forEach(el => {
    const delay = el.dataset.aosDelay;
    if (delay) el.style.transitionDelay = delay + 'ms';
    observer.observe(el);
  });
})();


// ── SKILL BAR ANIMATION ───────────────────────────────────────
(function initSkillBars() {
  const bars = document.querySelectorAll('.skill-bar');
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const bar = entry.target;
        const width = bar.dataset.width;
        bar.style.width = width + '%';
        observer.unobserve(bar);
      }
    });
  }, { threshold: 0.5 });
  bars.forEach(b => observer.observe(b));
})();


// ── COUNT-UP ANIMATION ────────────────────────────────────────
(function initCountUp() {
  const nums = document.querySelectorAll('.stat-number[data-target]');
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const target = parseInt(el.dataset.target);
      let current = 0;
      const step = Math.max(1, Math.ceil(target / 40));
      const interval = setInterval(() => {
        current = Math.min(current + step, target);
        el.textContent = current;
        if (current >= target) clearInterval(interval);
      }, 35);
      observer.unobserve(el);
    });
  }, { threshold: 0.6 });
  nums.forEach(n => observer.observe(n));
})();


// ── CONTACT FORM ─────────────────────────────────────────────
function handleFormSubmit(e) {
  e.preventDefault();
  const btn  = document.getElementById('form-submit-btn');
  const name  = document.getElementById('form-name').value.trim();
  const email = document.getElementById('form-email').value.trim();
  const msg   = document.getElementById('form-message').value.trim();

  btn.textContent = 'Sending…';
  btn.disabled = true;

  // Build mailto link
  const subject = encodeURIComponent(`Portfolio Contact from ${name}`);
  const body    = encodeURIComponent(`Name: ${name}\nEmail: ${email}\n\n${msg}`);
  window.location.href = `mailto:?subject=${subject}&body=${body}`;

  setTimeout(() => {
    btn.innerHTML = '✅ Message Sent!';
    setTimeout(() => {
      btn.innerHTML = 'Send Message <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="22" y1="2" x2="11" y2="13"></line><polygon points="22 2 15 22 11 13 2 9 22 2"></polygon></svg>';
      btn.disabled = false;
      e.target.reset();
    }, 3000);
  }, 600);
}


// ── SMOOTH SCROLL POLISH ──────────────────────────────────────
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', function(e) {
    const target = document.querySelector(this.getAttribute('href'));
    if (!target) return;
    e.preventDefault();
    const offsetTop = target.getBoundingClientRect().top + window.pageYOffset - 80;
    window.scrollTo({ top: offsetTop, behavior: 'smooth' });
  });
});


// ── LAZY IMAGE FALLBACK STYLING ───────────────────────────────
document.querySelectorAll('.project-img').forEach(img => {
  img.addEventListener('error', function() {
    // The onerror class is handled inline; just ensure graceful display
    this.style.display = 'none';
  });
});
