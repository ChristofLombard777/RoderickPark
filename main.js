// Roderick Park - Frontend Interactions
// Author: Cascade

let currentStep = 1;
let selectedUserType = '';
let gallerySwiper = null;
let GALLERY_ITEMS = [];
let _imageManifest = null;
let _suppressGalleryClickUntil = 0; // guard to suppress stray image clicks after nav arrows

// Boot
document.addEventListener('DOMContentLoaded', () => {
  resetHiddenStates();
  // Remove any legacy sticky CTA element if it still exists (cache/hard refresh safety)
  const legacySticky = document.getElementById('sticky-cta');
  if (legacySticky && legacySticky.parentNode) legacySticky.parentNode.removeChild(legacySticky);
  document.querySelectorAll('.sticky-cta').forEach(el => el.remove());
  // If some script injects it later, remove it immediately
  const mo = new MutationObserver((mutations) => {
    document.querySelectorAll('#sticky-cta, .sticky-cta').forEach(el => el.remove());
    nukeLegacySticky();
  });
  mo.observe(document.body, { childList: true, subtree: true });
  // Run textual detection a few times to defeat cached/injected variants
  const scheduleNukes = [0, 250, 1000, 3000];
  scheduleNukes.forEach(t => setTimeout(nukeLegacySticky, t));
  splitHeroTitle();
  splitSectionHeadings();
  // Ensure Swiper is available before building the carousel
  ensureSwiper()
    .catch(() => {})
    .finally(() => {
      populateGallery(); // sets GALLERY_ITEMS and renders initial carousel
    });
  lazyLoadMap();
  initializePhasingAccordion();
  initializeBackToTop();
  initializeForm();
  initializeFAQ();
  ensureGSAP()
    .then(() => ensureScrollTrigger())
    .then(() => initializeGSAPAnimations())
    .catch(() => {
      console.warn('GSAP not loaded; using basic animations fallback');
      initializeScrollAnimations();
    });

// -----------------------------
// Gallery population (carousel + filename-based captions)
// -----------------------------
function populateGallery() {
  const wrapper = document.querySelector('.gallery-carousel .swiper-wrapper');
  if (!wrapper) return;
  // If manifest is available, build directly from it but keep only OneDrive 1 & 2
  if (_imageManifest) { refreshGalleryFromManifest(); return; }

  // OneDrive 1 and 2 sets only (per request)
  const items = [
    // OneDrive_1
    { src: 'images/OneDrive_1_9-25-2025/Unit-1-Image-1-1024x576-2021822.png', category: 'exterior', title: 'Exterior Perspective', caption: 'Architectural render of exterior massing.' },
    { src: 'images/OneDrive_1_9-25-2025/Unit-1-Image-2-1024x576-2021831.png', category: 'exterior', title: 'Street View', caption: 'Row of townhouses with paving.' },
    { src: 'images/OneDrive_1_9-25-2025/Unit-1-Image-3-1024x576-2021843.png', category: 'exterior', title: 'Courtyard Perspective', caption: 'Green spaces and footpaths.' },
    { src: 'images/OneDrive_1_9-25-2025/Unit-1-Image-4-1024x576-2021806.png', category: 'exterior', title: 'Parking Perspective', caption: 'Covered parking and accessways.' },
    { src: 'images/OneDrive_1_9-25-2025/Unit-1-Image-5-1024x576-2021815.png', category: 'exterior', title: 'Courtyard Lawn', caption: 'Landscaped communal lawn.' },
    { src: 'images/OneDrive_1_9-25-2025/Unit-1-Image-6-1024x576-2021799.png', category: 'interior', title: 'Kitchen Interior', caption: 'Cabinetry and modern finishes.' },
    { src: 'images/OneDrive_1_9-25-2025/Unit-1-Image-7-1024x576-2021733.png', category: 'interior', title: 'Kitchen Alt', caption: 'Alternate kitchen angle.' },
    { src: 'images/OneDrive_1_9-25-2025/Unit-1-Image-9-1024x576-2021775.png', category: 'interior', title: 'Living Room Interior', caption: 'Lounge area visual.' },
    { src: 'images/OneDrive_1_9-25-2025/Unit-1-Image-10-1024x576-2021761.png', category: 'interior', title: 'Bedroom Interior', caption: 'Bedroom render with cupboards.' },
    { src: 'images/OneDrive_1_9-25-2025/Unit-1-Image-11-1024x576-2021691.png', category: 'interior', title: 'Bathroom Interior', caption: 'Bathroom render with fittings.' },
    { src: 'images/OneDrive_1_9-25-2025/Unit-1-Image-12-Floor-Plan-1024x861-2021853.png', category: 'plan', title: 'Unit Floor Plan', caption: 'Unit floor plan diagram.' },

    // OneDrive_2
    { src: 'images/OneDrive_2_9-25-2025/175fe4d1-ddaa-429f-990a-749253ecf46b.jpg', category: 'exterior', title: 'Architectural Render', caption: 'Development façade and streetscape.' },
    { src: 'images/OneDrive_2_9-25-2025/178edc29-bda6-4771-8e08-88c7f4089ba8.jpg', category: 'exterior', title: 'Architectural Render', caption: 'Courtyard and landscaping.' },
    { src: 'images/OneDrive_2_9-25-2025/2e84f4e3-713a-43d7-90a7-d7a9cb1f348e.jpg', category: 'exterior', title: 'Architectural Render', caption: 'Green spaces and walkways.' },
    { src: 'images/OneDrive_2_9-25-2025/35b253f9-9615-43f8-9790-aa4fa4500757.jpg', category: 'exterior', title: 'Architectural Render', caption: 'Residential block perspective.' },
    { src: 'images/OneDrive_2_9-25-2025/5a1dd156-61d4-4fd5-aa9d-f0b7dfa90345.jpg', category: 'exterior', title: 'Architectural Render', caption: 'Streetscape view.' },
    { src: 'images/OneDrive_2_9-25-2025/89c002fe-6d57-4d1d-b6b0-632ba0167cd5.jpg', category: 'exterior', title: 'Architectural Render', caption: 'Façade detail and parking.' },
    { src: 'images/OneDrive_2_9-25-2025/8fdc0b8d-4e01-49fe-8688-23707b081d42.jpg', category: 'exterior', title: 'Architectural Render', caption: 'Development overview.' },
    { src: 'images/OneDrive_2_9-25-2025/9164630d-0cfd-4450-8178-87d9034086a3.jpg', category: 'exterior', title: 'Architectural Render', caption: 'Courtyard landscaping visual.' },
    { src: 'images/OneDrive_2_9-25-2025/9a37bc82-6a0a-4179-9491-ab39a3e51097.jpg', category: 'exterior', title: 'Architectural Render', caption: 'Angle view of buildings.' },
    { src: 'images/OneDrive_2_9-25-2025/a00afd74-4406-4419-8489-621e84ce5797.jpg', category: 'exterior', title: 'Architectural Render', caption: 'Street and pedestrian realm.' },
    { src: 'images/OneDrive_2_9-25-2025/a69dd962-a1c8-4ca0-bdc9-4d350a38304b.jpg', category: 'exterior', title: 'Architectural Render', caption: 'Exterior materials and finishes.' },
    { src: 'images/OneDrive_2_9-25-2025/abcc6362-98c7-4856-b072-b32f6ed085d6.jpg', category: 'exterior', title: 'Architectural Render', caption: 'Courtyard interface.' },
    { src: 'images/OneDrive_2_9-25-2025/ac1c2b09-ddf6-4638-b512-3d399d449796.jpg', category: 'exterior', title: 'Architectural Render', caption: 'Green belt interface.' },
    { src: 'images/OneDrive_2_9-25-2025/bbb7a50f-963d-4895-8623-fcd48b7773ab.jpg', category: 'exterior', title: 'Architectural Render', caption: 'Perspective street angle.' },
    { src: 'images/OneDrive_2_9-25-2025/c60b2c21-d401-4355-8c26-e380e36a75e5.jpg', category: 'exterior', title: 'Architectural Render', caption: 'Site layout perspective.' }
  ];

  // Add OneDrive_2 set
  items.push(
    { src: 'images/OneDrive_2_9-25-2025/175fe4d1-ddaa-429f-990a-749253ecf46b.jpg', category: 'exterior', title: 'Architectural Render', caption: 'Development façade and streetscape.' },
    { src: 'images/OneDrive_2_9-25-2025/178edc29-bda6-4771-8e08-88c7f4089ba8.jpg', category: 'exterior', title: 'Architectural Render', caption: 'Courtyard and landscaping.' },
    { src: 'images/OneDrive_2_9-25-2025/2e84f4e3-713a-43d7-90a7-d7a9cb1f348e.jpg', category: 'exterior', title: 'Architectural Render', caption: 'Green spaces and walkways.' },
    { src: 'images/OneDrive_2_9-25-2025/35b253f9-9615-43f8-9790-aa4fa4500757.jpg', category: 'exterior', title: 'Architectural Render', caption: 'Residential block perspective.' },
    { src: 'images/OneDrive_2_9-25-2025/5a1dd156-61d4-4fd5-aa9d-f0b7dfa90345.jpg', category: 'exterior', title: 'Architectural Render', caption: 'Streetscape view.' },
    { src: 'images/OneDrive_2_9-25-2025/89c002fe-6d57-4d1d-b6b0-632ba0167cd5.jpg', category: 'exterior', title: 'Architectural Render', caption: 'Façade detail and parking.' },
    { src: 'images/OneDrive_2_9-25-2025/8fdc0b8d-4e01-49fe-8688-23707b081d42.jpg', category: 'exterior', title: 'Architectural Render', caption: 'Development overview.' },
    { src: 'images/OneDrive_2_9-25-2025/9164630d-0cfd-4450-8178-87d9034086a3.jpg', category: 'exterior', title: 'Architectural Render', caption: 'Courtyard landscaping visual.' },
    { src: 'images/OneDrive_2_9-25-2025/9a37bc82-6a0a-4179-9491-ab39a3e51097.jpg', category: 'exterior', title: 'Architectural Render', caption: 'Angle view of buildings.' },
    { src: 'images/OneDrive_2_9-25-2025/a00afd74-4406-4419-8489-621e84ce5797.jpg', category: 'exterior', title: 'Architectural Render', caption: 'Street and pedestrian realm.' },
    { src: 'images/OneDrive_2_9-25-2025/a69dd962-a1c8-4ca0-bdc9-4d350a38304b.jpg', category: 'exterior', title: 'Architectural Render', caption: 'Exterior materials and finishes.' },
    { src: 'images/OneDrive_2_9-25-2025/abcc6362-98c7-4856-b072-b32f6ed085d6.jpg', category: 'exterior', title: 'Architectural Render', caption: 'Courtyard interface.' },
    { src: 'images/OneDrive_2_9-25-2025/ac1c2b09-ddf6-4638-b512-3d399d449796.jpg', category: 'exterior', title: 'Architectural Render', caption: 'Green belt interface.' },
    { src: 'images/OneDrive_2_9-25-2025/bbb7a50f-963d-4895-8623-fcd48b7773ab.jpg', category: 'exterior', title: 'Architectural Render', caption: 'Perspective street angle.' },
    { src: 'images/OneDrive_2_9-25-2025/c60b2c21-d401-4355-8c26-e380e36a75e5.jpg', category: 'exterior', title: 'Architectural Render', caption: 'Site layout perspective.' },
    // WhatsApp site photos
    { src: 'images/OneDrive_2_9-25-2025/WhatsApp Image 2021-07-30 at 10.29.19.jpeg', category: 'exterior', title: 'Site Photo', caption: 'On-site photo.' },
    { src: 'images/OneDrive_2_9-25-2025/WhatsApp Image 2021-07-30 at 10.29.19 (1).jpeg', category: 'exterior', title: 'Site Photo', caption: 'On-site photo.' },
    { src: 'images/OneDrive_2_9-25-2025/WhatsApp Image 2021-07-30 at 10.29.20.jpeg', category: 'exterior', title: 'Site Photo', caption: 'On-site photo.' },
    { src: 'images/OneDrive_2_9-25-2025/WhatsApp Image 2021-07-30 at 10.29.20 (1).jpeg', category: 'exterior', title: 'Site Photo', caption: 'On-site photo.' },
    { src: 'images/OneDrive_2_9-25-2025/WhatsApp Image 2021-07-30 at 10.29.21.jpeg', category: 'exterior', title: 'Site Photo', caption: 'On-site photo.' },
    { src: 'images/OneDrive_2_9-25-2025/WhatsApp Image 2021-07-30 at 10.29.21 (1).jpeg', category: 'exterior', title: 'Site Photo', caption: 'On-site photo.' },
    { src: 'images/OneDrive_2_9-25-2025/WhatsApp Image 2021-07-30 at 10.29.21 (2).jpeg', category: 'exterior', title: 'Site Photo', caption: 'On-site photo.' },
    { src: 'images/OneDrive_2_9-25-2025/WhatsApp Image 2021-07-30 at 10.29.22.jpeg', category: 'exterior', title: 'Site Photo', caption: 'On-site photo.' },
    { src: 'images/OneDrive_2_9-25-2025/WhatsApp Image 2021-07-30 at 10.29.22 (1).jpeg', category: 'exterior', title: 'Site Photo', caption: 'On-site photo.' },
  );

  // Deduplicate, derive metadata, store, and render initial slides
  const seen = new Set();
  const enhanced = [];
  for (const it of items) {
    if (seen.has(it.src)) continue;
    seen.add(it.src);
    const meta = deriveMetaFromFilename(it.src, it.category, it.title, it.caption);
    enhanced.push({ ...it, ...meta });
  }
  GALLERY_ITEMS = enhanced;
  renderGallerySlides('all');
  applyGalleryLayout();
  attachLightboxHandlers();
  if (_imageManifest) applySrcsetFromManifest(_imageManifest);
}

// -----------------------------
// Dynamic script loaders for CDN fallback
// -----------------------------
function loadScriptWithFallbacks(urls, ready) {
  return new Promise((resolve, reject) => {
    let i = 0;
    const next = () => {
      if (i >= urls.length) return reject(new Error('All fallbacks failed'));
      const s = document.createElement('script');
      s.src = urls[i++];
      s.async = true;
      s.onload = () => {
        if (!ready || ready()) return resolve();
        next();
      };
      s.onerror = next;
      document.head.appendChild(s);
    };
    next();
  });
}

function ensureGSAP() {
  if (window.gsap) return Promise.resolve();
  const urls = [
    'https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.2/gsap.min.js',
    'https://cdn.jsdelivr.net/npm/gsap@3.12.2/dist/gsap.min.js'
  ];
  return loadScriptWithFallbacks(urls, () => !!window.gsap);
}

function ensureScrollTrigger() {
  if (window.ScrollTrigger) return Promise.resolve();
  const urls = [
    'https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.2/ScrollTrigger.min.js',
    'https://cdn.jsdelivr.net/npm/gsap@3.12.2/dist/ScrollTrigger.min.js'
  ];
  return loadScriptWithFallbacks(urls, () => !!window.ScrollTrigger).catch(() => Promise.resolve());
}

function ensureLeaflet() {
  if (window.L) return Promise.resolve();
  const urls = [
    'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js',
    'https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet.js'
  ];
  return loadScriptWithFallbacks(urls, () => !!window.L);
}

function lazyLoadMap() {
  const mapEl = document.getElementById('map');
  if (!mapEl) return;
  let loaded = false;
  const load = () => {
    if (loaded) return; loaded = true;
    ensureLeaflet().then(() => initializeMap()).catch(() => {});
  };
  const io = new IntersectionObserver((entries, obs) => {
    entries.forEach(e => { if (e.isIntersecting) { load(); obs.disconnect(); } });
  }, { rootMargin: '200px 0px' });
  io.observe(mapEl);
}

function ensureSwiper() {
  if (window.Swiper) return Promise.resolve();
  const urls = [
    'https://unpkg.com/swiper@11/swiper-bundle.min.js',
    'https://cdn.jsdelivr.net/npm/swiper@11/swiper-bundle.min.js'
  ];
  return loadScriptWithFallbacks(urls, () => !!window.Swiper);
}

// -----------------------------
// Map (Leaflet dark theme + glowing pin)
// -----------------------------
function initializeMap() {
  const mapEl = document.getElementById('map');
  if (!mapEl) return;
  if (!window.L) {
    console.warn('Leaflet not loaded, skipping map.');
    return;
  }
  // TODO: update to exact coordinates when confirmed
  const center = [-29.06, 26.16]; // Bloemfontein (approx)
  const map = L.map('map', { zoomControl: true, scrollWheelZoom: true }).setView(center, 13);

  // Standard light OSM tiles
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    maxZoom: 19
  }).addTo(map);

  // Glowing mint pin
  const pin = L.circleMarker(center, {
    radius: 8,
    color: '#A9FFCB',
    weight: 2,
    fillColor: '#A9FFCB',
    fillOpacity: 0.35,
    className: 'glow-pin'
  }).addTo(map);
  pin.bindPopup('<strong>Roderick Park</strong><br>Douglas Valley, Bloemfontein');
}
  initializeMedia();
  loadImageManifestAndApply();
  initializeGalleryFilters();
  initializeHoverEffects();
  initializeScrollProgress();
  initializeCounters();
  initializeTiltEffects();
  initializeMagneticButtons();
  initializeHeroMouseParallax();
  // initializeStickyCTA(); // replaced by FAB + bottom sheet
  initializeCtaSheet();
});

