/* ==========================================================================
   Suraj Singh — Portfolio Interactions & Animations
   Zero-dependency ES6+, accessible, respects prefers-reduced-motion
   ========================================================================== */

(() => {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ------------------------------------------------------------------------
     1. Toast Notification Helper
     ------------------------------------------------------------------------ */
  const toastEl = document.getElementById('toast');
  let toastTimer = null;

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove('is-visible');
    }, 2800);
  }

  /* ------------------------------------------------------------------------
     2. Theme Toggle (Dark / Light) with Persistence
     ------------------------------------------------------------------------ */
  const themeToggle = document.getElementById('themeToggle');
  const metaTheme = document.querySelector('meta[name="theme-color"]');

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    if (metaTheme) {
      metaTheme.setAttribute('content', theme === 'dark' ? '#080d17' : '#f8fafc');
    }
    try {
      localStorage.setItem('portfolio-theme', theme);
    } catch (_) {}
  }

  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const current = document.documentElement.getAttribute('data-theme') || 'dark';
      const next = current === 'dark' ? 'light' : 'dark';
      applyTheme(next);
      showToast(`Switched to ${next} mode`);
    });
  }

  /* ------------------------------------------------------------------------
     3. Mobile Navigation Drawer
     ------------------------------------------------------------------------ */
  const menuToggle = document.getElementById('menuToggle');
  const mobileDrawer = document.getElementById('mobileDrawer');
  const drawerBackdrop = document.getElementById('drawerBackdrop');

  function setDrawerOpen(isOpen) {
    if (!menuToggle || !mobileDrawer || !drawerBackdrop) return;
    menuToggle.classList.toggle('is-active', isOpen);
    menuToggle.setAttribute('aria-expanded', String(isOpen));
    mobileDrawer.classList.toggle('is-open', isOpen);
    mobileDrawer.setAttribute('aria-hidden', String(!isOpen));
    drawerBackdrop.classList.toggle('is-open', isOpen);
    document.body.classList.toggle('no-scroll', isOpen);
  }

  if (menuToggle) {
    menuToggle.addEventListener('click', () => {
      const expanded = menuToggle.getAttribute('aria-expanded') === 'true';
      setDrawerOpen(!expanded);
    });
  }

  if (drawerBackdrop) {
    drawerBackdrop.addEventListener('click', () => setDrawerOpen(false));
  }

  document.querySelectorAll('.mobile-nav-link').forEach((link) => {
    link.addEventListener('click', () => setDrawerOpen(false));
  });

  /* ------------------------------------------------------------------------
     4. Header State, Scroll Progress & Back-to-Top
     ------------------------------------------------------------------------ */
  const siteHeader = document.getElementById('siteHeader');
  const scrollProgressBar = document.getElementById('scrollProgressBar');
  const backToTop = document.getElementById('backToTop');
  const backToTopRing = document.getElementById('backToTopRing');
  const ringCircumference = 2 * Math.PI * 20;
  const orb1 = document.querySelector('.orb-1');
  const orb2 = document.querySelector('.orb-2');
  const heroVisual = document.querySelector('.hero-visual');

  let scrollTicking = false;

  function updateScrollUI() {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const docHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
    const ratio = docHeight > 0 ? Math.min(Math.max(scrollTop / docHeight, 0), 1) : 0;

    if (siteHeader) {
      siteHeader.classList.toggle('is-scrolled', scrollTop > 20);
    }

    if (scrollProgressBar) {
      scrollProgressBar.style.width = `${(ratio * 100).toFixed(2)}%`;
    }

    if (backToTop) {
      backToTop.classList.toggle('is-visible', scrollTop > 360);
    }

    if (backToTopRing) {
      backToTopRing.style.strokeDashoffset = String(ringCircumference * (1 - ratio));
    }

    // Smooth scroll-driven ambient parallax motion
    if (!prefersReducedMotion) {
      if (orb1) {
        orb1.style.transform = `translate3d(0, ${(scrollTop * 0.14).toFixed(1)}px, 0)`;
      }
      if (orb2) {
        orb2.style.transform = `translate3d(0, ${(-scrollTop * 0.12).toFixed(1)}px, 0)`;
      }
      if (heroVisual && scrollTop < 900) {
        const shift = (scrollTop * 0.08).toFixed(1);
        const fade = Math.max(0.25, 1 - scrollTop / 920).toFixed(3);
        heroVisual.style.transform = `translate3d(0, ${shift}px, 0)`;
        heroVisual.style.opacity = fade;
      }
    }

    scrollTicking = false;
  }

  window.addEventListener(
    'scroll',
    () => {
      if (!scrollTicking) {
        window.requestAnimationFrame(updateScrollUI);
        scrollTicking = true;
      }
    },
    { passive: true }
  );

  updateScrollUI();

  if (backToTop) {
    backToTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    });
  }

  /* ------------------------------------------------------------------------
     5. Active Navigation Scroll Spy
     ------------------------------------------------------------------------ */
  const sections = document.querySelectorAll('main section[id]');
  const navLinks = document.querySelectorAll('.nav-link, .mobile-nav-link');

  if ('IntersectionObserver' in window && sections.length) {
    const spyObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = entry.target.getAttribute('id');
          navLinks.forEach((link) => {
            const href = link.getAttribute('href');
            link.classList.toggle('is-active', href === `#${id}`);
          });
        });
      },
      { rootMargin: '-38% 0px -54% 0px', threshold: 0 }
    );

    sections.forEach((sec) => spyObserver.observe(sec));
  }

  /* ------------------------------------------------------------------------
     6. Role Typewriter Effect
     ------------------------------------------------------------------------ */
  const roleTypedEl = document.getElementById('roleTyped');
  const roles = [
    'E-Commerce QA Lead & Operations Executive',
    'Payment & Checkout Specialist (Juspay · Pine Labs · PayU · GoKwik)',
    'Adobe AEM, Magento & OMS',
    'Manual, API & AI-Assisted QA Engineer',
  ];

  if (roleTypedEl && !prefersReducedMotion) {
    let roleIdx = 0;
    let charIdx = roles[0].length;
    let deleting = true;

    function tickRole() {
      const currentRole = roles[roleIdx];

      if (!deleting) {
        charIdx += 1;
        roleTypedEl.textContent = currentRole.slice(0, charIdx);
        if (charIdx >= currentRole.length) {
          deleting = true;
          setTimeout(tickRole, 2200);
          return;
        }
        setTimeout(tickRole, 48);
      } else {
        charIdx -= 1;
        roleTypedEl.textContent = currentRole.slice(0, charIdx);
        if (charIdx <= 0) {
          deleting = false;
          roleIdx = (roleIdx + 1) % roles.length;
          setTimeout(tickRole, 320);
          return;
        }
        setTimeout(tickRole, 24);
      }
    }

    setTimeout(tickRole, 2400);
  }

  /* ------------------------------------------------------------------------
     7. Scroll Reveal & Animated Counters / Skill Rings
     ------------------------------------------------------------------------ */
  const revealEls = document.querySelectorAll('.reveal');

  function animateCounter(el) {
    const target = parseFloat(el.dataset.target || '0');
    const decimals = parseInt(el.dataset.decimals || '0', 10);

    if (prefersReducedMotion) {
      el.textContent = target.toFixed(decimals);
      return;
    }

    const duration = 1200;
    const start = performance.now();

    function frame(now) {
      const elapsed = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - elapsed, 3);
      el.textContent = (target * eased).toFixed(decimals);
      if (elapsed < 1) {
        requestAnimationFrame(frame);
      } else {
        el.textContent = target.toFixed(decimals);
      }
    }

    requestAnimationFrame(frame);
  }

  function animateRing(wrap) {
    const percent = parseInt(wrap.dataset.percent || '0', 10);
    const circle = wrap.querySelector('.ring-progress');
    const numEl = wrap.querySelector('.ring-num');
    const circ = 2 * Math.PI * 50;

    if (circle) {
      circle.style.strokeDashoffset = String(circ * (1 - percent / 100));
    }
    if (numEl) {
      animateCounter(numEl);
    }
  }

  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -30px 0px' }
    );

    revealEls.forEach((el) => revealObserver.observe(el));

    const counterObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          animateCounter(entry.target);
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.5 }
    );

    document.querySelectorAll('.counter').forEach((el) => counterObserver.observe(el));

    const ringObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          animateRing(entry.target);
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.35 }
    );

    document.querySelectorAll('.ring-wrap').forEach((el) => ringObserver.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
    document.querySelectorAll('.counter').forEach(animateCounter);
    document.querySelectorAll('.ring-wrap').forEach(animateRing);
  }

  /* ------------------------------------------------------------------------
     8. About Section Accessible Tabs
     ------------------------------------------------------------------------ */
  const tabButtons = Array.from(document.querySelectorAll('.tab-btn'));
  const tabPanels = Array.from(document.querySelectorAll('.tab-panel'));

  function activateTab(btn) {
    const targetId = btn.getAttribute('aria-controls');
    tabButtons.forEach((b) => {
      const selected = b === btn;
      b.classList.toggle('is-active', selected);
      b.setAttribute('aria-selected', String(selected));
    });
    tabPanels.forEach((panel) => {
      const show = panel.id === targetId;
      panel.classList.toggle('is-active', show);
      panel.hidden = !show;
    });
  }

  tabButtons.forEach((btn, idx) => {
    btn.addEventListener('click', () => activateTab(btn));
    btn.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault();
        const dir = e.key === 'ArrowRight' ? 1 : -1;
        const next = tabButtons[(idx + dir + tabButtons.length) % tabButtons.length];
        next.focus();
        activateTab(next);
      }
    });
  });

  /* ------------------------------------------------------------------------
     9. Interactive E-Commerce QA Pipeline Inspector
     ------------------------------------------------------------------------ */
  const pipelineData = {
    login: {
      code: 'STAGE 01 · AUTH-FLOW',
      title: 'Login, OTP & Session Integrity',
      desc: 'Validate customer sign-in, OTP/session expiry, guest-to-user cart merge, and account data synchronization across web and mobile surfaces.',
      checks: [
        'OTP delivery, retry limits & token expiry handling',
        'Guest cart persistence after authenticated login',
        'Cross-browser session stability via BrowserStack',
      ],
      tools: ['Adobe AEM', 'BrowserStack', 'Postman'],
    },
    search: {
      code: 'STAGE 02 · SEARCH-UNBXD',
      title: 'Search, Filters & Unbxd Catalog',
      desc: 'Validate Unbxd search results, product mapping, filters, facets, sorting, and zero-result queries across PLP, SLP, and CLP, reviewing weekly search reports with business teams.',
      checks: [
        'Search relevance, product mapping, filters, facets & sorting on PLP/SLP/CLP',
        'Weekly search report review targeting high-volume & zero-result queries',
        'Dynamic pricing, SKU stock & pin-code serviceability validation',
      ],
      tools: ['Unbxd', 'Adobe AEM', 'Magento', 'MDM'],
    },
    cart: {
      code: 'STAGE 03 · CART-OFFER',
      title: 'Cart Logic, Bank & GoKwik Offers',
      desc: 'Create and manage 8–10 bank offers monthly and GoKwik offers—testing BIN eligibility, coupons, loyalty points, instant discounts, velocity, T&C, and exchange values.',
      checks: [
        'Bank & GoKwik offer validity: BIN, discount, velocity, EMI & T&C rules',
        'Coupons, loyalty points & instant cashback calculation accuracy',
        'Cashify exchange data verification with and without bonus',
      ],
      tools: ['GoKwik', 'Magento', 'Cashify', 'Postman'],
    },
    checkout: {
      code: 'STAGE 04 · CHECKOUT-UAT',
      title: 'GoKwik Checkout & Address Validation',
      desc: 'Protect conversion-critical checkout journeys across GoKwik, address selection, GST billing fields, loyalty points, delivery slots, and order review summaries.',
      checks: [
        'GoKwik checkout, coupons, loyalty points & Cashify integration flows',
        'Final payable amount consistency across UI and API payloads',
        'Edge-case UAT checks catching 1–3 critical defects per cycle',
      ],
      tools: ['GoKwik', 'BrowserStack', 'ProofHub', 'Jira'],
    },
    payment: {
      code: 'STAGE 05 · GATEWAY-ROUTING',
      title: 'Payment Routing & Partner Coordination',
      desc: 'Validate payment flows, BIN eligibility, EMI options, and transaction velocity—coordinating with Juspay, PayU, Pine Labs, and GoKwik on failures and offer discrepancies.',
      checks: [
        'Payment failures, EMI, instant discount & config triage with partners',
        'Success, failure, pending & timeout callback reconciliation',
        'Transaction velocity, BIN rules & offer accuracy before go-live',
      ],
      tools: ['Juspay', 'PayU', 'Pine Labs', 'GoKwik'],
    },
    oms: {
      code: 'STAGE 06 · OMS-OPS',
      title: 'OMS, Exchange Ops, MIS & Escalations',
      desc: 'Run 2–3× daily website sanity checks, manage Cashify pickup follow-ups and OMS order generation, prepare MIS/order reports in Microsoft Excel, and resolve customer escalations.',
      checks: [
        '2–3× daily website sanity checks & continuous live flow monitoring',
        'Cashify exchange OMS order sync, pickup follow-ups & delay escalations',
        'Order reports, MIS trackers & data validation in Microsoft Excel / SQL',
        'Customer, order, login & verified profile/mobile request resolution',
      ],
      tools: ['OMS', 'VS Care CMS', 'Microsoft Excel / MIS', 'ProofHub', 'SQL'],
    },
  };

  const pipeButtons = document.querySelectorAll('.pipe-step');
  const pipeStageCode = document.getElementById('pipeStageCode');
  const pipeStageTitle = document.getElementById('pipeStageTitle');
  const pipeStageDesc = document.getElementById('pipeStageDesc');
  const pipeStageChecks = document.getElementById('pipeStageChecks');
  const pipeStageTools = document.getElementById('pipeStageTools');

  const pipelineCard = document.querySelector('.pipeline-card');
  const pipeKeys = Object.keys(pipelineData);
  let pipeCurrentIdx = 0;
  let pipeAutoTimer = null;
  let pipePaused = false;

  function selectPipelineStage(stageKey) {
    const data = pipelineData[stageKey];
    if (!data) return;

    pipeCurrentIdx = pipeKeys.indexOf(stageKey);
    pipeButtons.forEach((b) => {
      const active = b.dataset.stage === stageKey;
      b.classList.remove('is-active');
      void b.offsetWidth; // restart progress bar animation cleanly
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-selected', String(active));
    });

    if (pipeStageCode) pipeStageCode.textContent = data.code;
    if (pipeStageTitle) pipeStageTitle.textContent = data.title;
    if (pipeStageDesc) pipeStageDesc.textContent = data.desc;

    if (pipeStageChecks) {
      pipeStageChecks.innerHTML = data.checks.map((c) => `<li>${c}</li>`).join('');
    }
    if (pipeStageTools) {
      pipeStageTools.innerHTML = data.tools.map((t) => `<span>${t}</span>`).join('');
    }
  }

  function startPipelineAuto() {
    if (prefersReducedMotion || !pipeButtons.length) return;
    clearInterval(pipeAutoTimer);
    pipeAutoTimer = setInterval(() => {
      if (pipePaused || document.hidden) return;
      const nextIdx = (pipeCurrentIdx + 1) % pipeKeys.length;
      selectPipelineStage(pipeKeys[nextIdx]);
    }, 4500);
  }

  pipeButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      selectPipelineStage(btn.dataset.stage);
      startPipelineAuto();
    });
  });

  if (pipelineCard) {
    pipelineCard.addEventListener('mouseenter', () => {
      pipePaused = true;
      pipelineCard.classList.add('is-paused');
    });
    pipelineCard.addEventListener('mouseleave', () => {
      pipePaused = false;
      pipelineCard.classList.remove('is-paused');
    });
  }

  startPipelineAuto();

  /* ------------------------------------------------------------------------
     10. Capabilities Category Filter
     ------------------------------------------------------------------------ */
  const filterButtons = document.querySelectorAll('.filter-btn');
  const capCards = document.querySelectorAll('.cap-card');

  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.filter || 'all';
      filterButtons.forEach((b) => b.classList.toggle('is-active', b === btn));

      capCards.forEach((card) => {
        const match = filter === 'all' || card.dataset.category === filter;
        card.classList.toggle('is-hidden', !match);
        if (match) {
          card.classList.add('is-visible');
        }
      });
    });
  });

  /* ------------------------------------------------------------------------
     11. Case Study Modal
     ------------------------------------------------------------------------ */
  const caseStudies = {
    vijaysales: {
      period: 'Jun 2025 – Present · Featured Role',
      title: 'Omni-Channel E-Commerce & Payment QA',
      org: 'Vijay Sales · Mumbai, India',
      summary:
        'End-to-end E-Commerce QA & Operations across Adobe AEM, Magento (Adobe Commerce), MDM, OMS, Unbxd, and GoKwik—covering 2–3× daily sanity checks, bank/GoKwik offers, Cashify exchange ops, MIS reporting, and customer escalation resolution.',
      bullets: [
        'Perform 2–3× daily website sanity checks across login, search, checkout, payment, and order placement to maintain site stability.',
        'Create and manage 8–10 bank offers monthly plus GoKwik offers, validating BIN eligibility, discounts, EMI options, velocity, T&C, and validity.',
        'Validate Unbxd search results, product mapping, filters, facets, sorting, and zero-result queries across PLP, SLP, and CLP; review weekly search reports.',
        'Manage Cashify exchange ops—verifying bonus/non-bonus exchange data, coordinating OMS order generation, tracking pending pickups, and escalating delays.',
        'Coordinate with Juspay, PayU, Pine Labs, and GoKwik on payment failures, EMI/instant discount discrepancies, and configuration issues.',
        'Catch 1–3 critical defects per UAT cycle and generate 10–25 regression test cases per cycle using AI tools (ChatGPT & Gemini).',
        'Prepare order reports and MIS trackers in Microsoft Excel while resolving customer, order, payment, login, and verified account requests.',
        'Mentor QA teammates and track defects with evidence/repro steps through verified closure in ProofHub and Jira.',
      ],
      checklistTitle: 'Live Vijay Sales KPI & Daily Sanity Matrix',
      checklist: [
        { area: 'Website Sanity', check: 'Login, search, checkout, payment & order placement flows', status: '2–3× DAILY' },
        { area: 'Search (Unbxd)', check: 'PLP/SLP/CLP mapping, filters, facets & zero-result queries', status: 'WEEKLY' },
        { area: 'Bank & GoKwik', check: 'BIN, discount, EMI, loyalty points, velocity, T&C & validity', status: '8–10 / MO' },
        { area: 'Payments', check: 'Juspay, PayU, Pine Labs & GoKwik failure/offer triage', status: 'ONGOING' },
        { area: 'Exchange & OMS', check: 'Cashify bonus data, OMS order gen & pending pickup tracking', status: 'DAILY' },
        { area: 'MIS & Support', check: 'Excel order reports, escalations & verified account requests', status: 'DAILY' },
      ],
      tools: ['Adobe AEM', 'Magento', 'MDM', 'OMS', 'Unbxd', 'GoKwik', 'Juspay', 'PayU', 'Pine Labs', 'Cashify', 'VS Care CMS', 'ProofHub', 'Jira', 'Microsoft Excel / MIS', 'ChatGPT', 'Gemini'],
      link: null,
    },
    expertscoder: {
      period: 'Jan 2024 – Jun 2025 · Web Platform',
      title: 'Experts Coder Web Platform QA',
      org: 'Experts Coder · Mumbai Metropolitan Region',
      summary:
        'Owned complete manual, functional, regression, and UAT testing across core web application journeys from requirement analysis through production release.',
      bullets: [
        'Authored and executed comprehensive test cases covering end-to-end user flows across expertscoder.in.',
        'Managed full defect tracking, triage, and resolution workflows using Jira and Zoho.',
        'Partnered with stakeholders during UAT sessions to confirm delivered features matched business requirements before sign-off.',
      ],
      tools: ['Manual Testing', 'UAT', 'Functional QA', 'Regression', 'Jira', 'Zoho'],
      link: { url: 'https://expertscoder.in/', label: 'Visit expertscoder.in ↗' },
    },
    payinvoice: {
      period: 'Apr 2023 – Dec 2023 · Web & Mobile Apps',
      title: 'PayInvoice Cross-Platform QA (Web, iOS & Android)',
      org: 'TaxGenie.in · Borivali, Mumbai',
      summary:
        'Executed manual, regression, system, and cross-platform testing across web and mobile invoicing applications to ensure UI parity, functional reliability, and API integrity.',
      bullets: [
        'Performed manual, regression, and system testing across core application modules to catch defects pre-release.',
        'Tested web, Android, and iOS builds side-by-side to eliminate cross-platform inconsistencies.',
        'Created detailed test plans and tracked every defect from initial discovery through verified closure.',
      ],
      tools: ['Web Testing', 'Android & iOS', 'System Testing', 'Test Planning', 'API Testing'],
      link: { url: 'https://payinvoice.in/', label: 'Visit payinvoice.in ↗' },
    },
  };

  const caseModal = document.getElementById('caseModal');
  const modalClose = document.getElementById('modalClose');
  const modalPeriod = document.getElementById('modalPeriod');
  const modalTitle = document.getElementById('modalTitle');
  const modalOrg = document.getElementById('modalOrg');
  const modalSummary = document.getElementById('modalSummary');
  const modalBullets = document.getElementById('modalBullets');
  const modalChecklistWrap = document.getElementById('modalChecklistWrap');
  const modalChecklistTitle = document.getElementById('modalChecklistTitle');
  const modalChecklist = document.getElementById('modalChecklist');
  const modalTools = document.getElementById('modalTools');
  const modalFooter = document.getElementById('modalFooter');
  let lastFocusedEl = null;

  function openCaseStudy(key) {
    const data = caseStudies[key];
    if (!data || !caseModal) return;

    lastFocusedEl = document.activeElement;
    modalPeriod.textContent = data.period;
    modalTitle.textContent = data.title;
    modalOrg.textContent = data.org;
    modalSummary.textContent = data.summary;
    modalBullets.innerHTML = data.bullets.map((b) => `<li>${b}</li>`).join('');
    if (modalChecklistWrap && modalChecklist && modalChecklistTitle) {
      if (Array.isArray(data.checklist) && data.checklist.length) {
        modalChecklistTitle.textContent = data.checklistTitle || 'Daily Sanity Checklist';
        modalChecklist.innerHTML = data.checklist
          .map(
            (row) =>
              `<div class="checklist-row"><span class="cl-area">${row.area}</span><span class="cl-check">${row.check}</span><span class="cl-badge">${row.status}</span></div>`
          )
          .join('');
        modalChecklistWrap.hidden = false;
      } else {
        modalChecklistWrap.hidden = true;
        modalChecklist.innerHTML = '';
      }
    }
    modalTools.innerHTML = data.tools.map((t) => `<span class="chip">${t}</span>`).join('');

    modalFooter.innerHTML = '';
    if (data.link) {
      const a = document.createElement('a');
      a.href = data.link.url;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      a.className = 'btn btn-primary btn-sm';
      a.textContent = data.link.label;
      modalFooter.appendChild(a);
    }
    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'btn btn-secondary btn-sm';
    closeBtn.textContent = 'Close';
    closeBtn.addEventListener('click', closeCaseStudy);
    modalFooter.appendChild(closeBtn);

    caseModal.hidden = false;
    document.body.classList.add('no-scroll');
    modalClose.focus();
  }

  function closeCaseStudy() {
    if (!caseModal || caseModal.hidden) return;
    caseModal.hidden = true;
    document.body.classList.remove('no-scroll');
    if (lastFocusedEl && typeof lastFocusedEl.focus === 'function') {
      lastFocusedEl.focus();
    }
  }

  document.querySelectorAll('.project-card').forEach((card) => {
    const key = card.dataset.project;
    card.addEventListener('click', () => openCaseStudy(key));
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openCaseStudy(key);
      }
    });
  });

  if (modalClose) {
    modalClose.addEventListener('click', closeCaseStudy);
  }

  if (caseModal) {
    caseModal.addEventListener('click', (e) => {
      if (e.target === caseModal) closeCaseStudy();
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeCaseStudy();
      setDrawerOpen(false);
      return;
    }

    // Keyboard focus trap for open modal or mobile drawer
    if (e.key === 'Tab') {
      let container = null;
      if (caseModal && !caseModal.hidden) {
        container = caseModal.querySelector('.modal-dialog');
      } else if (mobileDrawer && mobileDrawer.classList.contains('is-open')) {
        container = mobileDrawer;
      }
      if (!container) return;

      const focusable = Array.from(
        container.querySelectorAll(
          'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        )
      ).filter((el) => el.offsetParent !== null);

      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  });

  /* ------------------------------------------------------------------------
     12. One-Click Copy to Clipboard
     ------------------------------------------------------------------------ */
  document.querySelectorAll('[data-copy]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const value = btn.dataset.copy;
      const label = btn.dataset.copyLabel || 'Value';
      try {
        await navigator.clipboard.writeText(value);
        showToast(`${label} copied: ${value}`);
      } catch (_) {
        const temp = document.createElement('textarea');
        temp.value = value;
        temp.setAttribute('readonly', '');
        temp.style.position = 'fixed';
        temp.style.opacity = '0';
        document.body.appendChild(temp);
        temp.select();
        document.execCommand('copy');
        document.body.removeChild(temp);
        showToast(`${label} copied: ${value}`);
      }
    });
  });

  /* ------------------------------------------------------------------------
     13. Contact Form Validation & Mailto Composer
     ------------------------------------------------------------------------ */
  const contactForm = document.getElementById('contactForm');
  const formError = document.getElementById('formError');

  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();

      const firstName = contactForm.firstName.value.trim();
      const lastName = contactForm.lastName.value.trim();
      const email = contactForm.email.value.trim();
      const subject = contactForm.subject.value.trim();
      const message = contactForm.message.value.trim();

      const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

      if (!firstName || !email || !subject || !message) {
        formError.textContent = 'Please fill in your name, email address, subject, and message.';
        formError.hidden = false;
        return;
      }

      if (!emailValid) {
        formError.textContent = 'Please enter a valid email address.';
        formError.hidden = false;
        return;
      }

      formError.hidden = true;

      const fullName = [firstName, lastName].filter(Boolean).join(' ');
      const bodyText = `Hi Suraj,\n\n${message}\n\nBest regards,\n${fullName}\n${email}`;
      const mailto = `mailto:surajvirendrasingh@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(bodyText)}`;

      window.location.href = mailto;
      showToast('Opening your email app with the drafted message…');
    });
  }

  /* ------------------------------------------------------------------------
     14. Dynamic Copyright Year
     ------------------------------------------------------------------------ */
  const yearEl = document.getElementById('currentYear');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  /* ------------------------------------------------------------------------
     15. Cursor-Tracking Spotlight Glow on Cards
     ------------------------------------------------------------------------ */
  const hasFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const spotlightCards = document.querySelectorAll(
    '.metric-card, .cap-card, .timeline-card, .project-card, .ring-card, .cert-card'
  );

  if (hasFinePointer && !prefersReducedMotion) {
    spotlightCards.forEach((card) => {
      card.classList.add('spotlight-card');
      card.addEventListener('pointermove', (e) => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty('--mx', `${e.clientX - rect.left}px`);
        card.style.setProperty('--my', `${e.clientY - rect.top}px`);
      });
    });
  }

  /* ------------------------------------------------------------------------
     16. Subtle Portrait Stage Parallax Tilt
     ------------------------------------------------------------------------ */
  const portraitStage = document.querySelector('.portrait-stage');
  if (portraitStage && hasFinePointer && !prefersReducedMotion) {
    portraitStage.addEventListener('pointermove', (e) => {
      const rect = portraitStage.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      portraitStage.style.transform = `perspective(900px) rotateY(${(x * 8).toFixed(2)}deg) rotateX(${(-y * 8).toFixed(2)}deg)`;
    });
    portraitStage.addEventListener('pointerleave', () => {
      portraitStage.style.transform = 'perspective(900px) rotateY(0deg) rotateX(0deg)';
    });
  }

  /* ------------------------------------------------------------------------
     17. Lightweight Hero Constellation Canvas
     ------------------------------------------------------------------------ */
  const heroCanvas = document.getElementById('heroCanvas');
  if (heroCanvas && !prefersReducedMotion) {
    const ctx = heroCanvas.getContext('2d');
    const heroSection = document.getElementById('home');
    let width = 0;
    let height = 0;
    let particles = [];
    let rafId = null;

    function initCanvas() {
      if (!heroSection || !ctx) return;
      const rect = heroSection.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      heroCanvas.width = Math.round(width * dpr);
      heroCanvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = width < 700 ? 22 : 42;
      particles = Array.from({ length: count }, (_, i) => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.35,
        vy: (Math.random() - 0.5) * 0.35,
        r: Math.random() * 1.8 + 1,
        accent: i % 2 === 0,
      }));
    }

    function drawConstellation() {
      if (!ctx) return;
      ctx.clearRect(0, 0, width, height);
      const isLight = document.documentElement.getAttribute('data-theme') === 'light';
      const maxDist = 130;

      for (let i = 0; i < particles.length; i += 1) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;

        if (p.x < 0 || p.x > width) p.vx *= -1;
        if (p.y < 0 || p.y > height) p.vy *= -1;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = p.accent
          ? isLight ? 'rgba(5, 150, 105, 0.35)' : 'rgba(16, 185, 129, 0.48)'
          : isLight ? 'rgba(2, 132, 199, 0.28)' : 'rgba(56, 189, 248, 0.42)';
        ctx.fill();

        for (let j = i + 1; j < particles.length; j += 1) {
          const q = particles[j];
          const dx = p.x - q.x;
          const dy = p.y - q.y;
          const dist = Math.hypot(dx, dy);
          if (dist < maxDist) {
            const alpha = (1 - dist / maxDist) * (isLight ? 0.14 : 0.18);
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.strokeStyle = `rgba(56, 189, 248, ${alpha.toFixed(3)})`;
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }
      }

      rafId = requestAnimationFrame(drawConstellation);
    }

    let heroInView = true;

    function syncCanvasPlayback() {
      const shouldRun = heroInView && !document.hidden;
      if (!shouldRun && rafId) {
        cancelAnimationFrame(rafId);
        rafId = null;
      } else if (shouldRun && !rafId) {
        drawConstellation();
      }
    }

    initCanvas();
    drawConstellation();

    let resizeTimer = null;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(initCanvas, 200);
    });

    document.addEventListener('visibilitychange', syncCanvasPlayback);

    if ('IntersectionObserver' in window && heroSection) {
      const heroObserver = new IntersectionObserver(
        (entries) => {
          heroInView = entries[0].isIntersecting;
          syncCanvasPlayback();
        },
        { threshold: 0.05 }
      );
      heroObserver.observe(heroSection);
    }
  }

  /* ------------------------------------------------------------------------
     18. Smooth Full-Page Auto-Scroll Tour (Toggleable & Respectful)
     ------------------------------------------------------------------------ */
  const autoScrollBtn = document.getElementById('autoScrollBtn');
  const autoScrollLabel = document.getElementById('autoScrollLabel');
  let autoScrolling = false;
  let autoScrollRaf = null;
  let lastAutoTime = 0;
  let virtualScrollY = 0;
  const AUTO_SCROLL_SPEED = 62; // px per second — calm reading pace

  function setAutoScroll(active, message) {
    autoScrolling = active;
    if (autoScrollBtn) {
      autoScrollBtn.classList.toggle('is-playing', active);
      autoScrollBtn.setAttribute('aria-pressed', String(active));
      autoScrollBtn.setAttribute(
        'aria-label',
        active ? 'Pause automatic scrolling tour' : 'Start automatic scrolling tour'
      );
    }
    if (autoScrollLabel) {
      autoScrollLabel.textContent = active ? 'Pause Scroll' : 'Auto Scroll';
    }

    if (active) {
      if (prefersReducedMotion) {
        showToast('Auto Scroll is disabled because Reduced Motion is enabled.');
        setAutoScroll(false);
        return;
      }
      const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      if (window.scrollY >= maxScroll - 4) {
        window.scrollTo({ top: 0, behavior: 'auto' });
      }
      virtualScrollY = window.scrollY;
      lastAutoTime = performance.now();
      showToast(message || 'Auto Scroll started — scroll manually anytime to pause');
      autoScrollRaf = requestAnimationFrame(stepAutoScroll);
    } else {
      if (autoScrollRaf) {
        cancelAnimationFrame(autoScrollRaf);
        autoScrollRaf = null;
      }
      if (message) {
        showToast(message);
      }
    }
  }

  function stepAutoScroll(now) {
    if (!autoScrolling) return;
    const dt = Math.min((now - lastAutoTime) / 1000, 0.1);
    lastAutoTime = now;

    const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    virtualScrollY = Math.min(virtualScrollY + AUTO_SCROLL_SPEED * dt, maxScroll);
    window.scrollTo({ top: virtualScrollY, behavior: 'instant' });

    if (virtualScrollY >= maxScroll - 1) {
      setAutoScroll(false, 'Reached the end — click Auto Scroll to replay');
      return;
    }

    autoScrollRaf = requestAnimationFrame(stepAutoScroll);
  }

  if (autoScrollBtn) {
    autoScrollBtn.addEventListener('click', () => {
      if (autoScrolling) {
        setAutoScroll(false, 'Auto Scroll paused');
      } else {
        setAutoScroll(true);
      }
    });
  }

  // Respect user input: pause automatically on manual scroll, touch, or key navigation
  const pauseOnUserInput = () => {
    if (autoScrolling) {
      setAutoScroll(false, 'Auto Scroll paused for manual control');
    }
  };

  window.addEventListener('wheel', pauseOnUserInput, { passive: true });
  window.addEventListener('touchmove', pauseOnUserInput, { passive: true });
  window.addEventListener('keydown', (e) => {
    if (['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '].includes(e.key)) {
      if (e.target && ['INPUT', 'TEXTAREA'].includes(e.target.tagName)) return;
      pauseOnUserInput();
    }
  });
})();
