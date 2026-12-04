/* Enhancements for the static GitHub Pages portfolio. No third-party runtime JS or backend required. */
(function () {
  'use strict';

  const root = document.documentElement;
  const byId = (id) => document.getElementById(id);
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const desktopMedia = window.matchMedia('(min-width: 1024px)');
  const navbar = byId('navbar');
  const mobileMenu = byId('mobile-menu');
  const menuButton = byId('mobile-menu-btn');
  const backToTop = byId('back-to-top');
  const progress = byId('scroll-progress');
  const themeButton = byId('theme-toggle');
  const themeColor = document.querySelector('meta[name="theme-color"]');
  const portfolioURL = document.querySelector('link[rel="canonical"]').href;
  const emailLink = byId('email-app-link');
  const contactEmail = emailLink ? emailLink.getAttribute('href').slice(7).split('?')[0] : '';

  // Remember the visitor's chosen theme, even after a refresh.
  function setTheme(theme, persist) {
    const dark = theme === 'dark';
    root.dataset.theme = dark ? 'dark' : 'light';
    themeButton.setAttribute('aria-pressed', String(dark));
    themeButton.title = dark ? 'Switch to light mode' : 'Switch to dark mode';
    if (themeColor) themeColor.content = dark ? '#10141c' : '#ffffff';
    if (persist) {
      try { localStorage.setItem('jayson-portfolio-theme', root.dataset.theme); }
      catch (error) { /* A disabled storage preference must not break the toggle. */ }
    }
  }
  setTheme(root.dataset.theme, false);
  themeButton.hidden = false;
  themeButton.addEventListener('click', () => {
    setTheme(root.dataset.theme === 'dark' ? 'light' : 'dark', true);
  });

  // Mobile navigation never traps focus and closes when navigating or pressing Escape.
  function setMenu(open, restoreFocus = false) {
    open = Boolean(open && !desktopMedia.matches);
    mobileMenu.hidden = !open;
    menuButton.setAttribute('aria-expanded', String(open));
    menuButton.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
    byId('menu-icon').classList.toggle('hidden', open);
    byId('close-icon').classList.toggle('hidden', !open);
    if (!open && restoreFocus) menuButton.focus({ preventScroll: true });
  }
  menuButton.hidden = false;
  menuButton.addEventListener('click', () => setMenu(mobileMenu.hidden));
  mobileMenu.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => setMenu(false));
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !mobileMenu.hidden) setMenu(false, true);
  });
  document.addEventListener('pointerdown', (event) => {
    if (!mobileMenu.hidden && !navbar.contains(event.target)) setMenu(false);
  });
  const onDesktopChange = () => { if (desktopMedia.matches) setMenu(false); };
  if (desktopMedia.addEventListener) desktopMedia.addEventListener('change', onDesktopChange);
  else desktopMedia.addListener(onDesktopChange);

  // Lightweight scroll progress and active navigation for both screen sizes.
  const sections = Array.from(document.querySelectorAll('#main-content > [id]'));
  const navLinks = Array.from(navbar.querySelectorAll('.nav-link, .mobile-link'));
  let framePending = false;

  function updateScrollUI() {
    framePending = false;
    const scroll = Math.max(0, window.scrollY);
    const total = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    navbar.classList.toggle('is-scrolled', scroll > 50);
    progress.style.transform = 'scaleX(' + (total ? Math.min(1, scroll / total) : 0) + ')';
    const backVisible = scroll > 400;
    backToTop.classList.toggle('is-visible', backVisible);
    backToTop.tabIndex = backVisible ? 0 : -1;
    backToTop.setAttribute('aria-hidden', String(!backVisible));

    const scrollOffset = navbar.getBoundingClientRect().height + 110;
    let activeId = 'home';
    for (const section of sections) {
      if (section.getBoundingClientRect().top <= scrollOffset) activeId = section.id;
    }
    if (total > 0 && scroll >= total - 4) activeId = sections[sections.length - 1].id;
    navLinks.forEach((link) => {
      if (link.getAttribute('href') === '#' + activeId) {
        link.setAttribute('aria-current', 'location');
      } else {
        link.removeAttribute('aria-current');
      }
    });
  }
  function requestScrollUpdate() {
    if (!framePending) {
      framePending = true;
      window.requestAnimationFrame(updateScrollUI);
    }
  }
  window.addEventListener('scroll', requestScrollUpdate, { passive: true });
  window.addEventListener('resize', requestScrollUpdate, { passive: true });
  window.addEventListener('load', requestScrollUpdate, { once: true });
  if ('ResizeObserver' in window) new ResizeObserver(requestScrollUpdate).observe(document.body);
  backToTop.addEventListener('click', () => {
    const homeLink = navbar.querySelector('a[href="#home"]');
    if (homeLink) homeLink.focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: reducedMotion.matches ? 'auto' : 'smooth' });
  });

  // Search and category filters are combined, with a readable empty state.
  const projectTools = byId('project-tools');
  const searchInput = byId('project-search');
  const resetButton = byId('reset-projects');
  const emptyMessage = byId('project-empty');
  const projectCount = byId('project-count');
  const filterButtons = Array.from(document.querySelectorAll('[data-project-filter]'));
  const projectCards = Array.from(document.querySelectorAll('[data-project-category]'));
  let activeFilter = 'all';

  function normalizeText(value) {
    return value.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '');
  }
  const projectIndex = projectCards.map((card) => ({
    card,
    category: card.dataset.projectCategory,
    searchable: normalizeText(card.textContent + ' ' + card.dataset.projectCategory)
  }));

  function applyFilters() {
    const terms = normalizeText(searchInput.value).trim().split(/\s+/).filter(Boolean);
    let visibleCount = 0;
    projectIndex.forEach(({ card, category, searchable }) => {
      const visible = (activeFilter === 'all' || category === activeFilter)
        && terms.every((term) => searchable.includes(term));
      card.hidden = !visible;
      if (visible) {
        visibleCount += 1;
        card.classList.add('active');
      }
    });
    filterButtons.forEach((button) => {
      button.setAttribute('aria-pressed', String(button.dataset.projectFilter === activeFilter));
    });
    projectCount.textContent = visibleCount === projectCards.length
      ? visibleCount + (visibleCount === 1 ? ' project' : ' projects')
      : 'Showing ' + visibleCount + ' of ' + projectCards.length + ' projects';
    emptyMessage.hidden = visibleCount !== 0;
    resetButton.disabled = !terms.length && activeFilter === 'all';
    requestScrollUpdate();
  }
  function resetFilters() {
    activeFilter = 'all';
    searchInput.value = '';
    applyFilters();
    searchInput.focus();
  }
  searchInput.addEventListener('input', applyFilters);
  filterButtons.forEach((button) => button.addEventListener('click', () => {
    activeFilter = button.dataset.projectFilter;
    applyFilters();
  }));
  resetButton.addEventListener('click', resetFilters);
  byId('clear-projects').addEventListener('click', resetFilters);
  document.querySelectorAll('.project-details').forEach((details) => {
    details.addEventListener('toggle', requestScrollUpdate);
  });
  projectTools.hidden = false;
  applyFilters();

  // Clipboard fallback covers browsers without the modern clipboard API.
  async function copyText(value) {
    if (window.isSecureContext && navigator.clipboard && navigator.clipboard.writeText) {
      try { await navigator.clipboard.writeText(value); return true; }
      catch (error) { /* Try the legacy browser clipboard fallback. */ }
    }
    const previousFocus = document.activeElement;
    const temp = document.createElement('textarea');
    temp.value = value;
    temp.setAttribute('readonly', '');
    temp.tabIndex = -1;
    temp.style.cssText = 'position:absolute;left:-9999px;top:0;opacity:0;';
    document.body.appendChild(temp);
    temp.select();
    let copied = false;
    try { copied = document.execCommand('copy'); }
    catch (error) { /* The caller will offer a manual copy fallback. */ }
    finally {
      temp.remove();
      if (previousFocus && previousFocus.focus) previousFocus.focus({ preventScroll: true });
    }
    return copied;
  }

  const shareButton = byId('share-portfolio');
  const shareStatus = byId('share-status');
  shareButton.hidden = false;
  shareButton.addEventListener('click', async () => {
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share({ title: document.title, url: portfolioURL });
        shareStatus.textContent = 'Portfolio shared.';
        return;
      } catch (error) {
        if (error && error.name === 'AbortError') return;
      }
    }
    const copied = await copyText(portfolioURL);
    shareStatus.textContent = copied ? 'Portfolio link copied!' : 'Copy this link: ' + portfolioURL;
  });

  // Contact composer: validate locally and open a user-controlled draft in Gmail or a mail client.
  // There is no server-side submission, storage, analytics, or automatic email sending.
  const contactForm = byId('contact-form');
  const nameField = byId('contact-name');
  const replyField = byId('contact-reply');
  const topicField = byId('contact-topic');
  const messageField = byId('contact-message');
  const contactStatus = byId('contact-status');
  const gmailDraftLink = byId('gmail-draft-link');

  [nameField, messageField].forEach((field) => {
    field.addEventListener('input', () => field.setCustomValidity(''));
  });
  function getDraft() {
    nameField.setCustomValidity(nameField.value.trim() ? '' : 'Please enter your name.');
    messageField.setCustomValidity(messageField.value.trim() ? '' : 'Please enter a message.');
    if (!contactForm.reportValidity()) return null;
    const name = nameField.value.trim();
    const reply = replyField.value.trim();
    const message = messageField.value.trim();
    return {
      subject: topicField.value + ' — ' + name,
      body: 'Hello Jayson,\r\n\r\n' + message.replace(/\r?\n/g, '\r\n') +
        '\r\n\r\nRegards,\r\n' + name + (reply ? '\r\nReply-to: ' + reply : '')
    };
  }

  // A single recipient is shared by the Gmail button, mail-app fallback and draft tools.
  function gmailComposeURL(draft) {
    const url = new URL('https://mail.google.com/mail/');
    url.searchParams.set('view', 'cm');
    url.searchParams.set('fs', '1');
    url.searchParams.set('to', contactEmail);
    if (draft) {
      url.searchParams.set('su', draft.subject);
      url.searchParams.set('body', draft.body);
    }
    return url.href;
  }

  if (contactEmail) {
    byId('send-email').href = gmailComposeURL();
    byId('contact-composer').hidden = false;

    // Prepare a real clickable link as a fallback when the browser blocks a new tab.
    contactForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const draft = getDraft();
      if (!draft) return;
      gmailDraftLink.href = gmailComposeURL(draft);
      gmailDraftLink.hidden = false;
      contactStatus.textContent = 'Your Gmail draft is ready. Sign in if needed, review the draft and send it yourself. If the new tab did not open, use the link below.';
      gmailDraftLink.click();
    });
    contactForm.addEventListener('input', () => {
      gmailDraftLink.hidden = true;
      gmailDraftLink.removeAttribute('href');
      contactStatus.textContent = '';
    });

    byId('open-mail-app').addEventListener('click', () => {
      const draft = getDraft();
      if (!draft) return;
      const mailto = 'mailto:' + contactEmail + '?subject=' + encodeURIComponent(draft.subject)
        + '&body=' + encodeURIComponent(draft.body);
      contactStatus.textContent = 'Your email app should open with the draft. No message has been sent yet.';
      window.location.href = mailto;
    });
    byId('copy-email').addEventListener('click', async () => {
      const copied = await copyText(contactEmail);
      contactStatus.textContent = copied ? 'Email address copied!' : 'Copy this email address: ' + contactEmail;
    });
    byId('copy-draft').addEventListener('click', async () => {
      const draft = getDraft();
      if (!draft) return;
      const plainText = 'Subject: ' + draft.subject + '\n\n' + draft.body;
      const copied = await copyText(plainText);
      contactStatus.textContent = copied ? 'Message copied. Paste it into your email app when ready.' : 'Copy this draft:\n\n' + plainText;
    });
  }

  // Existing visual effects now respect reduced-motion preferences and work without animation support.
  const revealElements = Array.from(document.querySelectorAll('.reveal'));
  let revealObserver = null;
  if (!reducedMotion.matches && 'IntersectionObserver' in window) {
    revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('active');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -20px 0px' });
    revealElements.forEach((element) => {
      if (element.getBoundingClientRect().top < window.innerHeight) element.classList.add('active');
      else revealObserver.observe(element);
    });
    root.classList.add('motion-ready');
  }

  // Rotate through the existing roles once, then settle on a static, readable title.
  const typedText = byId('typed-text');
  const roles = ['a Programmer', 'a Network Specialist', 'an IT Support Engineer', 'an IT Instructor'];
  let typeTimer = null;
  let roleIndex = 0;
  let character = 0;
  let deleting = false;
  function finishTyping() {
    window.clearTimeout(typeTimer);
    typeTimer = null;
    typedText.textContent = 'an IT Professional';
    typedText.classList.remove('typing-cursor');
  }
  function typeNext() {
    if (reducedMotion.matches || document.hidden || roleIndex >= roles.length) {
      finishTyping();
      return;
    }
    const role = roles[roleIndex];
    character += deleting ? -1 : 1;
    typedText.textContent = role.slice(0, character);
    let delay = deleting ? 32 : 65;
    if (!deleting && character >= role.length) {
      deleting = true;
      delay = 1400;
    } else if (deleting && character <= 0) {
      deleting = false;
      roleIndex += 1;
      delay = 220;
    }
    typeTimer = window.setTimeout(typeNext, delay);
  }
  if (!reducedMotion.matches) {
    typedText.classList.add('typing-cursor');
    typeTimer = window.setTimeout(typeNext, 900);
  }
  const onMotionChange = () => {
    if (reducedMotion.matches) {
      if (revealObserver) revealObserver.disconnect();
      root.classList.remove('motion-ready');
      finishTyping();
    }
  };
  if (reducedMotion.addEventListener) reducedMotion.addEventListener('change', onMotionChange);
  else reducedMotion.addListener(onMotionChange);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && typeTimer !== null) finishTyping();
  });

  byId('copyright-year').textContent = '© ' + new Date().getFullYear() + ' Jayson Chalanag. All rights reserved.';
  requestScrollUpdate();
}());