// -----------------------------
// Form: multi-step + validation
// -----------------------------
function initializeForm() {
  const form = document.getElementById('investmentForm');
  if (!form) return;

  // Step 1 user type
  const userTypeButtons = document.querySelectorAll('.user-type-btn');
  userTypeButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      userTypeButtons.forEach(b => b.classList.remove('selected'));
      btn.classList.add('selected');
      selectedUserType = btn.dataset.type || '';
      showConditionalFields(selectedUserType);
      setTimeout(nextStep, 300);
    });
  });

  // Step 2 -> Step 3
  document.querySelectorAll('.next-step').forEach(btn => {
    btn.addEventListener('click', () => {
      if (validateStep2()) nextStep();
    });
  });

  // Submit
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const consent = document.getElementById('privacy_consent');
    if (!consent || !consent.checked) {
      alert('Please agree to the privacy notice to proceed.');
      return;
    }
    handleFormSubmission();
  });
}

// -----------------------------
// Gallery Filters (rebuild carousel on filter change)
// -----------------------------
function initializeGalleryFilters() {
  const chips = document.querySelectorAll('.filter-chip');
  if (!chips.length) return;
  // Hide chips that have 0 results initially
  updateFilterChips();
  chips.forEach(chip => {
    chip.addEventListener('click', () => {
      chips.forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
      const filter = chip.dataset.filter || 'all';
      renderGallerySlides(filter);
      applyGalleryLayout();
      // Re-apply image manifest srcset if available
      if (_imageManifest) applySrcsetFromManifest(_imageManifest);
      attachLightboxHandlers();
      // Update chip visibility again (in case manifest-based rebuild trimmed categories)
      updateFilterChips();
    });
  });
}

