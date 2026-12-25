/* ==========================================================================
   Northbridge Digital — Accessible Vanilla JavaScript
   Features:
   - Sticky header shadow state
   - Accessible mobile Navigation Drawer (focus trap, Escape, scroll lock)
   - Interactive Image Carousel (controls, dots, keyboard, swipe, pause/play)
   - Interactive FAQ Accordion (keyboard nav, expand/collapse all)
   - Portfolio Category Filters & Native <dialog> Case Study Modal
   - Accessible Contact Form & Newsletter Validation + Toast Notifications
   ========================================================================== */

(function () {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const FOCUSABLE_SELECTOR = [
    'a[href]',
    'button:not([disabled])',
    'input:not([disabled]):not([type="hidden"])',
    'select:not([disabled])',
    'textarea:not([disabled])',
    '[tabindex]:not([tabindex="-1"])'
  ].join(', ');

  /* ------------------------------------------------------------------------
     1. Toast Notification System
     ------------------------------------------------------------------------ */
  let toastTimer = null;

  function showToast(title, message, variant) {
    let toast = document.getElementById('global-toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'global-toast';
      toast.className = 'toast';
      toast.setAttribute('role', variant === 'error' ? 'alert' : 'status');
      toast.setAttribute('aria-live', variant === 'error' ? 'assertive' : 'polite');
      toast.setAttribute('aria-atomic', 'true');
      toast.innerHTML =
        '<div class="toast__body">' +
          '<span class="toast__title"></span>' +
          '<span class="toast__message"></span>' +
        '</div>' +
        '<button type="button" class="toast__close" aria-label="Dismiss notification">' +
          '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">' +
            '<path d="M18 6L6 18M6 6l12 12"/>' +
          '</svg>' +
        '</button>';
      document.body.appendChild(toast);

      toast.querySelector('.toast__close').addEventListener('click', hideToast);
      toast.addEventListener('mouseenter', function () {
        if (toastTimer) clearTimeout(toastTimer);
      });
      toast.addEventListener('mouseleave', scheduleToastHide);
    }

    toast.classList.toggle('toast--error', variant === 'error');
    toast.setAttribute('role', variant === 'error' ? 'alert' : 'status');
    toast.setAttribute('aria-live', variant === 'error' ? 'assertive' : 'polite');
    toast.querySelector('.toast__title').textContent = title;
    toast.querySelector('.toast__message').textContent = message;

    requestAnimationFrame(function () {
      toast.classList.add('is-visible');
    });

    scheduleToastHide();
  }

  function scheduleToastHide() {
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(hideToast, 6500);
  }

  function hideToast() {
    const toast = document.getElementById('global-toast');
    if (toast) toast.classList.remove('is-visible');
    if (toastTimer) {
      clearTimeout(toastTimer);
      toastTimer = null;
    }
  }

  /* ------------------------------------------------------------------------
     2. Sticky Header Scroll State & Copyright Year
     ------------------------------------------------------------------------ */
  function initChrome() {
    const header = document.querySelector('.site-header');
    if (header) {
      const updateHeader = function () {
        header.classList.toggle('is-scrolled', window.scrollY > 8);
      };
      updateHeader();
      window.addEventListener('scroll', updateHeader, { passive: true });
    }

    document.querySelectorAll('[data-current-year]').forEach(function (el) {
      el.textContent = String(new Date().getFullYear());
    });
  }

  /* ------------------------------------------------------------------------
     3. Accessible Mobile Navigation Drawer
     ------------------------------------------------------------------------ */
  function initDrawer() {
    const trigger = document.querySelector('[data-drawer-open]');
    const drawer = document.getElementById('nav-drawer');
    const backdrop = document.getElementById('drawer-backdrop');
    if (!trigger || !drawer || !backdrop) return;

    const closeBtn = drawer.querySelector('[data-drawer-close]');
    const desktopMedia = window.matchMedia('(min-width: 1024px)');
    let isOpen = false;
    let lastFocused = null;

    function setClosedState() {
      drawer.setAttribute('aria-hidden', 'true');
      drawer.setAttribute('inert', '');
      backdrop.setAttribute('aria-hidden', 'true');
      trigger.setAttribute('aria-expanded', 'false');
    }

    setClosedState();

    function getFocusables() {
      return Array.prototype.slice
        .call(drawer.querySelectorAll(FOCUSABLE_SELECTOR))
        .filter(function (el) {
          return el.offsetParent !== null;
        });
    }

    function openDrawer() {
      if (isOpen) return;
      isOpen = true;
      lastFocused = document.activeElement;
      drawer.removeAttribute('inert');
      drawer.setAttribute('aria-hidden', 'false');
      backdrop.setAttribute('aria-hidden', 'false');
      trigger.setAttribute('aria-expanded', 'true');
      drawer.classList.add('is-open');
      backdrop.classList.add('is-open');
      document.body.classList.add('drawer-open');

      requestAnimationFrame(function () {
        if (closeBtn) closeBtn.focus();
      });
    }

    function closeDrawer(restoreFocus) {
      if (!isOpen) return;
      isOpen = false;
      drawer.classList.remove('is-open');
      backdrop.classList.remove('is-open');
      document.body.classList.remove('drawer-open');
      setClosedState();

      if (restoreFocus !== false && lastFocused && typeof lastFocused.focus === 'function') {
        lastFocused.focus();
      }
    }

    trigger.addEventListener('click', openDrawer);
    if (closeBtn) closeBtn.addEventListener('click', function () { closeDrawer(true); });
    backdrop.addEventListener('click', function () { closeDrawer(true); });

    drawer.addEventListener('click', function (event) {
      if (event.target.closest('a')) {
        closeDrawer(false);
      }
    });

    document.addEventListener('keydown', function (event) {
      if (!isOpen) return;

      if (event.key === 'Escape') {
        event.preventDefault();
        closeDrawer(true);
        return;
      }

      if (event.key === 'Tab') {
        const focusables = getFocusables();
        if (!focusables.length) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];

        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    });

    const handleBreakpointChange = function (e) {
      if (e.matches && isOpen) {
        closeDrawer(false);
      }
    };

    if (typeof desktopMedia.addEventListener === 'function') {
      desktopMedia.addEventListener('change', handleBreakpointChange);
    }
  }

  /* ------------------------------------------------------------------------
     4. Interactive Image Slider / Carousel
     ------------------------------------------------------------------------ */
  function initCarousels() {
    document.querySelectorAll('[data-carousel]').forEach(function (carousel) {
      const track = carousel.querySelector('.carousel__track');
      const viewport = carousel.querySelector('.carousel__viewport');
      const slides = Array.prototype.slice.call(carousel.querySelectorAll('.carousel__slide'));
      const prevBtn = carousel.querySelector('[data-carousel-prev]');
      const nextBtn = carousel.querySelector('[data-carousel-next]');
      const pauseBtn = carousel.querySelector('[data-carousel-pause]');
      const dots = Array.prototype.slice.call(carousel.querySelectorAll('.carousel__dot'));
      const counter = carousel.querySelector('[data-carousel-counter]');
      const liveRegion = carousel.querySelector('[data-carousel-live]');

      if (!track || slides.length < 2) return;

      const intervalMs = Number(carousel.getAttribute('data-interval')) || 6500;
      let currentIndex = 0;
      let userPaused = prefersReducedMotion.matches;
      let isHovering = false;
      let hasFocusInside = false;
      let autoTimer = null;

      function updateSlides(index, announce) {
        currentIndex = (index + slides.length) % slides.length;
        track.style.transform = 'translateX(-' + currentIndex * 100 + '%)';

        slides.forEach(function (slide, idx) {
          const active = idx === currentIndex;
          slide.setAttribute('aria-hidden', active ? 'false' : 'true');
          if (active) {
            slide.removeAttribute('inert');
          } else {
            slide.setAttribute('inert', '');
          }
        });

        dots.forEach(function (dot, idx) {
          const active = idx === currentIndex;
          dot.setAttribute('aria-selected', active ? 'true' : 'false');
          dot.setAttribute('tabindex', active ? '0' : '-1');
        });

        if (counter) {
          counter.textContent = (currentIndex + 1) + ' / ' + slides.length;
        }

        if (announce && liveRegion) {
          const titleEl = slides[currentIndex].querySelector('h3');
          const title = titleEl ? titleEl.textContent.trim() : '';
          liveRegion.textContent = 'Slide ' + (currentIndex + 1) + ' of ' + slides.length + (title ? ': ' + title : '');
        }
      }

      function updatePauseButton() {
        if (!pauseBtn) return;
        pauseBtn.setAttribute('aria-pressed', userPaused ? 'true' : 'false');
        const label = pauseBtn.querySelector('[data-pause-label]');
        if (label) {
          label.textContent = userPaused ? 'Play' : 'Pause';
        }
        pauseBtn.setAttribute(
          'aria-label',
          userPaused ? 'Resume automatic slideshow' : 'Pause automatic slideshow'
        );
      }

      function stopTimer() {
        if (autoTimer) {
          clearInterval(autoTimer);
          autoTimer = null;
        }
      }

      function startTimer() {
        stopTimer();
        if (userPaused || isHovering || hasFocusInside || document.hidden) return;
        autoTimer = setInterval(function () {
          updateSlides(currentIndex + 1, false);
        }, intervalMs);
      }

      if (prevBtn) {
        prevBtn.addEventListener('click', function () {
          updateSlides(currentIndex - 1, true);
          startTimer();
        });
      }

      if (nextBtn) {
        nextBtn.addEventListener('click', function () {
          updateSlides(currentIndex + 1, true);
          startTimer();
        });
      }

      if (pauseBtn) {
        pauseBtn.addEventListener('click', function () {
          userPaused = !userPaused;
          updatePauseButton();
          if (userPaused) {
            stopTimer();
          } else {
            startTimer();
          }
        });
      }

      dots.forEach(function (dot, idx) {
        dot.addEventListener('click', function () {
          updateSlides(idx, true);
          startTimer();
        });

        dot.addEventListener('keydown', function (event) {
          let targetIdx = null;
          if (event.key === 'ArrowRight') targetIdx = (idx + 1) % dots.length;
          if (event.key === 'ArrowLeft') targetIdx = (idx - 1 + dots.length) % dots.length;
          if (event.key === 'Home') targetIdx = 0;
          if (event.key === 'End') targetIdx = dots.length - 1;
          if (targetIdx !== null) {
            event.preventDefault();
            updateSlides(targetIdx, true);
            dots[targetIdx].focus();
            startTimer();
          }
        });
      });

      carousel.addEventListener('keydown', function (event) {
        if (event.target.classList.contains('carousel__dot')) return;
        if (event.key === 'ArrowRight') {
          event.preventDefault();
          updateSlides(currentIndex + 1, true);
          startTimer();
        } else if (event.key === 'ArrowLeft') {
          event.preventDefault();
          updateSlides(currentIndex - 1, true);
          startTimer();
        }
      });

      carousel.addEventListener('mouseenter', function () {
        isHovering = true;
        stopTimer();
      });

      carousel.addEventListener('mouseleave', function () {
        isHovering = false;
        startTimer();
      });

      carousel.addEventListener('focusin', function () {
        hasFocusInside = true;
        stopTimer();
      });

      carousel.addEventListener('focusout', function (event) {
        if (!carousel.contains(event.relatedTarget)) {
          hasFocusInside = false;
          startTimer();
        }
      });

      document.addEventListener('visibilitychange', function () {
        if (document.hidden) {
          stopTimer();
        } else {
          startTimer();
        }
      });

      // Touch / pointer swipe support
      if (viewport) {
        let startX = 0;
        let startY = 0;
        let dragging = false;

        viewport.addEventListener('pointerdown', function (event) {
          if (event.pointerType === 'mouse' && event.button !== 0) return;
          startX = event.clientX;
          startY = event.clientY;
          dragging = true;
        });

        viewport.addEventListener('pointerup', function (event) {
          if (!dragging) return;
          dragging = false;
          const dx = event.clientX - startX;
          const dy = event.clientY - startY;
          if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.2) {
            updateSlides(dx < 0 ? currentIndex + 1 : currentIndex - 1, true);
            startTimer();
          }
        });

        viewport.addEventListener('pointercancel', function () {
          dragging = false;
        });
      }

      if (typeof prefersReducedMotion.addEventListener === 'function') {
        prefersReducedMotion.addEventListener('change', function (e) {
          if (e.matches) {
            userPaused = true;
            updatePauseButton();
            stopTimer();
          }
        });
      }

      updateSlides(0, false);
      updatePauseButton();
      startTimer();
    });
  }

  /* ------------------------------------------------------------------------
     5. Interactive FAQ Accordion
     ------------------------------------------------------------------------ */
  function initAccordions() {
    document.querySelectorAll('[data-accordion]').forEach(function (accordion) {
      const triggers = Array.prototype.slice.call(accordion.querySelectorAll('.accordion__trigger'));
      if (!triggers.length) return;

      const toggleAllBtn = document.querySelector('[data-accordion-toggle-all="' + accordion.id + '"]');

      function setExpanded(trigger, expand) {
        const panelId = trigger.getAttribute('aria-controls');
        const panel = panelId ? document.getElementById(panelId) : null;
        trigger.setAttribute('aria-expanded', expand ? 'true' : 'false');
        if (panel) {
          panel.classList.toggle('is-open', expand);
          panel.setAttribute('aria-hidden', expand ? 'false' : 'true');
          if (expand) {
            panel.removeAttribute('inert');
          } else {
            panel.setAttribute('inert', '');
          }
        }
      }

      function syncToggleAllLabel() {
        if (!toggleAllBtn) return;
        const allOpen = triggers.every(function (t) {
          return t.getAttribute('aria-expanded') === 'true';
        });
        toggleAllBtn.textContent = allOpen ? 'Collapse all answers' : 'Expand all answers';
        toggleAllBtn.setAttribute('aria-expanded', allOpen ? 'true' : 'false');
      }

      triggers.forEach(function (trigger, idx) {
        const initialOpen = trigger.getAttribute('aria-expanded') === 'true';
        setExpanded(trigger, initialOpen);

        trigger.addEventListener('click', function () {
          const isOpen = trigger.getAttribute('aria-expanded') === 'true';
          setExpanded(trigger, !isOpen);
          syncToggleAllLabel();
        });

        trigger.addEventListener('keydown', function (event) {
          let targetIdx = null;
          if (event.key === 'ArrowDown') targetIdx = (idx + 1) % triggers.length;
          if (event.key === 'ArrowUp') targetIdx = (idx - 1 + triggers.length) % triggers.length;
          if (event.key === 'Home') targetIdx = 0;
          if (event.key === 'End') targetIdx = triggers.length - 1;
          if (targetIdx !== null) {
            event.preventDefault();
            triggers[targetIdx].focus();
          }
        });
      });

      if (toggleAllBtn) {
        toggleAllBtn.addEventListener('click', function () {
          const shouldExpand = triggers.some(function (t) {
            return t.getAttribute('aria-expanded') !== 'true';
          });
          triggers.forEach(function (t) {
            setExpanded(t, shouldExpand);
          });
          syncToggleAllLabel();
        });
      }

      syncToggleAllLabel();
    });
  }

  /* ------------------------------------------------------------------------
     6. Portfolio Filters & Accessible Case Study Modal
     ------------------------------------------------------------------------ */
  const CASE_STUDIES = {
    'meridian-cloud': {
      category: 'Cloud & Data',
      client: 'Great Lakes Clearing Corp.',
      title: 'Zero-downtime multi-region cloud migration',
      image: 'assets/images/slide-cloud.jpg',
      alt: 'Two software architects reviewing infrastructure plans inside a modern glass conference room',
      challenge: 'Legacy on-premise clearing systems experienced peak-hour bottlenecks and 14-hour recovery windows across three regional hubs, creating regulatory risk and delaying partner onboarding.',
      solution: 'We engineered an active-active Kubernetes platform with automated infrastructure-as-code, phased traffic shadowing, and observable failover drills executed across live business quarters.',
      metrics: [
        { value: '99.99%', label: 'Sustained uptime' },
        { value: '41%', label: 'Lower compute spend' },
        { value: '12 min', label: 'Recovery time objective' }
      ]
    },
    'alder-fintech': {
      category: 'Product Engineering',
      client: 'Alder Commercial Bank',
      title: 'Unified treasury portal for mid-market CFOs',
      image: 'assets/images/slide-fintech.jpg',
      alt: 'Overhead desk view with a laptop, architectural sketchbook, and ceramic cup in morning daylight',
      challenge: 'Corporate treasury teams juggled four disconnected legacy portals to manage liquidity, approvals, and FX hedges—resulting in high support call volume and slow onboarding.',
      solution: 'Northbridge designed and built an accessible WCAG 2.1 AA React & TypeScript portal backed by event-driven APIs, role-based approval workflows, and real-time cash forecasting.',
      metrics: [
        { value: '3.2x', label: 'Faster client onboarding' },
        { value: '-54%', label: 'Support ticket volume' },
        { value: 'AA', label: 'Verified accessibility' }
      ]
    },
    'harbor-logistics': {
      category: 'Cloud & Data',
      client: 'Harborline Maritime Freight',
      title: 'Real-time vessel routing & emissions telemetry',
      image: 'assets/images/slide-logistics.jpg',
      alt: 'Sunlit glass operations center overlooking a structured container port at golden hour',
      challenge: 'Dispatchers lacked unified visibility into port congestion, vessel fuel burn, and customs delays, leading to costly idle time across 18 international terminals.',
      solution: 'We built a streaming telemetry pipeline aggregating AIS, weather, and berth scheduling data into a responsive dispatch workbench with predictive delay alerts.',
      metrics: [
        { value: '18%', label: 'Reduction in idle fuel' },
        { value: '18', label: 'Global ports integrated' },
        { value: '2.4s', label: 'End-to-end data latency' }
      ]
    },
    'caldera-health': {
      category: 'Strategy & UX',
      client: 'Caldera Diagnostics Network',
      title: 'Accessible clinician reporting & lab intake system',
      image: 'assets/images/case-healthcare.jpg',
      alt: 'Bright minimalist clinical diagnostic workspace with glass partitions and laboratory instruments',
      challenge: 'Over 1,400 outpatient clinicians relied on dense, non-responsive PDF forms and keyboard-hostile workflows that slowed lab result triage across regional clinics.',
      solution: 'Through contextual inquiry with nurses and physicians, we re-architected intake journeys into a mobile-ready, screen-reader-tested web application with clear severity hierarchy.',
      metrics: [
        { value: '38%', label: 'Faster lab triage' },
        { value: '96%', label: 'Clinician satisfaction' },
        { value: '100%', label: 'Keyboard operable' }
      ]
    },
    'northstar-workplace': {
      category: 'Strategy & UX',
      client: 'Northstar Property Group',
      title: 'Design system unifying 12 commercial tenant apps',
      image: 'assets/images/hero-office.jpg',
      alt: 'Consultants collaborating around an oak table with natural daylight and architectural views',
      challenge: 'Acquired regional portals shipped inconsistent navigation, inaccessible color contrast, and duplicated UI code that stalled feature velocity.',
      solution: 'We audited 12 properties and delivered a token-based accessible component library, Figma kit, and governance playbook adopted by 7 internal product squads.',
      metrics: [
        { value: '12', label: 'Apps unified' },
        { value: '45%', label: 'Faster UI delivery' },
        { value: '62', label: 'WCAG AA components' }
      ]
    },
    'kestrel-campus': {
      category: 'Product Engineering',
      client: 'Kestrel Energy Grid',
      title: 'Field engineer inspection app for remote substations',
      image: 'assets/images/case-energy-grid.svg',
      alt: 'Architectural network schematic showing interconnected regional energy substations',
      challenge: 'Grid technicians working in low-connectivity rural stations depended on paper clipboards and manual evening data entry, causing audit delays.',
      solution: 'We engineered an offline-first progressive web application with conflict-safe syncing, high-contrast outdoor readability, and structured safety checklists.',
      metrics: [
        { value: '6.5 hrs', label: 'Saved per tech weekly' },
        { value: '100%', label: 'Offline sync reliability' },
        { value: '420+', label: 'Substations covered' }
      ]
    }
  };

  function initPortfolio() {
    const filterButtons = Array.prototype.slice.call(document.querySelectorAll('[data-filter]'));
    const cards = Array.prototype.slice.call(document.querySelectorAll('[data-category]'));
    const status = document.querySelector('[data-filter-status]');

    if (filterButtons.length && cards.length) {
      filterButtons.forEach(function (btn) {
        btn.addEventListener('click', function () {
          const filter = btn.getAttribute('data-filter');
          filterButtons.forEach(function (b) {
            b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
          });

          let visibleCount = 0;
          cards.forEach(function (card) {
            const match = filter === 'all' || card.getAttribute('data-category') === filter;
            card.hidden = !match;
            if (match) visibleCount += 1;
          });

          if (status) {
            status.textContent =
              'Showing ' + visibleCount + ' of ' + cards.length +
              (filter === 'all' ? ' case studies' : ' case studies in ' + btn.textContent.trim());
          }
        });
      });
    }

    // Accessible <dialog> Modal for Case Studies
    const dialog = document.getElementById('case-dialog');
    if (!dialog) return;

    const closeBtn = dialog.querySelector('[data-dialog-close]');
    const titleEl = dialog.querySelector('[data-dialog-title]');
    const categoryEl = dialog.querySelector('[data-dialog-category]');
    const clientEl = dialog.querySelector('[data-dialog-client]');
    const imgEl = dialog.querySelector('[data-dialog-image]');
    const challengeEl = dialog.querySelector('[data-dialog-challenge]');
    const solutionEl = dialog.querySelector('[data-dialog-solution]');
    const metricsEl = dialog.querySelector('[data-dialog-metrics]');
    let lastTrigger = null;

    function openCaseDialog(id, trigger) {
      const data = CASE_STUDIES[id];
      if (!data) return;
      lastTrigger = trigger;

      titleEl.textContent = data.title;
      categoryEl.textContent = data.category;
      clientEl.textContent = data.client;
      imgEl.src = data.image;
      imgEl.alt = data.alt;
      challengeEl.textContent = data.challenge;
      solutionEl.textContent = data.solution;

      metricsEl.innerHTML = data.metrics
        .map(function (m) {
          return (
            '<div>' +
              '<div class="case-dialog__metric-value">' + m.value + '</div>' +
              '<div class="case-dialog__metric-label">' + m.label + '</div>' +
            '</div>'
          );
        })
        .join('');

      document.body.classList.add('modal-open');
      if (typeof dialog.showModal === 'function') {
        dialog.showModal();
      } else {
        dialog.setAttribute('open', '');
      }
    }

    document.querySelectorAll('[data-case-id]').forEach(function (trigger) {
      trigger.addEventListener('click', function () {
        openCaseDialog(trigger.getAttribute('data-case-id'), trigger);
      });
    });

    if (closeBtn) {
      closeBtn.addEventListener('click', function () {
        dialog.close();
      });
    }

    dialog.addEventListener('click', function (event) {
      if (event.target === dialog) {
        dialog.close();
      }
    });

    dialog.addEventListener('close', function () {
      document.body.classList.remove('modal-open');
      if (lastTrigger && typeof lastTrigger.focus === 'function') {
        lastTrigger.focus();
      }
    });
  }

  /* ------------------------------------------------------------------------
     7. Accessible Contact Form Validation & Submission
     ------------------------------------------------------------------------ */
  function initContactForm() {
    const form = document.getElementById('contact-form');
    if (!form) return;

    const summary = document.getElementById('form-error-summary');
    const summaryList = document.getElementById('form-error-list');
    const successBanner = document.getElementById('form-success-banner');
    const submitBtn = form.querySelector('button[type="submit"]');
    const messageField = document.getElementById('contact-message');
    const charCounter = document.getElementById('message-counter');
    const maxChars = messageField ? Number(messageField.getAttribute('maxlength')) || 1200 : 1200;

    if (messageField && charCounter) {
      const updateCount = function () {
        const len = messageField.value.length;
        charCounter.textContent = len + ' / ' + maxChars + ' characters';
      };
      updateCount();
      messageField.addEventListener('input', updateCount);
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

    const validators = {
      'contact-name': function () {
        const val = form.elements['fullName'].value.trim();
        if (!val) return 'Enter your full name.';
        if (val.length < 2) return 'Full name must be at least 2 characters.';
        return '';
      },
      'contact-email': function () {
        const val = form.elements['email'].value.trim();
        if (!val) return 'Enter your work email address.';
        if (!emailRegex.test(val)) return 'Enter a valid email address (for example, name@company.com).';
        return '';
      },
      'contact-company': function () {
        const val = form.elements['company'].value.trim();
        if (val && val.length < 2) return 'Company name must be at least 2 characters, or leave blank.';
        return '';
      },
      'contact-service': function () {
        if (!form.elements['service'].value) return 'Select a primary area of interest.';
        return '';
      },
      'timeline-group': function () {
        const checked = form.querySelector('input[name="timeline"]:checked');
        if (!checked) return 'Select an estimated project timeline.';
        return '';
      },
      'contact-message': function () {
        const val = form.elements['message'].value.trim();
        if (!val) return 'Share a brief summary of your project or inquiry.';
        if (val.length < 20) return 'Please provide at least 20 characters so we can route your inquiry properly.';
        return '';
      },
      'contact-consent': function () {
        if (!form.elements['consent'].checked) return 'Confirm that we may respond to your inquiry.';
        return '';
      }
    };

    const fieldTargets = {
      'contact-name': 'contact-name',
      'contact-email': 'contact-email',
      'contact-company': 'contact-company',
      'contact-service': 'contact-service',
      'timeline-group': 'timeline-immediate',
      'contact-message': 'contact-message',
      'contact-consent': 'contact-consent'
    };

    function setFieldError(key, errorMsg) {
      const errorEl = document.getElementById(key + '-error');
      const control = document.getElementById(fieldTargets[key]);

      if (errorEl) {
        errorEl.textContent = errorMsg;
        errorEl.hidden = !errorMsg;
      }

      if (control && key !== 'timeline-group') {
        if (errorMsg) {
          control.setAttribute('aria-invalid', 'true');
        } else {
          control.removeAttribute('aria-invalid');
        }
      }

      if (key === 'timeline-group') {
        const group = document.getElementById('timeline-group');
        if (group) {
          if (errorMsg) {
            group.setAttribute('aria-invalid', 'true');
          } else {
            group.removeAttribute('aria-invalid');
          }
        }
      }
    }

    // Validate individual fields on blur for immediate helpful feedback
    Object.keys(validators).forEach(function (key) {
      if (key === 'timeline-group') {
        form.querySelectorAll('input[name="timeline"]').forEach(function (radio) {
          radio.addEventListener('change', function () {
            setFieldError(key, validators[key]());
          });
        });
        return;
      }

      const control = document.getElementById(key);
      if (!control) return;

      const eventName = control.type === 'checkbox' || control.tagName === 'SELECT' ? 'change' : 'blur';
      control.addEventListener(eventName, function () {
        setFieldError(key, validators[key]());
      });

      control.addEventListener('input', function () {
        if (control.getAttribute('aria-invalid') === 'true') {
          const msg = validators[key]();
          if (!msg) setFieldError(key, '');
        }
      });
    });

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      if (successBanner) successBanner.hidden = true;

      const errors = [];
      Object.keys(validators).forEach(function (key) {
        const msg = validators[key]();
        setFieldError(key, msg);
        if (msg) {
          errors.push({ key: key, targetId: fieldTargets[key], message: msg });
        }
      });

      if (errors.length > 0) {
        if (summary && summaryList) {
          summaryList.innerHTML = errors
            .map(function (err) {
              return '<li><a href="#' + err.targetId + '">' + err.message + '</a></li>';
            })
            .join('');
          summary.hidden = false;
          summary.focus();
        }

        showToast(
          'Please review your form',
          errors.length + (errors.length === 1 ? ' field needs attention.' : ' fields need attention.'),
          'error'
        );
        return;
      }

      if (summary) summary.hidden = true;

      // Capture sender name before reset for personalized confirmation
      const senderName = form.elements['fullName'].value.trim();
      const serviceLabel = form.elements['service'].selectedOptions[0].textContent;

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Sending inquiry…';
      }

      // Simulated asynchronous submission (demo portal — no external transmission)
      setTimeout(function () {
        form.reset();
        if (charCounter) charCounter.textContent = '0 / ' + maxChars + ' characters';
        Object.keys(validators).forEach(function (key) {
          setFieldError(key, '');
        });

        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = 'Send inquiry';
        }

        if (successBanner) {
          const detail = successBanner.querySelector('[data-success-detail]');
          if (detail) {
            detail.textContent =
              'Thank you, ' + senderName + '. Your inquiry regarding ' + serviceLabel +
              ' has been recorded in this demo portal. Our advisory desk responds within one business day.';
          }
          successBanner.hidden = false;
          successBanner.focus();
        }

        showToast(
          'Inquiry received',
          'Thank you, ' + senderName + '. We have recorded your message.',
          'success'
        );
      }, 450);
    });
  }

  /* ------------------------------------------------------------------------
     8. Footer Newsletter Signup Validation
     ------------------------------------------------------------------------ */
  function initNewsletter() {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

    document.querySelectorAll('[data-newsletter-form]').forEach(function (form) {
      const input = form.querySelector('input[type="email"]');
      const feedback = form.querySelector('.newsletter-feedback');
      if (!input || !feedback) return;

      form.addEventListener('submit', function (event) {
        event.preventDefault();
        const val = input.value.trim();

        if (!val || !emailRegex.test(val)) {
          input.setAttribute('aria-invalid', 'true');
          feedback.textContent = 'Please enter a valid work email address.';
          feedback.className = 'newsletter-feedback newsletter-feedback--error';
          input.focus();
          return;
        }

        input.removeAttribute('aria-invalid');
        input.value = '';
        feedback.textContent = 'Subscribed. Quarterly briefings will be sent to ' + val + ' (demo).';
        feedback.className = 'newsletter-feedback newsletter-feedback--success';
        showToast('Subscribed to briefings', 'Confirmation recorded for ' + val + '.', 'success');
      });
    });
  }

  /* ------------------------------------------------------------------------
     Initialize All Components
     ------------------------------------------------------------------------ */
  document.addEventListener('DOMContentLoaded', function () {
    initChrome();
    initDrawer();
    initCarousels();
    initAccordions();
    initPortfolio();
    initContactForm();
    initNewsletter();
  });
})();
