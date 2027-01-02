(function () {
  const styleEl = document.createElement('style');
  styleEl.textContent = `
    .qs-exp-backdrop {
      position: fixed;
      inset: 0;
      background: rgba(0, 0, 0, 0.65);
      backdrop-filter: blur(2px);
      z-index: 99999;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 16px;
      animation: qsExpFadeIn 0.25s ease;
    }
    @keyframes qsExpFadeIn {
      from { opacity: 0; }
      to { opacity: 1; }
    }
    .qs-exp-card {
      background: var(--card-bg, #FFFFFF);
      color: var(--text-main, #0E2B23);
      border: 1px solid var(--card-border, rgba(13, 58, 47, 0.12));
      border-radius: 20px;
      width: 100%;
      max-width: 350px;
      max-height: 90vh;
      display: flex;
      flex-direction: column;
      box-shadow: 0 10px 30px rgba(0,0,0,0.3);
      overflow: hidden;
      animation: qsExpZoomIn 0.25s cubic-bezier(0.16, 1, 0.3, 1);
    }
    @media (min-width: 768px) {
      .qs-exp-card {
        max-width: 460px;
      }
    }
    @keyframes qsExpZoomIn {
      from { opacity: 0; transform: scale(0.95); }
      to { opacity: 1; transform: scale(1); }
    }
    .qs-exp-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 16px 20px;
      border-bottom: 1px solid var(--card-border, rgba(13, 58, 47, 0.08));
    }
    .qs-exp-title {
      margin: 0;
      font-size: 16px;
      font-weight: 700;
      letter-spacing: -0.01em;
    }
    .qs-exp-close {
      width: 36px;
      height: 36px;
      border-radius: 10px;
      border: 1px solid var(--input-border, #D5E6DF);
      background: var(--secondary-btn-bg, #EFF9F5);
      color: var(--text-main, #0E2B23);
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      font-size: 18px;
    }
    .qs-exp-close:hover {
      background: var(--secondary-btn-hover, #D6F6E9);
    }
    .qs-exp-body {
      padding: 16px 20px;
      overflow-y: auto;
      display: flex;
      flex-direction: column;
      gap: 14px;
      flex: 1;
    }
    .qs-exp-chips {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
      font-family: monospace;
      font-size: 13px;
    }
    .qs-exp-chip {
      padding: 4px 8px;
      border-radius: 6px;
      border: 1px solid var(--input-border, #D5E6DF);
      background: var(--secondary-btn-bg, #EFF9F5);
      color: var(--text-muted, #647871);
      cursor: pointer;
      transition: all 0.2s ease;
    }
    .qs-exp-chip.is-active {
      background: var(--primary-btn-bg, #0D3A2F);
      color: var(--primary-btn-text, #FFFFFF);
      border-color: var(--primary-btn-bg, #0D3A2F);
      font-weight: bold;
    }
    .qs-exp-drawing {
      width: 100%;
      background: #FFFFFF;
      border: 1px solid var(--input-border, #D5E6DF);
      border-radius: 12px;
      padding: 8px;
      display: flex;
      justify-content: center;
      align-items: center;
    }
    .qs-exp-drawing svg {
      max-height: 180px;
      width: auto;
      height: auto;
      display: block;
      shape-rendering: geometricPrecision;
    }
    .qs-exp-step-title {
      margin: 0;
      font-size: 15px;
      font-weight: 700;
    }
    .qs-exp-step-text {
      margin: 0;
      font-size: 14px;
      line-height: 1.45;
      color: var(--text-main, #0E2B23);
    }
    .qs-exp-pills {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
    }
    .qs-exp-pill {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 3px 8px;
      border-radius: 6px;
      background: var(--mint-tint, #EFF9F5);
      border: 1px solid var(--input-border, #D5E6DF);
      font-size: 12px;
    }
    .qs-exp-pill-code {
      font-family: monospace;
      font-weight: bold;
      color: var(--text-accent, #0D3A2F);
    }
    .qs-exp-pill-meaning {
      color: var(--text-muted, #647871);
    }
    .qs-exp-footer {
      padding: 12px 20px;
      border-top: 1px solid var(--card-border, rgba(13, 58, 47, 0.08));
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      background: var(--card-bg, #FFFFFF);
    }
    .qs-exp-dots {
      display: flex;
      gap: 6px;
      align-items: center;
    }
    .qs-exp-dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: var(--input-border, #D5E6DF);
      cursor: pointer;
      border: none;
      padding: 0;
      transition: transform 0.2s, background 0.2s;
    }
    .qs-exp-dot.is-active {
      background: var(--primary-btn-bg, #0D3A2F);
      transform: scale(1.2);
    }
    .qs-exp-nav-btns {
      display: flex;
      gap: 8px;
    }
    .qs-exp-btn {
      min-height: 38px;
      padding: 6px 14px;
      border-radius: 10px;
      border: 1px solid var(--input-border, #D5E6DF);
      background: var(--secondary-btn-bg, #EFF9F5);
      color: var(--secondary-btn-text, #0D3A2F);
      font-size: 13px;
      font-weight: 700;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 6px;
    }
    .qs-exp-btn:hover {
      background: var(--secondary-btn-hover, #D6F6E9);
    }
    .qs-exp-btn-primary {
      background: var(--primary-btn-bg, #0D3A2F);
      color: var(--primary-btn-text, #FFFFFF);
      border: none;
    }
    .qs-exp-btn-primary:hover {
      background: var(--primary-btn-hover, #144D3F);
    }
    .qs-exp-trigger-btn {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      min-height: 36px;
      padding: 6px 14px;
      border-radius: 12px;
      border: 1px solid var(--input-border, #D5E6DF);
      background: var(--secondary-btn-bg, #EFF9F5);
      color: var(--secondary-btn-text, #0D3A2F);
      font-size: 13px;
      font-weight: 700;
      cursor: pointer;
      transition: background 0.2s;
    }
    .qs-exp-trigger-btn:hover {
      background: var(--secondary-btn-hover, #D6F6E9);
    }

    .qs-exp-drawing [data-part] {
      transition: opacity 0.3s ease, filter 0.3s ease, stroke 0.3s ease, fill 0.3s ease;
    }
    .qs-exp-dimmed {
      opacity: 0.35 !important;
    }
    .qs-exp-glowing {
      filter: drop-shadow(0 0 6px var(--mint-accent, #6FE3BA)) drop-shadow(0 0 12px var(--mint-accent, #6FE3BA)) !important;
      stroke: var(--mint-accent, #6FE3BA) !important;
      stroke-width: 2px !important;
    }
    .qs-exp-glow-soft {
      filter: none !important;
      stroke: var(--mint-accent, #6FE3BA) !important;
      opacity: 0.95 !important;
    }
    text.qs-exp-glowing, tspan.qs-exp-glowing {
      fill: var(--secondary-btn-text, #0D3A2F) !important;
      font-weight: bold !important;
      filter: none !important;
      stroke: var(--mint-accent, #6FE3BA) !important;
      stroke-width: 5px !important;
      paint-order: stroke !important;
      stroke-linejoin: round !important;
    }
    html.dark text.qs-exp-glowing, html.dark tspan.qs-exp-glowing,
    .dark text.qs-exp-glowing, .dark tspan.qs-exp-glowing {
      fill: var(--primary-btn-text, #FFFFFF) !important;
      stroke: rgba(111, 227, 186, 0.55) !important;
    }
    @keyframes qsPulseGlow {
      0%, 100% {
        filter: drop-shadow(0 0 4px var(--mint-accent, #6FE3BA));
      }
      50% {
        filter: drop-shadow(0 0 10px var(--mint-accent, #6FE3BA)) drop-shadow(0 0 16px var(--mint-accent, #6FE3BA));
      }
    }
    .qs-exp-glowing:not(.qs-exp-no-motion):not(.qs-exp-glow-soft) {
      animation: qsPulseGlow 1.5s ease-in-out infinite;
    }
  `;
  document.head.appendChild(styleEl);

  function prefersReducedMotion() {
    return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  function attachButton(pageRoot, mod) {
    if (!mod || (!mod.explainer && typeof mod.getExplainer !== 'function')) return;
    const header = pageRoot.querySelector('.item-header');
    if (!header) return;
    if (header.querySelector('#qs-explainer-btn')) return;

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.id = 'qs-explainer-btn';
    btn.className = 'qs-exp-trigger-btn';
    btn.setAttribute('aria-label', 'How to read the name');
    btn.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/></svg><span>How to read the name</span>';

    btn.addEventListener('click', (e) => {
      e.preventDefault();
      openPopup(mod);
    });

    header.appendChild(btn);
  }

  function openPopup(mod) {
    if (!mod) return;
    const explainer = (typeof mod.getExplainer === 'function' ? mod.getExplainer() : null) || mod.explainer;
    if (!explainer) return;
    const steps = explainer.steps || [];
    if (steps.length === 0) return;

    let currentStep = 0;
    let isPlaying = false;
    let playTimer = null;
    let activeTimers = [];

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const backdrop = document.createElement('div');
    backdrop.className = 'qs-exp-backdrop';
    backdrop.setAttribute('role', 'dialog');
    backdrop.setAttribute('aria-modal', 'true');
    backdrop.setAttribute('aria-label', explainer.title || ('How to read the ' + (mod.name || 'item') + ' name'));

    const card = document.createElement('div');
    card.className = 'qs-exp-card';

    const header = document.createElement('div');
    header.className = 'qs-exp-header';

    const titleEl = document.createElement('h2');
    titleEl.className = 'qs-exp-title';
    titleEl.textContent = explainer.title || ('How to read the ' + (mod.name || 'item') + ' name');

    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'qs-exp-close';
    closeBtn.setAttribute('aria-label', 'Close dialog');
    closeBtn.textContent = '✕';

    header.appendChild(titleEl);
    header.appendChild(closeBtn);
    card.appendChild(header);

    const body = document.createElement('div');
    body.className = 'qs-exp-body';

    const chipsContainer = document.createElement('div');
    chipsContainer.className = 'qs-exp-chips';

    const drawingContainer = document.createElement('div');
    drawingContainer.className = 'qs-exp-drawing';
    const sample = explainer.sample || {};
    const shortText = typeof mod.buildShortText === 'function' ? mod.buildShortText(sample) : '';
    const svgString = typeof mod.buildDrawingSvg === 'function' ? mod.buildDrawingSvg(sample, shortText) : '<svg></svg>';
    drawingContainer.innerHTML = svgString;
    const svgEl = drawingContainer.querySelector('svg');

    const stepContent = document.createElement('div');
    stepContent.style.display = 'flex';
    stepContent.style.flexDirection = 'column';
    stepContent.style.gap = '8px';

    const stepTitleEl = document.createElement('h3');
    stepTitleEl.className = 'qs-exp-step-title';

    const stepTextEl = document.createElement('p');
    stepTextEl.className = 'qs-exp-step-text';

    const pillsContainer = document.createElement('div');
    pillsContainer.className = 'qs-exp-pills';

    stepContent.appendChild(stepTitleEl);
    stepContent.appendChild(stepTextEl);
    stepContent.appendChild(pillsContainer);

    body.appendChild(chipsContainer);
    body.appendChild(drawingContainer);
    body.appendChild(stepContent);
    card.appendChild(body);

    const footer = document.createElement('div');
    footer.className = 'qs-exp-footer';

    const dotsContainer = document.createElement('div');
    dotsContainer.className = 'qs-exp-dots';

    const navBtns = document.createElement('div');
    navBtns.className = 'qs-exp-nav-btns';

    const backBtn = document.createElement('button');
    backBtn.type = 'button';
    backBtn.className = 'qs-exp-btn';
    backBtn.textContent = 'Back';

    const playBtn = document.createElement('button');
    playBtn.type = 'button';
    playBtn.className = 'qs-exp-btn qs-exp-btn-primary';
    playBtn.textContent = 'Play';

    const nextBtn = document.createElement('button');
    nextBtn.type = 'button';
    nextBtn.className = 'qs-exp-btn';
    nextBtn.textContent = 'Next';

    navBtns.appendChild(backBtn);
    navBtns.appendChild(playBtn);
    navBtns.appendChild(nextBtn);

    footer.appendChild(dotsContainer);
    footer.appendChild(navBtns);
    card.appendChild(footer);

    backdrop.appendChild(card);
    document.body.appendChild(backdrop);

    const chipElements = steps.map((s, idx) => {
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'qs-exp-chip';
      const sep = s.sep != null ? s.sep : ' ';
      chip.textContent = (s.code || '') + sep;
      chip.addEventListener('click', () => {
        stopPlay();
        goToStep(idx);
      });
      chipsContainer.appendChild(chip);
      return chip;
    });

    const dotElements = steps.map((s, idx) => {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = 'qs-exp-dot';
      dot.setAttribute('aria-label', 'Go to step ' + (idx + 1));
      dot.addEventListener('click', () => {
        stopPlay();
        goToStep(idx);
      });
      dotsContainer.appendChild(dot);
      return dot;
    });

    function applyGlow(step) {
      activeTimers.forEach(t => clearTimeout(t));
      activeTimers = [];

      if (!svgEl) return;
      const allParts = svgEl.querySelectorAll('[data-part]');
      const targetNames = step && Array.isArray(step.parts) ? step.parts : [];

      allParts.forEach(el => {
        el.classList.remove('qs-exp-glowing', 'qs-exp-glow-soft', 'qs-exp-dimmed', 'qs-exp-no-motion');
      });

      const matchingElements = [];
      targetNames.forEach(name => {
        const found = svgEl.querySelectorAll('[data-part~="' + name + '"]');
        if (found.length === 0) {
          console.warn('QSExplainer: part not found:', name);
        }
        found.forEach(el => {
          if (!matchingElements.includes(el)) {
            matchingElements.push(el);
          }
        });
      });

      allParts.forEach(el => {
        if (!matchingElements.includes(el)) {
          el.classList.add('qs-exp-dimmed');
        }
      });

      const processElement = (el, groupCount) => {
        el.classList.remove('qs-exp-dimmed');
        el.classList.add('qs-exp-glowing');

        const tagName = el.tagName ? el.tagName.toLowerCase() : '';
        const isLineOrPoly = tagName === 'line' || tagName === 'polyline';
        const isPathNone = tagName === 'path' && (el.getAttribute('fill') === 'none' || el.style.fill === 'none');
        const isLargeGroup = groupCount > 10;

        if (isLineOrPoly || isPathNone || isLargeGroup) {
          el.classList.add('qs-exp-glow-soft');
        }
      };

      if (prefersReducedMotion()) {
        targetNames.forEach(name => {
          const found = svgEl.querySelectorAll('[data-part~="' + name + '"]');
          found.forEach(el => {
            processElement(el, found.length);
            el.classList.add('qs-exp-no-motion');
          });
        });
      } else {
        targetNames.forEach((name, nameIdx) => {
          const found = svgEl.querySelectorAll('[data-part~="' + name + '"]');
          const groupElements = [];
          found.forEach(el => {
            groupElements.push(el);
          });

          if (groupElements.length > 0) {
            const delay = nameIdx * 900;
            const timer = setTimeout(() => {
              groupElements.forEach(el => {
                processElement(el, groupElements.length);
              });
            }, delay);
            activeTimers.push(timer);
          }
        });
      }
    }

    function renderStep(idx) {
      currentStep = idx;
      const step = steps[idx];
      if (!step) return;

      chipElements.forEach((c, i) => {
        c.classList.toggle('is-active', i === idx);
      });
      dotElements.forEach((d, i) => {
        d.classList.toggle('is-active', i === idx);
      });

      stepTitleEl.textContent = step.title || '';
      stepTextEl.textContent = step.text || '';

      pillsContainer.innerHTML = '';
      if (Array.isArray(step.pills)) {
        step.pills.forEach(p => {
          const pill = document.createElement('div');
          pill.className = 'qs-exp-pill';
          const codeSpan = document.createElement('span');
          codeSpan.className = 'qs-exp-pill-code';
          codeSpan.textContent = p[0] || '';
          const meaningSpan = document.createElement('span');
          meaningSpan.className = 'qs-exp-pill-meaning';
          meaningSpan.textContent = p[1] || '';
          pill.appendChild(codeSpan);
          pill.appendChild(meaningSpan);
          pillsContainer.appendChild(pill);
        });
      }

      applyGlow(step);
    }

    function goToStep(idx) {
      renderStep((idx + steps.length) % steps.length);
    }

    function nextStep() {
      goToStep(currentStep + 1);
    }

    function prevStep() {
      goToStep(currentStep - 1);
    }

    function stopPlay() {
      isPlaying = false;
      playBtn.textContent = 'Play';
      if (playTimer) {
        clearInterval(playTimer);
        playTimer = null;
      }
    }

    function startPlay() {
      isPlaying = true;
      playBtn.textContent = 'Pause';
      if (playTimer) clearInterval(playTimer);
      playTimer = setInterval(() => {
        if (currentStep >= steps.length - 1) {
          goToStep(0);
        } else {
          nextStep();
        }
      }, 3500);
    }

    function togglePlay() {
      if (isPlaying) {
        stopPlay();
      } else {
        startPlay();
      }
    }

    backBtn.addEventListener('click', () => {
      stopPlay();
      prevStep();
    });

    nextBtn.addEventListener('click', () => {
      stopPlay();
      nextStep();
    });

    playBtn.addEventListener('click', () => {
      togglePlay();
    });

    function closePopup() {
      stopPlay();
      activeTimers.forEach(t => clearTimeout(t));
      activeTimers = [];
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = originalOverflow;
      if (backdrop.parentNode) {
        backdrop.parentNode.removeChild(backdrop);
      }
    }

    closeBtn.addEventListener('click', closePopup);
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) {
        closePopup();
      }
    });

    function handleKeyDown(e) {
      if (e.key === 'Escape') {
        closePopup();
      } else if (e.key === 'ArrowRight') {
        stopPlay();
        nextStep();
      } else if (e.key === 'ArrowLeft') {
        stopPlay();
        prevStep();
      } else if (e.key === ' ' || e.key === 'Spacebar') {
        e.preventDefault();
        togglePlay();
      }
    }

    window.addEventListener('keydown', handleKeyDown);

    renderStep(0);
  }

  function selfTest() {
    const fakeModule = {
      id: 'explainer-test',
      name: 'Self Test Item',
      buildDrawingSvg: function(sample, shortText) {
        return '<svg viewBox="0 0 300 200" width="300" height="200">' +
          '<defs>' +
            '<linearGradient id="grad1" x1="0" y1="0" x2="1" y2="1">' +
              '<stop offset="0%" stop-color="#0D3A2F"/>' +
              '<stop offset="100%" stop-color="#6FE3BA"/>' +
            '</linearGradient>' +
            '<radialGradient id="grad2" cx="50%" cy="50%" r="50%">' +
              '<stop offset="0%" stop-color="#6FE3BA"/>' +
              '<stop offset="100%" stop-color="#0D3A2F"/>' +
            '</radialGradient>' +
          '</defs>' +
          '<rect x="20" y="20" width="80" height="60" fill="url(#grad1)" rx="8" data-part="a"/>' +
          '<circle cx="180" cy="50" r="30" fill="url(#grad2)" data-part="b"/>' +
          '<text x="50" y="130" font-size="14" fill="#0E2B23" data-part="c">Sample Label</text>' +
          '<line x1="20" y1="160" x2="280" y2="160" stroke="#0D3A2F" stroke-width="4" data-part="d"/>' +
          '<text x="180" y="130" font-size="12" fill="#647871">Untagged Text</text>' +
        '</svg>';
      },
      buildShortText: function(sample) {
        return sample.code || 'TEST-CODE';
      },
      explainer: {
        title: 'How to read the Test Item name',
        sample: { code: 'TEST-CODE' },
        steps: [
          {
            code: 'A',
            sep: ' ',
            title: 'Step 1: Base Block',
            text: 'This is the main block with a gradient fill.',
            pills: [['A', 'Base block code']],
            parts: ['a']
          },
          {
            code: 'BC',
            sep: '-',
            title: 'Step 2: Core and Text',
            text: 'Shows the circular core followed by the text label.',
            pills: [['B', 'Core element'], ['C', 'Text description']],
            parts: ['b', 'c']
          },
          {
            code: 'D',
            sep: ' ',
            title: 'Step 3: Base Line',
            text: 'The underlying structural support line.',
            pills: [['D', 'Support line']],
            parts: ['d']
          },
          {
            code: 'Z',
            sep: '',
            title: 'Step 4: Missing Part Test',
            text: 'Testing robust fallback for a part name that does not exist.',
            pills: [['Z', 'Test missing']],
            parts: ['zzz']
          }
        ]
      }
    };
    openPopup(fakeModule);
  }

  window.QS_EXPLAINER = {
    attachButton: attachButton,
    openPopup: openPopup,
    selfTest: selfTest
  };

  if (window.location.hash === '#explainer-test') {
    if (document.readyState === 'complete' || document.readyState === 'interactive') {
      setTimeout(selfTest, 300);
    } else {
      window.addEventListener('DOMContentLoaded', () => {
        setTimeout(selfTest, 300);
      });
    }
  }

  window.addEventListener('hashchange', () => {
    if (window.location.hash === '#explainer-test') {
      selfTest();
    }
  });
})();