// Hide filter chips that would yield 0 results (except 'all')
function updateFilterChips() {
  const counts = { all: (Array.isArray(GALLERY_ITEMS) ? GALLERY_ITEMS.length : 0) };
  (GALLERY_ITEMS || []).forEach(it => { counts[it.category] = (counts[it.category] || 0) + 1; });
  document.querySelectorAll('.filter-chip').forEach(chip => {
    const key = chip.dataset.filter || 'all';
    if (key === 'all') { chip.style.display = ''; return; }
    chip.style.display = counts[key] > 0 ? '' : 'none';
  });
  // If no category except 'all' is visible, hide the filters container
  const nonAllVisible = Object.keys(counts).some(k => k !== 'all' && counts[k] > 0);
  const bar = document.querySelector('.gallery-filters');
  if (bar) bar.style.display = nonAllVisible ? '' : 'none';
}

function showConditionalFields(userType) {
  document.querySelectorAll('.conditional-fields').forEach(el => el.classList.remove('active'));
  if (userType === 'investor' || userType === 'developer') {
    const investor = document.getElementById('investor-fields');
    if (investor) investor.classList.add('active');
  }
  if (userType === 'buyer') {
    const buyer = document.getElementById('buyer-fields');
    if (buyer) buyer.classList.add('active');
  }
}

