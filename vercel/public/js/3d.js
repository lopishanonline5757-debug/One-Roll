// ─── 3D Mouse Parallax Engine ─────────────────────────
(function() {
  'use strict';

  let ticking = false;

  function initTilt() {
    document.querySelectorAll('.tilt-card').forEach(el => {
      el.addEventListener('mousemove', onTiltMove);
      el.addEventListener('mouseleave', onTiltLeave);
      // Remove existing event listeners by cloning (for SPA re-renders)
    });
  }

  function refreshTiltElements() {
    // Re-query and attach to any new .tilt-card elements after page navigation
    document.querySelectorAll('.tilt-card').forEach(el => {
      if (!el.dataset.tiltAttached) {
        el.dataset.tiltAttached = 'true';
        el.addEventListener('mousemove', onTiltMove);
        el.addEventListener('mouseleave', onTiltLeave);
      }
    });
  }

  function onTiltMove(e) {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      const el = e.currentTarget;
      const rect = el.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const centerX = rect.width / 2;
      const centerY = rect.height / 2;
      const rotateX = ((y - centerY) / centerY) * -6;
      const rotateY = ((x - centerX) / centerX) * 6;

      el.style.setProperty('--tilt-x', `${(x / rect.width) * 100}%`);
      el.style.setProperty('--tilt-y', `${(y / rect.height) * 100}%`);
      el.style.transform = `perspective(800px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.01,1.01,1.01)`;

      // Subtle shadow shift
      const shadowX = ((x - centerX) / centerX) * 8;
      const shadowY = ((y - centerY) / centerY) * 8;
      el.style.boxShadow = `${shadowX}px ${shadowY}px 24px rgba(0,0,0,0.3), 0 0 0 1px rgba(255,255,255,0.04)`;

      ticking = false;
    });
  }

  function onTiltLeave(e) {
    const el = e.currentTarget;
    el.style.transform = '';
    el.style.boxShadow = '';
  }

  // ─── Mouse Position Parallax ────────────────────────
  function initParallax() {
    document.addEventListener('mousemove', (e) => {
      const x = (e.clientX / window.innerWidth) * 100;
      const y = (e.clientY / window.innerHeight) * 100;
      document.documentElement.style.setProperty('--mouse-x', `${x}%`);
      document.documentElement.style.setProperty('--mouse-y', `${y}%`);

      document.querySelectorAll('.parallax-bg').forEach(el => {
        el.style.setProperty('--mouse-x', `${x}%`);
        el.style.setProperty('--mouse-y', `${y}%`);
      });
    });
  }

  // ─── Staggered Entrance Observer ────────────────────
  function initStagger() {
    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('animate-in');
            observer.unobserve(entry.target);
          }
        });
      }, { threshold: 0.1 });

      document.querySelectorAll('.stagger-on-scroll').forEach(el => observer.observe(el));
    }
  }

  // ─── SPA Navigation Hook ────────────────────────────
  const origPushState = history.pushState;
  history.pushState = function() {
    origPushState.apply(this, arguments);
    setTimeout(refreshTiltElements, 100);
    setTimeout(initStagger, 100);
  };

  window.addEventListener('popstate', () => {
    setTimeout(refreshTiltElements, 100);
    setTimeout(initStagger, 100);
  });

  // ─── Init ───────────────────────────────────────────
  document.addEventListener('DOMContentLoaded', () => {
    initParallax();
    initTilt();
    initStagger();
  });

  // Expose for manual refresh after render
  window._3dRefresh = function() {
    refreshTiltElements();
    initStagger();
  };
})();
