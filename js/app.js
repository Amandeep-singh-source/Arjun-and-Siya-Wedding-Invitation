/**
 * Arjun & Siya Wedding Invitation — Interactive Experience Controller
 * Handles:
 *  1. Interactive swipe/drag & tap on the center luxury zipper (tooth-by-tooth V-unzip)
 *  2. 3D Book-style door opening & seamless zero-flash card reveal
 *  3. GSAP ScrollTrigger reveals for the 7 ceremony coupons, venue, & closing
 *  4. Live countdown timer to 5 January 2027
 *  5. Music toggle & Replay invitation flow
 */
(function () {
  'use strict';

  const TARGET_WEDDING_ISO = '2027-01-05T00:00:00+05:30';
  const SVG_NS = 'http://www.w3.org/2000/svg';
  const ZIP_START_Y = 165;
  const ZIP_END_Y = 775;

  const dom = {
    body: document.body,
    envelopeStage: document.getElementById('envelope-stage'),
    envelopeBackdrop: document.getElementById('envelope-backdrop'),
    envelopeBook: document.getElementById('envelope-book'),
    bookInsideCard: document.getElementById('book-inside-card'),
    doorLeft: document.getElementById('door-left'),
    doorRight: document.getElementById('door-right'),
    centerSeam: document.getElementById('center-seam'),
    zipperAssembly: document.getElementById('zipper-assembly'),
    zipTeethLayer: document.getElementById('zip-teeth-layer'),
    zipperPull: document.getElementById('zipper-pull'),
    zipRevealSlit: document.getElementById('zip-reveal-slit'),
    zipTapeLeft: document.getElementById('zip-tape-left'),
    zipTapeRight: document.getElementById('zip-tape-right'),
    zipStitchLeft: document.getElementById('zip-stitch-left'),
    zipStitchRight: document.getElementById('zip-stitch-right'),
    envelopePrompt: document.getElementById('envelope-prompt'),
    openArrowBtn: document.getElementById('open-arrow-btn'),
    invitationExp: document.getElementById('invitation-experience'),
    mainCard: document.getElementById('luxury-main-card'),
    countdownWrap: document.querySelector('.countdown-wrapper'),
    scrollCue: document.getElementById('scroll-cue'),
    replayBtn: document.getElementById('replay-btn'),
    musicBtn: document.getElementById('music-btn'),
    cdDays: document.getElementById('cd-days'),
    cdHours: document.getElementById('cd-hours'),
    cdMinutes: document.getElementById('cd-minutes'),
    cdSeconds: document.getElementById('cd-seconds')
  };

  let isOpened = false;
  let isAnimating = false;
  let scrollTriggersReady = false;
  const zipState = { p: 0 };
  const teethNodes = [];

  const hasGSAP = typeof window.gsap !== 'undefined';

  /* ========================================================================
     1. PROCEDURAL ZIPPER TEETH & LIVE TOOTH-BY-TOOTH V-UNZIP PHYSICS
     ======================================================================== */
  function initZipperTeeth() {
    if (!dom.zipTeethLayer) return;
    dom.zipTeethLayer.innerHTML = '';
    teethNodes.length = 0;

    const startY = 14;
    const endY = 786;
    const step = 10;

    for (let y = startY, idx = 0; y <= endY; y += step, idx++) {
      const leftTooth = document.createElementNS(SVG_NS, 'rect');
      leftTooth.setAttribute('x', '64.5');
      leftTooth.setAttribute('y', String(y));
      leftTooth.setAttribute('width', '6.2');
      leftTooth.setAttribute('height', '4.2');
      leftTooth.setAttribute('rx', '1.6');
      leftTooth.setAttribute('fill', 'url(#zipToothGrad)');

      const rightTooth = document.createElementNS(SVG_NS, 'rect');
      rightTooth.setAttribute('x', '69.3');
      rightTooth.setAttribute('y', String(y + 5));
      rightTooth.setAttribute('width', '6.2');
      rightTooth.setAttribute('height', '4.2');
      rightTooth.setAttribute('rx', '1.6');
      rightTooth.setAttribute('fill', 'url(#zipToothGrad)');

      dom.zipTeethLayer.appendChild(leftTooth);
      dom.zipTeethLayer.appendChild(rightTooth);
      teethNodes.push({ y, leftTooth, rightTooth });
    }

    updateZipper(0);
  }

  function updateZipper(progress) {
    const p = Math.max(0, Math.min(1, progress));
    zipState.p = p;

    if (dom.zipperAssembly) {
      dom.zipperAssembly.setAttribute('aria-valuenow', String(Math.round(p * 100)));
    }

    const sliderY = ZIP_START_Y + p * (ZIP_END_Y - ZIP_START_Y);
    const isClosed = p <= 0.002;
    const topSpread = isClosed ? 0 : Math.min(24, sliderY * 0.14);

    if (dom.zipperPull) {
      dom.zipperPull.setAttribute('transform', `translate(0, ${sliderY})`);
    }

    // Separate teeth smoothly into a V-shape above sliderY while staying interlocked below
    for (let i = 0; i < teethNodes.length; i++) {
      const t = teethNodes[i];
      const delta = sliderY - t.y;
      const spread = !isClosed && delta > 0 ? Math.min(24, delta * 0.14) : 0;
      t.leftTooth.setAttribute('x', (64.5 - spread).toFixed(2));
      t.rightTooth.setAttribute('x', (69.3 + spread).toFixed(2));
    }

    // Update woven zipper tapes & glowing reveal slit to match V-split
    if (isClosed) {
      if (dom.zipRevealSlit) dom.zipRevealSlit.setAttribute('d', 'M 70 0 L 70 0 L 70 0 Z');
      if (dom.zipTapeLeft) dom.zipTapeLeft.setAttribute('d', 'M 54 0 L 70 0 L 70 800 L 54 800 Z');
      if (dom.zipTapeRight) dom.zipTapeRight.setAttribute('d', 'M 70 0 L 86 0 L 86 800 L 70 800 Z');
      if (dom.zipStitchLeft) dom.zipStitchLeft.setAttribute('d', 'M 57 0 L 57 800');
      if (dom.zipStitchRight) dom.zipStitchRight.setAttribute('d', 'M 83 0 L 83 800');
    } else {
      const lxTop = (70 - topSpread).toFixed(1);
      const rxTop = (70 + topSpread).toFixed(1);
      const sy = sliderY.toFixed(1);

      if (dom.zipRevealSlit) {
        dom.zipRevealSlit.setAttribute('d', `M ${lxTop} 0 L ${rxTop} 0 L 70 ${sy} Z`);
      }
      if (dom.zipTapeLeft) {
        dom.zipTapeLeft.setAttribute(
          'd',
          `M ${(54 - topSpread).toFixed(1)} 0 L ${lxTop} 0 L 70 ${sy} L 70 800 L 54 800 L 54 ${sy} Z`
        );
      }
      if (dom.zipTapeRight) {
        dom.zipTapeRight.setAttribute(
          'd',
          `M ${rxTop} 0 L ${(86 + topSpread).toFixed(1)} 0 L 86 ${sy} L 86 800 L 70 800 L 70 ${sy} Z`
        );
      }
      if (dom.zipStitchLeft) {
        dom.zipStitchLeft.setAttribute('d', `M ${(57 - topSpread).toFixed(1)} 0 L 57 ${sy} L 57 800`);
      }
      if (dom.zipStitchRight) {
        dom.zipStitchRight.setAttribute('d', `M ${(83 + topSpread).toFixed(1)} 0 L 83 ${sy} L 83 800`);
      }
    }

    // Subtle initial door crack as zipper opens downward
    if (hasGSAP) {
      const crackDeg = p * 9;
      gsap.set(dom.doorLeft, { rotateY: -crackDeg });
      gsap.set(dom.doorRight, { rotateY: crackDeg });
      gsap.set(dom.envelopePrompt, {
        opacity: Math.max(0, 1 - p * 2.2),
        y: p * 16
      });
    }
  }

  function resetZipperSpring() {
    if (!hasGSAP) {
      updateZipper(0);
      return;
    }

    const proxy = { p: zipState.p };
    gsap.to(proxy, {
      p: 0,
      duration: 0.45,
      ease: 'power2.out',
      onUpdate: () => updateZipper(proxy.p)
    });
    gsap.to(dom.envelopePrompt, { opacity: 1, y: 0, duration: 0.35, ease: 'power2.out' });
  }

  /* ========================================================================
     2. FULL ZIPPER UNZIP -> 3D BOOK OPEN -> ZERO-FLASH CARD REVEAL
     ======================================================================== */
  function openInvitation() {
    if (isOpened || isAnimating) return;
    isAnimating = true;

    if (!hasGSAP) {
      updateZipper(1);
      dom.zipperAssembly.style.transition = 'opacity 0.35s ease';
      dom.zipperAssembly.style.opacity = '0';
      dom.doorLeft.style.transition = 'transform 1.2s ease';
      dom.doorRight.style.transition = 'transform 1.2s ease';
      dom.doorLeft.style.transform = 'rotateY(-122deg)';
      dom.doorRight.style.transform = 'rotateY(122deg)';
      setTimeout(() => {
        dom.invitationExp.classList.add('is-visible');
        dom.invitationExp.setAttribute('aria-hidden', 'false');
        dom.envelopeStage.style.display = 'none';
        dom.body.classList.remove('is-locked');
        dom.replayBtn.classList.remove('is-hidden');
        isOpened = true;
        isAnimating = false;
      }, 1250);
      return;
    }

    const proxy = { p: zipState.p };
    const tl = gsap.timeline({
      onComplete: () => {
        isOpened = true;
        isAnimating = false;
        dom.envelopeStage.classList.add('is-opened');
        dom.envelopeStage.style.display = 'none';
        dom.body.classList.remove('is-locked');
        dom.replayBtn.classList.remove('is-hidden');
        if (window.WeddingParticles) {
          window.WeddingParticles.setMode('invitation');
        }
        initScrollAnimations();
      }
    });

    // Step A: Zipper zips smoothly downward tooth-by-tooth down the center seam
    tl.to(dom.envelopePrompt, {
      opacity: 0,
      y: 16,
      duration: 0.25,
      ease: 'power2.in'
    }, 0)
      .to(proxy, {
        p: 1,
        duration: 0.85,
        ease: 'power2.inOut',
        onUpdate: () => updateZipper(proxy.p)
      }, 0)
      .to(dom.zipperAssembly, {
        opacity: 0,
        duration: 0.28,
        ease: 'power1.out'
      }, 0.78)
      .to(dom.centerSeam, {
        opacity: 0,
        duration: 0.2
      }, 0.72)

      // Step B: Doors swing open in 3D revealing the arched card inside
      .to(dom.doorLeft, {
        rotateY: -122,
        duration: 1.38,
        ease: 'power2.inOut'
      }, 0.84)
      .to(dom.doorRight, {
        rotateY: 122,
        duration: 1.38,
        ease: 'power2.inOut'
      }, 0.84)

      // Step C: Celebratory petals burst & zero-flash pixel-aligned handoff
      .add(() => {
        if (window.WeddingParticles) {
          window.WeddingParticles.burstCelebration();
        }
      }, 1.12)
      .add(() => {
        gsap.set([dom.countdownWrap, dom.scrollCue], { opacity: 0, y: 12 });
        dom.invitationExp.classList.add('is-visible');
        dom.invitationExp.setAttribute('aria-hidden', 'false');
        gsap.set(dom.mainCard, { scale: 1, y: 0, opacity: 1 });
        if (dom.bookInsideCard) gsap.set(dom.bookInsideCard, { opacity: 0 });
      }, 2.22)
      .to([dom.envelopeBackdrop, dom.doorLeft, dom.doorRight], {
        opacity: 0,
        duration: 0.32,
        ease: 'power1.out'
      }, 2.22)
      .to([dom.countdownWrap, dom.scrollCue], {
        opacity: 1,
        y: 0,
        duration: 0.5,
        stagger: 0.1,
        ease: 'power2.out'
      }, 2.3);
  }

  /* ========================================================================
     3. REPLAY INVITATION ANIMATION (DOORS CLOSE & ZIPPER ZIPS BACK UP)
     ======================================================================== */
  function replayInvitation() {
    if (isAnimating) return;
    isAnimating = true;
    isOpened = false;

    window.scrollTo({ top: 0, behavior: 'smooth' });

    const startReset = () => {
      dom.replayBtn.classList.add('is-hidden');
      dom.body.classList.add('is-locked');
      dom.invitationExp.classList.remove('is-visible');
      dom.invitationExp.setAttribute('aria-hidden', 'true');
      dom.envelopeStage.classList.remove('is-opened');
      dom.envelopeStage.style.display = 'flex';

      if (window.WeddingParticles) {
        window.WeddingParticles.setMode('envelope');
      }

      if (!hasGSAP) {
        dom.envelopeStage.style.opacity = '1';
        dom.doorLeft.style.transform = 'rotateY(0deg)';
        dom.doorRight.style.transform = 'rotateY(0deg)';
        dom.zipperAssembly.style.opacity = '1';
        updateZipper(0);
        isAnimating = false;
        return;
      }

      gsap.set(dom.envelopeStage, { opacity: 1 });
      gsap.set(dom.envelopeBackdrop, { opacity: 1 });
      gsap.set([dom.doorLeft, dom.doorRight], { opacity: 1 });
      if (dom.bookInsideCard) gsap.set(dom.bookInsideCard, { opacity: 1 });

      const proxy = { p: 1 };
      updateZipper(1);

      const tl = gsap.timeline({
        onComplete: () => {
          isAnimating = false;
        }
      });

      tl.to([dom.doorLeft, dom.doorRight], {
        rotateY: 0,
        duration: 0.9,
        ease: 'power2.inOut'
      }, 0)
        .to(dom.centerSeam, {
          opacity: 1,
          duration: 0.25
        }, 0.65)
        .to(dom.zipperAssembly, {
          opacity: 1,
          duration: 0.28
        }, 0.68)
        .to(proxy, {
          p: 0,
          duration: 0.72,
          ease: 'power2.inOut',
          onUpdate: () => updateZipper(proxy.p)
        }, 0.75)
        .to(dom.envelopePrompt, {
          opacity: 1,
          y: 0,
          duration: 0.4,
          ease: 'power2.out'
        }, 1.25);
    };

    if (window.scrollY > 40) {
      setTimeout(startReset, 420);
    } else {
      startReset();
    }
  }

  /* ========================================================================
     4. POINTER / TOUCH SWIPE & TAP HANDLERS
     ======================================================================== */
  function initEnvelopeInteractions() {
    let dragging = false;
    let startY = 0;
    let startProgress = 0;
    let startTime = 0;
    let lastDy = 0;
    const DRAG_DISTANCE = 220;

    const onPointerDown = (e) => {
      if (isOpened || isAnimating) return;
      if (e.target.closest('#open-arrow-btn') || e.target.closest('.floating-controls')) return;

      dragging = true;
      startY = e.clientY;
      startProgress = zipState.p;
      startTime = Date.now();
      lastDy = 0;

      if (dom.envelopeStage.setPointerCapture && e.pointerId !== undefined) {
        try {
          dom.envelopeStage.setPointerCapture(e.pointerId);
        } catch (_) {
          // Ignore pointer capture restrictions
        }
      }
    };

    const onPointerMove = (e) => {
      if (!dragging || isOpened || isAnimating) return;
      lastDy = Math.max(0, e.clientY - startY);
      const nextP = Math.min(1, startProgress + lastDy / DRAG_DISTANCE);
      updateZipper(nextP);
    };

    const onPointerUp = () => {
      if (!dragging || isOpened || isAnimating) return;
      dragging = false;

      const elapsed = Date.now() - startTime;
      const isQuickSwipe = lastDy > 42 && elapsed < 320;
      const isShortTapOnZip = lastDy < 8 && elapsed < 260;

      if (zipState.p >= 0.32 || isQuickSwipe || isShortTapOnZip) {
        openInvitation();
      } else {
        resetZipperSpring();
      }
    };

    dom.envelopeStage.addEventListener('pointerdown', onPointerDown);
    dom.envelopeStage.addEventListener('pointermove', onPointerMove);
    dom.envelopeStage.addEventListener('pointerup', onPointerUp);
    dom.envelopeStage.addEventListener('pointercancel', onPointerUp);

    dom.openArrowBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      openInvitation();
    });

    dom.zipperAssembly.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowDown') {
        e.preventDefault();
        openInvitation();
      }
    });

    dom.replayBtn.addEventListener('click', replayInvitation);
  }

  /* ========================================================================
     5. SCROLL ANIMATIONS (CLEAN ALIGNED 7 COUPONS, VENUE, CLOSING)
     ======================================================================== */
  function initScrollAnimations() {
    if (scrollTriggersReady || !hasGSAP) return;
    scrollTriggersReady = true;

    const animateCardIn = (card) => {
      if (card.dataset.animated === '1') return;
      card.dataset.animated = '1';

      const iconEl = card.querySelector('.coupon-icon');
      const textPieces = card.querySelectorAll(
        '.ceremony-ribbon-tag, .coupon-title, .coupon-meta, .coupon-time, .royal-couple-names, .coupon-quote, .coupon-venue-foot, .hospitality-copy, .hospitality-pills span'
      );

      const tl = gsap.timeline({
        onComplete: () => card.classList.add('is-revealed')
      });

      tl.fromTo(
        card,
        { opacity: 0.15, y: 26, scale: 0.98 },
        { opacity: 1, y: 0, scale: 1, duration: 0.68, ease: 'power3.out' }
      );

      if (iconEl) {
        tl.fromTo(
          iconEl,
          { opacity: 0.2, scale: 0.65, y: 8 },
          { opacity: 1, scale: 1, y: 0, duration: 0.44, ease: 'back.out(1.7)' },
          '-=0.45'
        );
      }

      if (textPieces.length) {
        tl.fromTo(
          textPieces,
          { opacity: 0.15, y: 8 },
          { opacity: 1, y: 0, duration: 0.38, stagger: 0.04, ease: 'power2.out' },
          '-=0.35'
        );
      }
    };

    const coupons = Array.from(document.querySelectorAll('.coupon-card'));
    coupons.forEach((card) => {
      // Cursor-tracked warm golden spotlight glow on hover
      card.addEventListener('pointermove', (ev) => {
        const rect = card.getBoundingClientRect();
        const x = ((ev.clientX - rect.left) / rect.width) * 100;
        const y = ((ev.clientY - rect.top) / rect.height) * 100;
        card.style.setProperty('--mx', `${x.toFixed(1)}%`);
        card.style.setProperty('--my', `${y.toFixed(1)}%`);
      });
    });

    const sectionCards = Array.from(
      document.querySelectorAll('.events-section .section-header, .coupon-card, .venue-card, .closing-card')
    );

    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            const el = entry.target;
            observer.unobserve(el);
            if (el.classList.contains('coupon-card')) {
              animateCardIn(el);
            } else {
              gsap.fromTo(
                el,
                { opacity: 0.2, y: 24 },
                { opacity: 1, y: 0, duration: 0.72, ease: 'power3.out' }
              );
            }
          });
        },
        { rootMargin: '180px 0px', threshold: 0.01 }
      );
      sectionCards.forEach((el) => observer.observe(el));
    } else {
      sectionCards.forEach((el) => gsap.set(el, { opacity: 1, y: 0 }));
    }

    // Interactive Ceremonies Ribbon pill jump & subtle highlight pulse
    document.querySelectorAll('.ceremonies-ribbon .ribbon-pill').forEach((pill) => {
      pill.addEventListener('click', (e) => {
        const href = pill.getAttribute('href');
        if (!href || !href.startsWith('#')) return;
        const target = document.querySelector(href);
        if (!target) return;
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'center' });
        animateCardIn(target);
        gsap.fromTo(
          target,
          { boxShadow: '0 0 0 2px rgba(226, 203, 150, 0.95), 0 24px 50px rgba(20, 14, 24, 0.36)' },
          { boxShadow: '0 18px 42px rgba(8, 5, 12, 0.44), 0 4px 12px rgba(20, 14, 24, 0.28)', duration: 1.35, ease: 'power2.out', clearProps: 'boxShadow' }
        );
      });
    });
  }

  /* ========================================================================
     6. LIVE WEDDING COUNTDOWN TIMER (5 JANUARY 2027)
     ======================================================================== */
  function initCountdown() {
    const targetMs = new Date(TARGET_WEDDING_ISO).getTime();
    const pad = (n) => String(Math.max(0, n)).padStart(2, '0');

    const update = () => {
      const now = Date.now();
      const diff = Math.max(0, targetMs - now);

      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const minutes = Math.floor((diff / (1000 * 60)) % 60);
      const seconds = Math.floor((diff / 1000) % 60);

      if (dom.cdDays) dom.cdDays.textContent = pad(days);
      if (dom.cdHours) dom.cdHours.textContent = pad(hours);
      if (dom.cdMinutes) dom.cdMinutes.textContent = pad(minutes);
      if (dom.cdSeconds) dom.cdSeconds.textContent = pad(seconds);
    };

    update();
    window.setInterval(update, 1000);
  }

  /* ========================================================================
     7. MUSIC BUTTON (STARTS ONLY AFTER VISITOR INTERACTION)
     ======================================================================== */
  function initMusicControl() {
    if (!dom.musicBtn) return;
    const labelEl = dom.musicBtn.querySelector('.music-label');

    dom.musicBtn.addEventListener('click', async () => {
      if (!window.WeddingAudio) return;
      const playing = await window.WeddingAudio.toggle();
      dom.musicBtn.classList.toggle('is-playing', playing);
      dom.musicBtn.setAttribute('aria-pressed', String(playing));
      if (labelEl) {
        labelEl.textContent = playing ? 'Playing' : 'Music';
      }
    });
  }

  /* ========================================================================
     BOOT
     ======================================================================== */
  window.addEventListener('DOMContentLoaded', () => {
    initZipperTeeth();
    initEnvelopeInteractions();
    initCountdown();
    initMusicControl();
  });
})();