function nextStep() {
  const cur = document.querySelector(`[data-step="${currentStep}"]`);
  const nxt = document.querySelector(`[data-step="${currentStep + 1}"]`);
  if (cur && nxt) {
    cur.classList.remove('active');
    nxt.classList.add('active');
    currentStep++;
  }
}

function prevStep() {
  const cur = document.querySelector(`[data-step="${currentStep}"]`);
  const prv = document.querySelector(`[data-step="${currentStep - 1}"]`);
  if (cur && prv) {
    cur.classList.remove('active');
    prv.classList.add('active');
    currentStep--;
  }
}

function handleFormSubmission() {
  const form = document.getElementById('investmentForm');
  const formData = new FormData(form);
  const data = Object.fromEntries(formData.entries());
  data.userType = selectedUserType;
  data.privacy_consent = !!document.getElementById('privacy_consent')?.checked;

  console.log('Form submitted with data:', data);
  showSuccessMessage();
}

function showSuccessMessage() {
  const container = document.querySelector('.form-container');
  if (!container) return;
  container.innerHTML = `
    <div class="success-message" style="text-align:center;padding:3rem;">
      <div style="font-size:3rem;margin-bottom:1rem;">✓</div>
      <h2 style="color:var(--gold);margin-bottom:1rem;">Thank You!</h2>
      <p style="font-size:1.1rem;margin-bottom:2rem;">Your request has been received. We'll send you the investment pack within 24 hours.</p>
      <button class="btn btn-primary" onclick="bookCall()">Book a Follow-up Call</button>
    </div>
  `;
}

function validateStep2() {
  const step = document.querySelector('[data-step="2"]');
  if (!step) return true;
  const required = step.querySelectorAll('input[required]');
  let ok = true;
  required.forEach(f => {
    if (!f.value.trim()) {
      f.style.borderColor = '#ff4444';
      showFieldError(f, 'This field is required');
      ok = false;
    } else {
      f.style.borderColor = 'var(--glass-border)';
      hideFieldError(f);
    }
  });
  const email = document.getElementById('email');
  const phone = document.getElementById('phone');
  if (email && email.value && !validateEmail(email.value)) { showFieldError(email, 'Please enter a valid email'); ok = false; }
  if (phone && phone.value && !validatePhone(phone.value)) { showFieldError(phone, 'Please enter a valid South African phone number'); ok = false; }
  return ok;
}

// -----------------------------
// FAQ
// -----------------------------
function initializeFAQ() {
  document.querySelectorAll('.faq-question').forEach(q => {
    q.addEventListener('click', () => {
      const ans = q.parentElement.querySelector('.faq-answer');
      const isActive = ans.classList.contains('active');
      document.querySelectorAll('.faq-answer').forEach(a => a.classList.remove('active'));
      document.querySelectorAll('.faq-question').forEach(b => b.classList.remove('active'));
      if (!isActive) {
        ans.classList.add('active');
        q.classList.add('active');
      }
    });
  });
}

// -----------------------------
// Animations
// -----------------------------
function splitHeroTitle() {
  const title = document.querySelector('.hero-title');
  if (!title) return;
  if (title.dataset.split === '1') return; // avoid double split
  // Allow manual control of lines if requested
  if (title.dataset.nosplit === '1' || title.querySelector('br') || title.querySelector('.nowrap')) return;
  const txt = title.textContent || '';
  const parts = Array.from(txt).map(ch => {
    if (ch === ' ') return ' ';
    return `<span class="char">${ch}</span>`;
  }).join('');
  title.innerHTML = parts;
  title.dataset.split = '1';
}

function splitSectionHeadings() {
  document.querySelectorAll('h2[data-animate]').forEach(h => {
    if (h.dataset.split === '1') return;
    const txt = h.textContent || '';
    const parts = Array.from(txt).map(ch => ch === ' ' ? ' ' : `<span class="char">${ch}</span>`).join('');
    h.innerHTML = parts;
    h.dataset.split = '1';
  });
}
function resetHiddenStates() {
  // Clear any lingering inline styles that might keep content hidden
  document.querySelectorAll('.glass-card, .gallery-item, .unit-card, .amenity-card').forEach(el => {
    el.style.opacity = '';
    el.style.transform = '';
    el.style.transition = '';
    el.classList.remove('hidden-temp');
  });
}

function initializeScrollAnimations() {
  // Smooth internal links
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', (e) => {
      const href = a.getAttribute('href');
      if (!href) return;
      const target = document.querySelector(href);
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });
}

// -----------------------------
// Media: lazy-load + lightbox
// -----------------------------
function initializeMedia() {
  // Lazy load images
  const lazyImages = document.querySelectorAll('img[data-src]');
  const imgObserver = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const img = entry.target;
      const ds = img.getAttribute('data-src');
      if (ds) img.src = ds;
      img.addEventListener('load', () => hideSiblingPlaceholder(img));
      img.removeAttribute('data-src');
      obs.unobserve(img);
    });
  }, { rootMargin: '0px 0px 200px 0px', threshold: 0.01 });
  lazyImages.forEach(img => imgObserver.observe(img));

  // Also ensure placeholders are only hidden when images actually load
  document.querySelectorAll('img').forEach(img => {
    function onLoad() { hideSiblingPlaceholder(img); }
    function onError() {
      // Keep placeholder visible and hide broken image frame
      img.style.display = 'none';
      const ph = img.nextElementSibling;
      if (ph && ph.classList && ph.classList.contains('image-placeholder')) {
        ph.style.display = '';
      }
    }

    if (img.complete) {
      if (img.naturalWidth > 0) {
        onLoad();
      } else {
        onError();
      }
    } else {
      img.addEventListener('load', onLoad, { once: true });
      img.addEventListener('error', onError, { once: true });
    }
  });

  // Lightbox
  document.querySelectorAll('.gallery-carousel .gallery-img').forEach(img => {
    if (img.dataset.lb === '1') return;
    img.style.cursor = 'zoom-in';
    img.addEventListener('click', () => openLightbox(img));
    img.dataset.lb = '1';
  });
}

function hideSiblingPlaceholder(img) {
  const next = img.nextElementSibling;
  if (next && next.classList && next.classList.contains('image-placeholder')) {
    next.style.display = 'none';
  }
}

