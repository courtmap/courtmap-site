/* =========================================================
   CourtMap subpages (About, Careers, Contact, Privacy, Terms)
   Theme toggle, mobile menu and header border. The home page
   uses main.js, which also runs the motion layer.
   ========================================================= */
(() => {
  const root = document.documentElement;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];

  // Light / dark theme (the head script has already applied the saved or system theme)
  const THEME_KEY = 'cm-theme';
  const systemDark = matchMedia('(prefers-color-scheme: dark)');
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const themeBtns = $$('.theme-btn');
  const themeMeta = $('meta[name="theme-color"]');
  const savedTheme = () => { try { return localStorage.getItem(THEME_KEY); } catch { return null; } };
  const applyTheme = (theme) => {
    root.setAttribute('data-theme', theme);
    $$('source[data-dark]').forEach((s) => { s.media = theme === 'dark' ? 'all' : 'not all'; });
    themeMeta?.setAttribute('content', theme === 'dark' ? '#0b0b0c' : '#ffffff');
    themeBtns.forEach((b) => b.setAttribute('aria-label', theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'));
  };
  themeBtns.forEach((b) => b.addEventListener('click', () => {
    const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem(THEME_KEY, next); } catch { /* storage blocked: still switch for this visit */ }
    const swap = () => {
      root.classList.add('theme-switching');
      applyTheme(next);
      getComputedStyle(root).color; // flush styles before transitions come back
      setTimeout(() => root.classList.remove('theme-switching'), 0);
    };
    if (document.startViewTransition && !reduceMotion.matches) document.startViewTransition(swap);
    else swap();
  }));
  systemDark.addEventListener('change', (e) => { if (!savedTheme()) applyTheme(e.matches ? 'dark' : 'light'); });
  applyTheme(root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light');

  // Header border once scrolled
  const header = $('.header');
  const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 8);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  // Mobile menu
  const menuBtn = $('.menu-btn');
  const nav = $('#nav');
  const setMenu = (open) => {
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    nav.classList.toggle('is-open', open);
  };
  menuBtn.addEventListener('click', () => setMenu(menuBtn.getAttribute('aria-expanded') !== 'true'));
  $$('a', nav).forEach((a) => a.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });

  // A link to an accordion section (e.g. /terms/#badge) opens it
  const openFromHash = () => {
    const target = location.hash && document.getElementById(location.hash.slice(1));
    if (target && target.tagName === 'DETAILS') target.open = true;
  };
  openFromHash();
  window.addEventListener('hashchange', openFromHash);

  const year = $('#year');
  if (year) year.textContent = new Date().getFullYear();

  /* ---------------------------------------------------------
     Motion layer (GSAP), matching the home page
     --------------------------------------------------------- */
  const start = () => {
    if (!window.gsap || !window.ScrollTrigger || !window.SplitText) { root.classList.remove('js'); return; }
    gsap.registerPlugin(ScrollTrigger, SplitText);
    root.classList.add('gsap');
    gsap.defaults({ ease: 'power3.out', duration: 0.8 });
    const mm = gsap.matchMedia();

    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const cleanups = [];
      const on = (el, type, fn) => { el.addEventListener(type, fn); cleanups.push(() => el.removeEventListener(type, fn)); };

      // Intro: the nav bar settles in, then the title rises word by word
      const title = $('.page-title');
      const split = SplitText.create(title, { type: 'words', wordsClass: 'w', mask: 'words' });
      gsap.timeline()
        .fromTo('.header [data-intro]', { autoAlpha: 0, y: -8 },
          { autoAlpha: 1, y: 0, duration: 0.6, stagger: 0.05, clearProps: 'transform,opacity' }, 0)
        .fromTo('.page-hero .eyebrow', { autoAlpha: 0, y: -8 }, { autoAlpha: 1, y: 0, duration: 0.7 }, 0.05)
        .set(title, { autoAlpha: 1 }, 0.1)
        .from(split.words, { yPercent: 125, duration: 1, stagger: 0.07, ease: 'power4.out' }, 0.15)
        .fromTo('.page-sub', { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 0.9 }, 0.5);


      // Wide image opens upward and settles in (same reveal as the home page story photos)
      const photo = $('.about__photo');
      if (photo) {
        gsap.fromTo(photo, { autoAlpha: 1, clipPath: 'inset(100% 0% 0% 0% round 28px)' },
          { clipPath: 'inset(0% 0% 0% 0% round 28px)', duration: 1.3, ease: 'expo.out', clearProps: 'clipPath',
            scrollTrigger: { trigger: photo, start: 'top 80%', once: true } });
        gsap.fromTo($('img', photo), { scale: 1.15 },
          { scale: 1, duration: 1.3, ease: 'expo.out', scrollTrigger: { trigger: photo, start: 'top 80%', once: true } });
      }

      // Section headings (e.g. the About team): the title rises line by line, then the label and
      // description fade up, the same reveal as the home page section headings
      $$('.page-body .section__head').forEach((head) => {
        const t = $('.split-lines', head);
        if (t) {
          const split = SplitText.create(t, {
            type: 'lines', mask: 'lines', linesClass: 'ln', autoSplit: true,
            onSplit: (self) => gsap.from(self.lines, {
              yPercent: 125, duration: 1.1, stagger: 0.12, ease: 'power4.out',
              scrollTrigger: { trigger: head, start: 'top 82%', once: true },
            }),
          });
          cleanups.push(() => split.revert());
        }
        const extras = $$('.eyebrow, .section__sub', head);
        if (extras.length) {
          gsap.from(extras, { autoAlpha: 0, y: 16, duration: 0.8, stagger: 0.12, scrollTrigger: { trigger: head, start: 'top 85%', once: true } });
        }
      });

      // Content rises in as it scrolls into view
      ScrollTrigger.batch('[data-reveal]', {
        start: 'top 90%', once: true,
        onEnter: (els) => gsap.fromTo(els, { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 0.7, stagger: 0.07 }),
      });

      // Accordions (Terms) open and close like the home page FAQ
      $$('.accordion details').forEach((d) => {
        const answer = $('.accordion__a', d);
        on($('summary', d), 'click', (e) => {
          e.preventDefault();
          if (d.open) {
            gsap.to(answer, {
              height: 0, autoAlpha: 0, duration: 0.35, ease: 'power2.inOut', overwrite: true,
              onComplete: () => { d.open = false; gsap.set(answer, { clearProps: 'height,opacity,visibility' }); },
            });
          } else {
            d.open = true;
            gsap.fromTo(answer, { height: 0, autoAlpha: 0 }, { height: 'auto', autoAlpha: 1, duration: 0.5, ease: 'power3.out', overwrite: true, clearProps: 'height' });
            gsap.from(answer.children, { y: 12, duration: 0.5 });
          }
        });
      });

      return () => { split.revert(); cleanups.forEach((fn) => fn()); };
    });

    // Desktop: the wide image drifts gently inside its frame as the page scrolls
    mm.add('(prefers-reduced-motion: no-preference) and (min-width: 861px)', () => {
      const photo = $('.about__photo');
      if (!photo) return;
      gsap.fromTo($('img', photo), { yPercent: 4 }, {
        yPercent: -4, ease: 'none',
        scrollTrigger: { trigger: photo, start: 'top bottom', end: 'bottom top', scrub: 0.8 },
      });
    });

    // Buttons lean toward the cursor, as on the home page (mouse and trackpad only)
    mm.add('(prefers-reduced-motion: no-preference) and (hover: hover) and (pointer: fine)', () => {
      const cleanups = [];
      $$('.magnetic').forEach((btn) => {
        const xTo = gsap.quickTo(btn, 'x', { duration: 0.5, ease: 'power3' });
        const yTo = gsap.quickTo(btn, 'y', { duration: 0.5, ease: 'power3' });
        const move = (e) => {
          const r = btn.getBoundingClientRect();
          xTo((e.clientX - (r.left + r.width / 2)) * 0.12);
          yTo((e.clientY - (r.top + r.height / 2)) * 0.18);
        };
        const leave = () => { xTo(0); yTo(0); };
        btn.addEventListener('pointermove', move);
        btn.addEventListener('pointerleave', leave);
        cleanups.push(() => { btn.removeEventListener('pointermove', move); btn.removeEventListener('pointerleave', leave); });
      });
      return () => cleanups.forEach((fn) => fn());
    });

    // Founders (mouse or trackpad): the bio and links wait below the name on the photo. On hover, or
    // when a link inside gets keyboard focus, they slide up while the photo dims and zooms slightly.
    mm.add('(prefers-reduced-motion: no-preference) and (hover: hover) and (pointer: fine)', () => {
      const offs = $$('.team .person').map((person) => {
        const card = $('.person__card', person);
        const more = $('.person__more', card);
        const img = $('.person__photo', card);
        const scrim = $('.person__scrim', card);
        person.classList.add('person--hover');
        gsap.set(more, { height: 0, opacity: 0 });
        const show = () => {
          gsap.to(more, { height: 'auto', opacity: 1, duration: 0.5, ease: 'power3.out', overwrite: true });
          gsap.to(img, { scale: 1.05, duration: 0.8, ease: 'power3.out', overwrite: true });
          gsap.to(scrim, { '--dim': 1, duration: 0.5, ease: 'power2.out', overwrite: true });
        };
        const hide = () => {
          gsap.to(more, { height: 0, opacity: 0, duration: 0.35, ease: 'power2.inOut', overwrite: true });
          gsap.to(img, { scale: 1, duration: 0.6, ease: 'power3.out', overwrite: true });
          gsap.to(scrim, { '--dim': 0, duration: 0.35, ease: 'power2.inOut', overwrite: true });
        };
        const leave = () => { if (!card.contains(document.activeElement)) hide(); };
        const blur = (e) => { if (!card.contains(e.relatedTarget) && !card.matches(':hover')) hide(); };
        card.addEventListener('mouseenter', show);
        card.addEventListener('mouseleave', leave);
        card.addEventListener('focusin', show);
        card.addEventListener('focusout', blur);
        return () => {
          card.removeEventListener('mouseenter', show); card.removeEventListener('mouseleave', leave);
          card.removeEventListener('focusin', show); card.removeEventListener('focusout', blur);
          person.classList.remove('person--hover');
          gsap.set([more, img, scrim], { clearProps: 'height,opacity,transform,--dim' });
        };
      });
      ScrollTrigger.refresh(); // the details moving onto the photos shortens the page, so re-measure triggers
      return () => { offs.forEach((off) => off()); ScrollTrigger.refresh(); };
    });

    // Reduced motion: show everything in its final state; accordions open instantly
    mm.add('(prefers-reduced-motion: reduce)', () => {
      gsap.set('.header [data-intro], .page-hero [data-intro], [data-reveal], .about__photo', { autoAlpha: 1 });
    });
  };

  // Split text only after the brand font has loaded so line breaks are right
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(start);
})();