function openLightbox(clickedImg) {
  const visibleSlides = [...document.querySelectorAll('.gallery-carousel .swiper-slide')];
  const visibleImgs = visibleSlides.map(slide => slide.querySelector('.gallery-img')).filter(Boolean);
  const visibleCaptions = visibleSlides.map(() => '');
  let currentIndex = visibleImgs.findIndex(img => img.src === clickedImg.src);

  if (currentIndex === -1) return; // Exit if clicked image isn't in the visible set

  const overlay = document.createElement('div');
  overlay.className = 'lightbox';
  overlay.innerHTML = `
    <button class="lightbox-close" aria-label="Close">&times;</button>
    <button class="lightbox-prev" aria-label="Previous">&lsaquo;</button>
    <button class="lightbox-next" aria-label="Next">&rsaquo;</button>
    <figure class="lightbox-figure">
      <img src="${clickedImg.src}" alt="Gallery preview">
    </figure>
  `;
  document.body.appendChild(overlay);

  const lightboxImg = overlay.querySelector('img');
  const prevButton = overlay.querySelector('.lightbox-prev');
  const nextButton = overlay.querySelector('.lightbox-next');

  function showImage(index) {
    const newImg = visibleImgs[index];
    if (newImg) {
      lightboxImg.src = newImg.src;
      currentIndex = index;
      preloadNeighbors(currentIndex);
    }
  }

  function preloadNeighbors(index) {
    if (!visibleImgs.length) return;
    const nextIndex = (index + 1) % visibleImgs.length;
    const prevIndex = (index - 1 + visibleImgs.length) % visibleImgs.length;
    [nextIndex, prevIndex].forEach(i => {
      const pre = new Image();
      pre.decoding = 'async';
      pre.src = visibleImgs[i].src;
    });
  }

  function showNext() {
    const nextIndex = (currentIndex + 1) % visibleImgs.length;
    showImage(nextIndex);
  }

  function showPrev() {
    const prevIndex = (currentIndex - 1 + visibleImgs.length) % visibleImgs.length;
    showImage(prevIndex);
  }

  function closeLightbox() {
    document.body.removeChild(overlay);
    document.removeEventListener('keydown', handleKeydown);
  }

  function handleKeydown(e) {
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowRight') showNext();
    if (e.key === 'ArrowLeft') showPrev();
  }

  overlay.querySelector('.lightbox-close').addEventListener('click', closeLightbox);
  nextButton.addEventListener('click', showNext);
  prevButton.addEventListener('click', showPrev);
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) closeLightbox(); // Close when clicking background
  });

  document.addEventListener('keydown', handleKeydown);
  // Initialize preload
  preloadNeighbors(currentIndex);
}

// -----------------------------
// Utilities
// -----------------------------
function scrollToForm() {
  const el = document.getElementById('lead-form');
  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function bookCall() {
  alert(`To book a call or site visit, please contact:\n\nDaniel Lombard\nPhone: +27 82 425 6835\nEmail: daniel@assistgroup.co.za\n\nOr submit the form above and we'll contact you within 24 hours.`);
}

function initializeHoverEffects() {
  document.querySelectorAll('.btn, .user-type-btn').forEach(button => {
    button.addEventListener('mouseenter', () => { button.style.transform = 'scale(1.01)'; });
    button.addEventListener('mouseleave', () => { button.style.transform = 'scale(1)'; });
  });
}

// Remove any legacy sticky CTA by matching its unique text content
function nukeLegacySticky() {
  try {
    // Quick class/id kill
    document.querySelectorAll('#sticky-cta, .sticky-cta').forEach(el => el.remove());
    // If we find a sticky-close button, remove its likely container
    document.querySelectorAll('.sticky-close').forEach(btn => {
      const parent = btn.closest('.glass-card') || btn.parentElement;
      (parent || btn).remove();
    });

    const patterns = [
      /Interested\s+in\s+Roderick\s+Park\??/i,
      /Request\s+Investment\s+Pack/i,
      /Book\s+a\s+Call/i
    ];
    const all = document.body ? document.body.querySelectorAll('*') : [];
    all.forEach(el => {
      // Skip if tiny or empty
      const t = (el.textContent || '').trim();
      if (!t || t.length < 10) return;
      const matches = patterns.every(p => p.test(t));
      if (!matches) return;
      // Remove the element or a sensible container
      const target = el.closest('#sticky-cta, .sticky-cta, .glass-card') || el;
      try { target.remove(); } catch { /* ignore */ }
    });
  } catch { /* ignore */ }
}

// -----------------------------
// Carousel helpers
// -----------------------------
function renderGallerySlides(filter) {
  const wrapper = document.querySelector('.gallery-carousel .swiper-wrapper');
  if (!wrapper) return;
  const items = (filter && filter !== 'all') ? GALLERY_ITEMS.filter(it => it.category === filter) : GALLERY_ITEMS;
  wrapper.innerHTML = items.map(it => `
    <div class="swiper-slide">
      <div class="gallery-item glass-card" data-category="${it.category}">
        <img class="gallery-img" draggable="false" src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///ywAAAAAAQABAAACAUwAOw==" data-src="${it.src}" alt="${escapeHtml(it.alt || it.title || '')}" loading="lazy" decoding="async">
        <div class="image-placeholder" aria-hidden="true"></div>
      </div>
    </div>
  `).join('');
  // Ensure lazy/error handlers are wired for new slides
  initializeMedia();
}

function initOrUpdateSwiper() {
  if (gallerySwiper) {
    try { gallerySwiper.destroy(true, true); } catch {}
    gallerySwiper = null;
  }
  const el = document.querySelector('.gallery-carousel');
  if (!el || !window.Swiper) return;
  gallerySwiper = new Swiper(el, {
    slidesPerView: 1.2,
    spaceBetween: 16,
    loop: true,
    grabCursor: true,
    speed: 500,
    autoHeight: false,
    centeredSlides: false,
    slidesPerGroup: 1,
    watchOverflow: true,
    preloadImages: false,
    lazy: { checkInView: true, loadPrevNext: true, loadOnTransitionStart: true },
    watchSlidesProgress: true,
    watchSlidesVisibility: true,
    autoplay: { delay: 3500, disableOnInteraction: true, pauseOnMouseEnter: true },
    mousewheel: { forceToAxis: true, sensitivity: 0.6 },
    keyboard: { enabled: true },
    preventClicks: true,
    preventClicksPropagation: true,
    navigation: { nextEl: '.swiper-button-next', prevEl: '.swiper-button-prev' },
    pagination: { el: '.swiper-pagination', type: 'progressbar' },
    observer: true,
    observeParents: true,
    resizeObserver: true,
    breakpoints: {
      480: { slidesPerView: 1.4, spaceBetween: 16 },
      640: { slidesPerView: 2, spaceBetween: 16 },
      768: { slidesPerView: 3, spaceBetween: 16 },
      1024: { slidesPerView: 4, spaceBetween: 18 },
      1400: { slidesPerView: 5, spaceBetween: 20 }
    }
  });

  // Keep arrow clicks from triggering image/lightbox underneath
  const prev = el.querySelector('.swiper-button-prev');
  const next = el.querySelector('.swiper-button-next');
  const temporarilySuppressGalleryClicks = (ms = 900) => {
    _suppressGalleryClickUntil = Date.now() + ms;
    const imgs = el.querySelectorAll('.gallery-img');
    imgs.forEach(img => { img.style.pointerEvents = 'none'; img.style.userSelect = 'none'; });
    setTimeout(() => {
      imgs.forEach(img => { img.style.pointerEvents = ''; img.style.userSelect = ''; });
    }, ms + 50);
  };
  [prev, next].forEach((btn) => {
    if (!btn) return;
    btn.setAttribute('aria-label', btn.classList.contains('swiper-button-prev') ? 'Previous slide' : 'Next slide');
    ['pointerdown', 'mousedown', 'touchstart', 'pointerup', 'mouseup', 'touchend', 'click', 'dblclick'].forEach((evt) => {
      btn.addEventListener(evt, (e) => {
        // prevent text/image selection and suppress stray clicks
        try { e.preventDefault(); } catch {}
        e.stopPropagation();
        if (e.stopImmediatePropagation) e.stopImmediatePropagation();
        temporarilySuppressGalleryClicks();
      }, { passive: false });
    });
  });

  // Capture-phase guard: if a click ends on an image shortly after arrow press, cancel it
  if (!el.dataset.arrowShield) {
    const canceler = (e) => {
      try {
        if (Date.now() <= _suppressGalleryClickUntil && e.target && e.target.closest && e.target.closest('.gallery-img')) {
          e.preventDefault();
          e.stopPropagation();
          e.stopImmediatePropagation();
        }
      } catch {}
    };
    ['pointerup','mouseup','touchend','click','dblclick'].forEach(type => el.addEventListener(type, canceler, true));
    // prevent text/image selection inside carousel
    el.addEventListener('selectstart', (e) => { e.preventDefault(); }, true);
    // prevent image dragging from causing ghost clicks
    el.addEventListener('dragstart', (e) => {
      if (e.target && e.target.closest && e.target.closest('.gallery-img')) {
        e.preventDefault();
      }
    }, true);
    el.dataset.arrowShield = '1';
  }
}

function deriveMetaFromFilename(src, fallbackCategory, fallbackTitle, fallbackCaption) {
  const lower = (src || '').toLowerCase();
  const meta = { alt: '', title: fallbackTitle || '', caption: fallbackCaption || '', category: fallbackCategory || '' };
  const contains = (s) => lower.includes(s);
  // Special categorization for OneDrive_1 numbered images
  if (lower.includes('onedrive_1_9-25-2025/')) {
    const numMatch = lower.match(/image-(\d+)/);
    const n = numMatch ? parseInt(numMatch[1], 10) : NaN;
    if (!isNaN(n)) {
      if (n === 1) { meta.category = 'exterior'; meta.title = 'Exterior Perspective'; meta.caption = 'Architectural massing and materials.'; }
      if (n === 2) { meta.category = 'exterior'; meta.title = 'Street View'; meta.caption = 'Row of townhouses with paving.'; }
      if (n === 3) { meta.category = 'exterior'; meta.title = 'Courtyard Perspective'; meta.caption = 'Green spaces and footpaths.'; }
      if (n === 4) { meta.category = 'exterior'; meta.title = 'Parking Perspective'; meta.caption = 'Covered parking and accessways.'; }
      if (n === 5) { meta.category = 'exterior'; meta.title = 'Courtyard Lawn'; meta.caption = 'Landscaped communal lawn.'; }
      if (n === 12 || lower.includes('floor') || lower.includes('plan')) { meta.category = 'plan'; meta.title = 'Unit Floor Plan'; meta.caption = 'Unit floor plan diagram.'; }
      else if ([6,7,9,10,11].includes(n)) {
        meta.category = 'interior';
        if (n === 6) { meta.title = 'Interior: Kitchen'; meta.caption = 'Cabinetry and modern finishes.'; }
        if (n === 7) { meta.title = 'Interior: Kitchen (Alt)'; meta.caption = 'Alternate kitchen angle.'; }
        if (n === 9) { meta.title = 'Interior: Living Room'; meta.caption = 'Lounge area visual.'; }
        if (n === 10) { meta.title = 'Interior: Bedroom'; meta.caption = 'Bedroom render with cupboards.'; }
        if (n === 11) { meta.title = 'Interior: Bathroom'; meta.caption = 'Bathroom with quality fittings.'; }
      }
    }
  }
  // For OneDrive_2, avoid incorrect captions: show image only
  if (lower.includes('onedrive_2_9-25-2025/')) {
    meta.category = meta.category || 'exterior';
    meta.title = '';
    meta.caption = '';
  }
  if (!meta.category) {
    if (contains('floor') || contains('plan')) meta.category = 'plan';
    else if (contains('kitchen') || contains('living') || contains('bed') || contains('bath')) meta.category = 'interior';
    else if (contains('aerial') || contains('masterplan')) meta.category = 'masterplan';
    else meta.category = 'exterior';
  }
  if (contains('aerial') || contains('masterplan')) {
    meta.title = 'Aerial Masterplan';
    meta.caption = 'Overall development masterplan and phasing overview.';
  } else if (contains('parking')) {
    meta.title = 'Covered Parking';
    meta.caption = 'Shaded parking bays with contemporary structures.';
  } else if (contains('courtyard')) {
    meta.title = 'Courtyard & Green Space';
    meta.caption = 'Landscaped communal lawn and pedestrian paths.';
  } else if (contains('exterior') || meta.category === 'exterior') {
    meta.title = meta.title || 'Exterior Streetscape';
    meta.caption = meta.caption || 'Modern façades with brick and metal cladding.';
  } else if (contains('kitchen')) {
    meta.title = 'Interior: Kitchen';
    meta.caption = 'Modern cabinetry and open-plan layout.';
  } else if (contains('living')) {
    meta.title = 'Interior: Living Room';
    meta.caption = 'Light-filled living area with balcony access.';
  } else if (contains('bed')) {
    meta.title = 'Interior: Bedroom';
    meta.caption = 'Comfortable bedroom with built-in storage.';
  } else if (contains('bath')) {
    meta.title = 'Interior: Bathroom';
    meta.caption = 'Practical bathroom with quality fittings.';
  } else if (meta.category === 'plan') {
    meta.title = 'Floor Plans';
    meta.caption = 'Efficient 2–3 bedroom layouts.';
  }
  // Safe alt: if both title and caption are empty, fallback to generic
  meta.alt = (meta.title || meta.caption)
    ? `${meta.title || 'Image'} — ${meta.caption || meta.category}`
    : 'Roderick Park — Photo';
  return meta;
}

function escapeHtml(s) {
  return String(s || '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function attachLightboxHandlers() {
  document.querySelectorAll('.gallery-carousel .gallery-img').forEach(img => {
    if (img.dataset.lb === '1') return;
    img.style.cursor = 'zoom-in';
    img.addEventListener('click', (e) => {
      // If an arrow was just used, ignore this click to avoid accidental open
      if (Date.now() <= _suppressGalleryClickUntil) {
        try { e.preventDefault(); } catch {}
        e.stopPropagation();
        if (e.stopImmediatePropagation) e.stopImmediatePropagation();
        return;
      }
      openLightbox(img);
    }, { capture: true });
    img.dataset.lb = '1';
  });
}

// -----------------------------
// Effects: scroll progress, counters, tilt, magnetic buttons, mouse parallax
// -----------------------------
function initializeScrollProgress() {
  const bar = document.getElementById('scroll-progress');
  if (!bar) return;
  const update = () => {
    const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const prog = Math.min(1, Math.max(0, window.scrollY / max));
    bar.style.transform = `scaleX(${prog})`;
  };
  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  update();
}

function initializeCounters() {
  const els = document.querySelectorAll('.count[data-count]');
  if (!els.length) return;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const io = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const to = parseInt(el.getAttribute('data-count'), 10) || 0;
      if (reduce) { el.textContent = to.toLocaleString(); obs.unobserve(el); return; }
      const dur = 1200;
      const start = performance.now();
      const tick = (now) => {
        const t = Math.min(1, (now - start) / dur);
        // easeOutCubic
        const v = Math.round(to * (1 - Math.pow(1 - t, 3)));
        el.textContent = v.toLocaleString();
        if (t < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
      obs.unobserve(el);
    });
  }, { rootMargin: '0px 0px -10% 0px', threshold: 0.2 });
  els.forEach(el => io.observe(el));
}

function initializeTiltEffects() {
  if (window.matchMedia('(pointer: coarse)').matches) return;
  const cards = document.querySelectorAll('.glass-card:not(.gallery-item)');
  const limit = 8; // degrees
  cards.forEach(card => {
    let raf = null;
    const onMove = (e) => {
      const r = card.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      const rx = (py * -2) * limit; // invert for natural tilt
      const ry = (px * 2) * limit;
      if (raf) cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        card.style.transform = `rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateY(-2px)`;
      });
    };
    const onLeave = () => {
      if (raf) cancelAnimationFrame(raf);
      card.style.transform = '';
    };
    card.addEventListener('mousemove', onMove);
    card.addEventListener('mouseleave', onLeave);
  });
}

function initializeMagneticButtons() {
  if (window.matchMedia('(pointer: coarse)').matches) return;
  document.querySelectorAll('.btn, .user-type-btn').forEach(btn => {
    let raf = null;
    const max = 10; // px
    const onMove = (e) => {
      const r = btn.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      const tx = px * max;
      const ty = py * max;
      if (raf) cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        btn.style.transform = `translate(${tx.toFixed(1)}px, ${ty.toFixed(1)}px) scale(1.01)`;
      });
    };
    const onLeave = () => {
      if (raf) cancelAnimationFrame(raf);
      btn.style.transform = 'scale(1)';
    };
    btn.addEventListener('mousemove', onMove);
    btn.addEventListener('mouseleave', onLeave);
  });
}

function initializeHeroMouseParallax() {
  const container = document.querySelector('.hero-image');
  if (!container) return;
  if (window.matchMedia('(pointer: coarse)').matches) return;
  let raf = null;
  const maxTilt = 10; // degrees
  const img = container.querySelector('.hero-img');
  if (!img) return;
  const onMove = (e) => {
    const r = container.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    const rx = (py * -2) * maxTilt; // invert for natural tilt
    const ry = (px * 2) * maxTilt;
    if (raf) cancelAnimationFrame(raf);
    raf = requestAnimationFrame(() => {
      img.style.transform = `rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateZ(0)`;
      img.style.boxShadow = `0 ${Math.abs(py*12).toFixed(0)}px 40px rgba(0,0,0,0.35), 0 10px 22px rgba(0,0,0,0.2)`;
    });
  };
  const onLeave = () => {
    if (raf) cancelAnimationFrame(raf);
    img.style.transform = '';
    img.style.boxShadow = '';
  };
  container.addEventListener('mousemove', onMove);
  container.addEventListener('mouseleave', onLeave);
}

// -----------------------------
// Image manifest -> apply responsive WebP srcset at runtime (safe fallback)
// -----------------------------
function loadImageManifestAndApply() {
  fetch('images/manifest.json', { cache: 'no-store' })
    .then(r => r.ok ? r.json() : null)
    .then(manifest => { if (manifest) { _imageManifest = manifest; applySrcsetFromManifest(manifest); refreshGalleryFromManifest(); } })
    .catch(() => {});
}

function applySrcsetFromManifest(manifest) {
  // Hero image
  const heroImg = document.querySelector('.hero-img');
  if (heroImg) applySrcsetForImage(heroImg, manifest, '(max-width: 768px) 100vw, 50vw');

  // Gallery images
  document.querySelectorAll('.gallery-img').forEach(img => {
    applySrcsetForImage(img, manifest, '(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw');
  });
}

// Toggle between Swiper carousel (mobile/tablet) and responsive grid (desktop)
function applyGalleryLayout() {
  const el = document.querySelector('.gallery-carousel');
  if (!el) return;
  el.classList.remove('grid-mode');
  initOrUpdateSwiper();
}

// Rebuild gallery once manifest is available (ensures removed files are excluded)
function refreshGalleryFromManifest() {
  try {
    if (!_imageManifest) return;
    // Build gallery from manifest but restrict to OneDrive 1 & 2 folders only
    const keys = Object.keys(_imageManifest).filter(k => /\.(jpe?g|png)$/i.test(k) && (
      k.includes('images/OneDrive_1_9-25-2025/') || k.includes('images/OneDrive_2_9-25-2025/')
    ));
    // Sort stable: by folder then filename
    keys.sort((a, b) => a.localeCompare(b));
    GALLERY_ITEMS = keys.map(src => {
      const meta = deriveMetaFromFilename(src, '', '', '');
      return { src, category: meta.category || 'exterior', title: meta.title, caption: meta.caption, alt: meta.alt };
    });
    renderGallerySlides('all');
    applyGalleryLayout();
    applySrcsetFromManifest(_imageManifest);
    attachLightboxHandlers();
    updateFilterChips();
  } catch {}
}

function applySrcsetForImage(img, manifest, sizes) {
  const src = img.getAttribute('data-src') || img.getAttribute('src');
  if (!src) return;
  const entry = manifest[src] || manifest[src.replace(/\\/g, '/')];
  if (!entry || !Array.isArray(entry.webp) || !entry.webp.length) return;
  const srcset = entry.webp.map(v => `${v.path} ${v.w}w`).join(', ');
  img.setAttribute('srcset', srcset);
  img.setAttribute('sizes', sizes);
}

function initializeStickyCTA() {
  const el = document.getElementById('sticky-cta');
  if (!el) return;
  if (sessionStorage.getItem('stickyCtaClosed') === '1') return;
  const closeBtn = el.querySelector('.sticky-close');
  closeBtn && closeBtn.addEventListener('click', () => {
    el.classList.remove('visible');
    sessionStorage.setItem('stickyCtaClosed', '1');
  });

  const hero = document.querySelector('.hero');
  const threshold = () => Math.max(200, (hero?.offsetHeight || 600) * 0.6);
  const onScroll = () => {
    if (sessionStorage.getItem('stickyCtaClosed') === '1') return;
    if (window.scrollY > threshold()) el.classList.add('visible');
    else el.classList.remove('visible');
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  // Time-based fallback show (if not scrolled)
  setTimeout(() => {
    if (sessionStorage.getItem('stickyCtaClosed') === '1') return;
    if (window.scrollY < 50) el.classList.add('visible');
  }, 12000);
  onScroll();

  // Hide banner when footer is visible to avoid covering it
  const footer = document.querySelector('footer.footer, .footer, footer');
  if (footer) {
    const fo = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          el.classList.remove('visible');
        } else {
          onScroll();
        }
      });
    }, { threshold: 0.05 });
    fo.observe(footer);
  }

  // On desktop, prefer inline CTA band; disable sticky banner
  const mq = window.matchMedia('(min-width: 1024px)');
  const applyMq = () => {
    if (mq.matches) el.classList.remove('visible');
  };
  mq.addEventListener ? mq.addEventListener('change', applyMq) : mq.addListener(applyMq);
  applyMq();
}

// -----------------------------
// Validation helpers
// -----------------------------
function validateEmail(email) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

function validatePhone(phone) {
  const phoneRegex = /^(\+27|0)[0-9]{9}$/;
  return phoneRegex.test(String(phone).replace(/\s/g, ''));
}

function showFieldError(field, message) {
  hideFieldError(field);
  const div = document.createElement('div');
  div.className = 'field-error';
  div.style.color = '#ff4444';
  div.style.fontSize = '0.8rem';
  div.style.marginTop = '0.25rem';
  div.textContent = message;
  field.parentNode.appendChild(div);
}

function hideFieldError(field) {
  const e = field.parentNode.querySelector('.field-error');
  if (e) e.remove();
}

// -----------------------------
// GSAP Animations
// -----------------------------
function initializeGSAPAnimations() {
  const hasScrollTrigger = !!window.ScrollTrigger;
  if (hasScrollTrigger) {
    try {
      gsap.registerPlugin(ScrollTrigger);
    } catch (e) {
      console.warn('Failed to register ScrollTrigger. Falling back to IntersectionObserver.', e);
    }
  } else {
    console.warn('ScrollTrigger not loaded; using IntersectionObserver for scroll effects.');
  }

  // Hero Animation
  const heroTimeline = gsap.timeline();
  heroTimeline
    .from('.hero-title .char', { duration: 0.8, y: 24, opacity: 0, stagger: 0.02, ease: 'power3.out' }, 0)
    .from('.hero-subtitle', { duration: 1, y: 50, opacity: 0, ease: 'power3.out' }, 0.4)
    .from('.hero-description', { duration: 1, y: 50, opacity: 0, ease: 'power3.out' }, 0.6)
    .from('.hero-ctas .btn', { duration: 0.8, y: 30, opacity: 0, stagger: 0.2, ease: 'power3.out' }, 0.8)
    .from('.hero-image', { duration: 1.5, scale: 1.1, opacity: 0, ease: 'power3.inOut' }, 0);

  // Note: Hero image parallax disabled per request (keep header image still)

  // Helper: IO fallback animation
  function ioAnimate(targets) {
    const io = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        gsap.fromTo(entry.target, { y: 40, opacity: 0 }, { duration: 0.8, y: 0, opacity: 1, ease: 'power3.out' });
        obs.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -10% 0px', threshold: 0.15 });
    targets.forEach(t => io.observe(t));
  }

  // Animate common groups including carousel slides
  const groups = [
    '.highlights-grid > *',
    '.investment-grid > *',
    '.unit-grid > *',
    '.amenities-grid > *',
    '.phasing-accordion > .phasing-item',
    '.faq-list > *',
    '.gallery-carousel .swiper-slide'
  ];
  groups.forEach(selector => {
    const targets = document.querySelectorAll(selector);
    if (!targets.length) return;
    if (hasScrollTrigger && window.ScrollTrigger) {
      ScrollTrigger.create({
        trigger: targets[0].parentElement,
        start: 'top 90%',
        once: true,
        onEnter: () => {
          gsap.fromTo(targets, { y: 40, opacity: 0 }, { duration: 0.8, y: 0, opacity: 1, stagger: 0.12, ease: 'power3.out' });
        }
      });
    } else {
      ioAnimate(Array.from(targets));
    }
  });

  // Section Header Animations (char-level)
  gsap.utils.toArray('h2[data-animate]').forEach(elem => {
    const chars = elem.querySelectorAll('.char');
    if (hasScrollTrigger && window.ScrollTrigger) {
      ScrollTrigger.create({
        trigger: elem,
        start: 'top 90%',
        once: true,
        onEnter: () => {
          const tgt = chars.length ? chars : elem;
          gsap.fromTo(tgt, { y: 18, opacity: 0 }, { duration: 0.8, y: 0, opacity: 1, ease: 'power3.out', stagger: chars.length ? 0.01 : 0 });
        }
      });
    } else {
      const io = new IntersectionObserver((entries, obs) => {
        entries.forEach(entry => {
          if (!entry.isIntersecting) return;
          const tgt = chars.length ? chars : entry.target;
          gsap.fromTo(tgt, { y: 18, opacity: 0 }, { duration: 0.8, y: 0, opacity: 1, ease: 'power3.out', stagger: chars.length ? 0.01 : 0 });
          obs.unobserve(entry.target);
        });
      }, { rootMargin: '0px 0px -10% 0px', threshold: 0.15 });
      io.observe(elem);
    }
  });
}

// -----------------------------
// Phasing Accordion
// -----------------------------
function initializePhasingAccordion() {
  const items = document.querySelectorAll('.phasing-item');
  if (!items.length) return;

  items.forEach(item => {
    const header = item.querySelector('.phasing-header');
    header.addEventListener('click', () => {
      const isActive = item.classList.contains('active');

      // Close all other items
      items.forEach(i => i.classList.remove('active'));

      // Toggle current item
      if (!isActive) {
        item.classList.add('active');
      }
    });
  });

  // Open the first item by default
  if (items.length > 0) {
    items[0].classList.add('active');
  }
}

// -----------------------------
// Back to Top Button
// -----------------------------
function initializeBackToTop() {
  const backToTopButton = document.getElementById('back-to-top');
  if (!backToTopButton) return;

  window.addEventListener('scroll', () => {
    if (window.scrollY > 300) {
      backToTopButton.classList.add('visible');
    } else {
      backToTopButton.classList.remove('visible');
    }
  });
}
