document.addEventListener('DOMContentLoaded', () => {
  // --- Homepage slideshow ---
  const slides = document.querySelectorAll('.slideshow .slide');
  if (slides && slides.length > 0) {
    let idx = 0;
    setInterval(() => {
      slides[idx].classList.remove('active');
      idx = (idx + 1) % slides.length;
      slides[idx].classList.add('active');
    }, 5000);
  }

  // --- Packages listing & filtering (/eventpackages and homepage) ---
  const packagesGrid = document.getElementById('packagesGrid');
  const eventTypeSelect = document.getElementById('eventTypeSelect');
  const eventGalleryEl = document.getElementById('eventGallery');

  async function fetchPackages(selectedTypes) {
    try {
      let url = '/api/packages';
      if (selectedTypes && selectedTypes.length) {
        const qs = new URLSearchParams({ eventTypes: selectedTypes.join(',') });
        url += '?' + qs.toString();
      }
      const res = await fetch(url);
      if (!res.ok) return [];
      return await res.json();
    } catch (err) {
      return [];
    }
  }

  function deriveEventTypesFromPackage(pkg) {
    // If backend provides `eventTypes`, use them. Otherwise derive from title/short/description.
    if (pkg.eventTypes && Array.isArray(pkg.eventTypes) && pkg.eventTypes.length) return pkg.eventTypes;
    const text = [pkg.title, pkg.short, pkg.description].filter(Boolean).join(' ').toLowerCase();
    const keywords = ['birthday','wedding','engagement','anniversary','corporate','conference','seminar','workshop','product','networking','fundraiser','concert','festival','team','sports','religious','cultural','trade','pop-up','fashion','art','photoshoot','virtual','hybrid','baby','bridal','graduation','retirement','award','prom','kids','themed','picnic','rehearsal','cocktail','quince','sweet'];
    return keywords.filter(k => text.includes(k));
  }

  function getSelectedEventTypes() {
    if (!eventTypeSelect) return [];
    return Array.from(eventTypeSelect.selectedOptions).map(o => o.value);
  }

  function renderPackages(list) {
    if (!packagesGrid) return;
    const selected = getSelectedEventTypes();
    const fragment = document.createDocumentFragment();
    list.forEach(pkg => {
      const types = deriveEventTypesFromPackage(pkg);
      // If user selected types, filter packages that match any selected type
      if (selected.length && !selected.some(s => types.includes(s))) return;

      const col = document.createElement('div');
      col.className = 'col-md-6 col-lg-4';
      const card = document.createElement('div');
      card.className = 'card h-100';
      const img = document.createElement('img');
      img.className = 'card-img-top';
      img.alt = pkg.title || 'Package image';
      img.src = (pkg.images && pkg.images[0]) ? pkg.images[0] : '/assets/img/package-placeholder.jpg';
      const body = document.createElement('div');
      body.className = 'card-body d-flex flex-column';
      const h5 = document.createElement('h5');
      h5.className = 'card-title';
      h5.textContent = pkg.title;
      const p = document.createElement('p');
      p.className = 'card-text text-muted-small flex-grow-1';
      p.textContent = pkg.short || (pkg.description || '').slice(0, 120);
      const footer = document.createElement('div');
      footer.className = 'mt-3 d-flex justify-content-between align-items-center';
      const price = document.createElement('div');
      price.className = 'fw-bold';
      price.textContent = pkg.price ? `$${pkg.price.toFixed(2)}` : '';
      const btn = document.createElement('a');
      btn.className = 'btn btn-primary';
      btn.style.zIndex = '10';
      btn.style.pointerEvents = 'auto';
      btn.style.cursor = 'pointer';
      // include selected event types in checkout link
      const sel = getSelectedEventTypes();
      const qs = new URLSearchParams();
      qs.set('packageId', pkg._id);
      if (sel.length) {
        qs.set('eventTypes', sel.join(','));
      } else if (types.length) {
        // If no filter selected, include package's own event types
        qs.set('eventTypes', types.join(','));
      }
      btn.href = '/checkout.html?' + qs.toString();
      btn.textContent = 'Book';
      footer.appendChild(price);
      footer.appendChild(btn);

      body.appendChild(h5);
      body.appendChild(p);
      body.appendChild(footer);
      card.appendChild(img);
      card.appendChild(body);
      col.appendChild(card);
      fragment.appendChild(col);
    });
    packagesGrid.innerHTML = '';
    packagesGrid.appendChild(fragment);
  }

  // initial load on pages with packagesGrid
  if (packagesGrid) {
    fetchPackages().then(list => {
      window._availablePackages = list || [];
      renderPackages(window._availablePackages);
    });
  }

  // --- Event gallery (image-based selection) ---
  const eventGallery = [
    { label: 'Birthday', value: 'birthday', img: '/photos/birthday_decoration.jpg' },
    { label: 'Marriage / Wedding', value: 'wedding', img: '/photos/marriage_chair.jpg' },
    { label: 'Proposal', value: 'engagement', img: '/photos/proposal_light_work.jpg' },
    { label: 'Anniversary', value: 'anniversary', img: '/photos/anniversary_decoration.jpg' },
    { label: 'Stage Design', value: 'festival', img: '/photos/stage_design_sample.jpg' },
    { label: 'Surprise Event', value: 'surprise', img: '/photos/surprise_event.jpg' },
    { label: 'Stage Sample', value: 'concert', img: '/photos/stage_sample_2.jpg' },
    { label: 'Stage Design 3', value: 'concert', img: '/photos/stage_sample_design_3.jpg' }
  ];

  function renderEventGallery() {
    if (!eventGalleryEl) return;
    const frag = document.createDocumentFragment();
    eventGallery.forEach(ev => {
      const col = document.createElement('div');
      col.className = 'col-6 col-md-3';
      const card = document.createElement('div');
      card.className = 'event-tile rounded overflow-hidden';
      card.setAttribute('role', 'button');
      card.setAttribute('tabindex', '0');
      card.setAttribute('aria-pressed', 'false');
      card.style.cursor = 'pointer';

      const img = document.createElement('img');
      img.src = ev.img;
      img.alt = ev.label;
      img.className = 'w-100';

      const caption = document.createElement('div');
      caption.className = 'p-2 text-center small';
      caption.textContent = ev.label;

      // check / tick element
      const check = document.createElement('div');
      check.className = 'check';
      check.innerHTML = '<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/></svg>';

      card.appendChild(img);
      card.appendChild(caption);
      card.appendChild(check);
      col.appendChild(card);

      // helper: set selected visual and aria
      function setSelected(sel) {
        card.classList.toggle('selected', sel);
        card.setAttribute('aria-pressed', sel ? 'true' : 'false');
      }

      // initialize visual from select option state (if select exists)
      if (eventTypeSelect) {
        const existingOpt = Array.from(eventTypeSelect.options).find(o => o.value === ev.value);
        if (existingOpt) setSelected(existingOpt.selected);
      }

      // click handler toggles or sets selection
      function toggleSelection(e) {
        const ctrl = e.ctrlKey || e.metaKey;
        if (!eventTypeSelect) return;
        const opt = Array.from(eventTypeSelect.options).find(o => o.value === ev.value);
        if (!opt) return;
        if (!ctrl) {
          // clear other selections
          Array.from(eventTypeSelect.options).forEach(o => o.selected = false);
        }
        opt.selected = !opt.selected;
        setSelected(opt.selected);
        // notify change
        const evt = new Event('change', { bubbles: true });
        eventTypeSelect.dispatchEvent(evt);
      }

      // keyboard support (Enter/Space)
      card.addEventListener('keydown', (evKey) => {
        if (evKey.key === 'Enter' || evKey.key === ' ') {
          evKey.preventDefault();
          toggleSelection(evKey);
        }
      });

      card.addEventListener('click', toggleSelection);

      frag.appendChild(col);
    });
    eventGalleryEl.innerHTML = '';
    eventGalleryEl.appendChild(frag);
  }

  renderEventGallery();

  if (eventTypeSelect) {
    eventTypeSelect.addEventListener('change', async () => {
      const sel = Array.from(eventTypeSelect.selectedOptions).map(o => o.value);
      const list = await fetchPackages(sel);
      window._availablePackages = list || [];
      renderPackages(window._availablePackages);
    });
  }

  // --- Custom request form (/custom) ---
  const customForm = document.getElementById('customForm');
  if (customForm) {
    const resultEl = document.getElementById('customResult');
    customForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const data = Object.fromEntries(new FormData(customForm).entries());
      try {
        const res = await fetch('/api/contact', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data)
        });
        const r = await res.json();
        if (resultEl) {
          resultEl.textContent = r.ok ? 'Request sent — we will contact you shortly.' : (r.error || 'Failed to send request.');
        }
      } catch (err) {
        if (resultEl) resultEl.textContent = 'Something went wrong. Please try again.';
      }
    });
  }

  // --- Contact form (/contact) ---
  const contactForm = document.getElementById('contactForm');
  if (contactForm) {
    const resultEl = document.getElementById('contactResult');
    contactForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const data = Object.fromEntries(new FormData(contactForm).entries());
      try {
        const res = await fetch('/api/contact', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data)
        });
        const r = await res.json();
        if (resultEl) {
          resultEl.textContent = r.ok ? 'Message sent — we will contact you shortly.' : (r.error || 'Failed to send message.');
        }
      } catch (err) {
        if (resultEl) resultEl.textContent = 'Something went wrong. Please try again.';
      }
    });
  }

  // --- Checkout form (/checkout) ---
  const checkoutForm = document.getElementById('checkoutForm');
  if (checkoutForm) {
    const resultEl = document.getElementById('checkoutResult');
    // prefill packageId from query if present
    const params = new URLSearchParams(window.location.search);
    const pkgId = params.get('packageId');
    const packageIdInput = document.getElementById('packageIdInput');
    if (pkgId && packageIdInput) {
      packageIdInput.value = pkgId;
      
      // Fetch and display package details in order summary
      fetchPackageDetails(pkgId);
    } else {
      // If no package ID, update order summary based on event type
      const eventTypesParam = params.get('eventTypes');
      if (eventTypesParam) {
        updateOrderSummaryByEventType(eventTypesParam);
      }
    }
    
    // Function to update order summary based on event type (when no package selected)
    function updateOrderSummaryByEventType(eventTypes) {
      const eventType = eventTypes.split(',')[0].trim();
      const formattedEventName = eventType.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
      
      // Map event types to images
      const eventImages = {
        'birthday': '/photos/birthday_decoration.jpg',
        'wedding': '/photos/marriage_chair.jpg',
        'anniversary': '/photos/anniversary_decoration.jpg',
        'proposal': '/photos/proposal_light_work.jpg',
        'engagement': '/photos/proposal_light_work.jpg',
        'baby-shower': '/photos/Baby Shower.jpeg',
        'stage': '/photos/Corporate Stage Event.jpg',
        'corporate': '/photos/Corporate Event.jpg',
        'dj-night': '/photos/DJ Music Night.jpg',
        'theme-party': '/photos/Theme Party.jpg',
        'pool-party': '/photos/Pool Party.jpg',
        'graduation-party': '/photos/Graduation Party.jpg',
        'naming-ceremony': '/photos/Naming Ceremony.jpg',
        'destination-wedding': '/photos/Destination Wedding.jpg',
        'product-launch': '/photos/Product Launch.jpg',
        'award-function': '/photos/Award Function.avif'
      };
      
      const orderImg = document.querySelector('.card-body img[alt="Event package"]');
      const orderTitle = document.querySelector('.card-body h6.mb-1');
      const orderDesc = document.querySelector('.card-body p.text-muted.small');
      
      if (orderImg) {
        orderImg.src = eventImages[eventType] || '/photos/birthday_decoration.jpg';
      }
      if (orderTitle) {
        orderTitle.textContent = `${formattedEventName} Event Package`;
      }
      if (orderDesc) {
        orderDesc.textContent = `Complete decoration package for your ${formattedEventName.toLowerCase()} celebration`;
      }
    }
    
    // Function to fetch package details and update order summary
    async function fetchPackageDetails(packageId) {
      try {
        const res = await fetch('/api/packages');
        if (!res.ok) return;
        const packages = await res.json();
        const pkg = packages.find(p => p._id === packageId);
        
        if (pkg) {
          // Update package image
          const orderImg = document.querySelector('.card-body img[alt="Event package"]');
          if (orderImg && pkg.images && pkg.images[0]) {
            orderImg.src = pkg.images[0];
          }
          
          // Update package title
          const orderTitle = document.querySelector('.card-body h6.mb-1');
          if (orderTitle) {
            orderTitle.textContent = pkg.title || pkg.name || 'Event Package';
          }
          
          // Update package description
          const orderDesc = document.querySelector('.card-body p.text-muted.small');
          if (orderDesc) {
            orderDesc.textContent = pkg.short || pkg.description || 'Complete event decoration package';
          }
          
          // Update pricing
          const subtotal = pkg.price || 150;
          const deliveryFee = 15;
          const taxes = (subtotal * 0.08).toFixed(2);
          const total = (subtotal + deliveryFee + parseFloat(taxes)).toFixed(2);
          
          const subtotalEl = document.querySelector('.border-bottom.pb-3.mb-3 .d-flex.justify-content-between:nth-of-type(1) .fw-semibold');
          const deliveryEl = document.querySelector('.border-bottom.pb-3.mb-3 .d-flex.justify-content-between:nth-of-type(2) .fw-semibold');
          const taxesEl = document.querySelector('.border-bottom.pb-3.mb-3 .d-flex.justify-content-between:nth-of-type(3) .fw-semibold');
          const totalEl = document.querySelector('.h4.mb-0.text-primary.fw-bold');
          const confirmBtn = document.querySelector('button[onclick*="checkoutForm"]');
          
          if (subtotalEl) subtotalEl.textContent = `$${subtotal.toFixed(2)}`;
          if (deliveryEl) deliveryEl.textContent = `$${deliveryFee.toFixed(2)}`;
          if (taxesEl) taxesEl.textContent = `$${taxes}`;
          if (totalEl) totalEl.textContent = `$${total}`;
          if (confirmBtn) confirmBtn.textContent = `Confirm & Pay $${total}`;
        }
      } catch (err) {
        console.error('Failed to fetch package details:', err);
      }
    }
    
    // prefill event types into hidden input and display
    const eventTypesParam = params.get('eventTypes');
    if (eventTypesParam) {
      const display = document.getElementById('eventTypeDisplay');
      const hiddenInput = document.getElementById('eventTypesInput');
      if (display) {
        // Format event types nicely for display
        const formattedTypes = eventTypesParam
          .split(',')
          .map(s => s.trim().replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase()))
          .join(', ');
        display.value = formattedTypes;
        display.style.backgroundColor = '#f0fdf4';
        display.style.borderColor = '#86efac';
        display.style.color = '#166534';
      }
      if (hiddenInput) {
        hiddenInput.value = eventTypesParam;
      }
    }
    checkoutForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const data = Object.fromEntries(new FormData(checkoutForm).entries());
      try {
        const res = await fetch('/api/order', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data)
        });
        const r = await res.json();
        if (resultEl) {
          resultEl.classList.remove('d-none');
          if (r.ok) {
            resultEl.className = 'alert alert-success mt-3';
            resultEl.textContent = `Order placed successfully! Order ID: ${r.orderId}`;
          } else {
            resultEl.className = 'alert alert-danger mt-3';
            resultEl.textContent = r.error || 'Failed to place order.';
          }
        }
      } catch (err) {
        if (resultEl) {
          resultEl.classList.remove('d-none');
          resultEl.className = 'alert alert-danger mt-3';
          resultEl.textContent = 'Something went wrong. Please try again.';
        }
      }
    });
  }

  // --- Signup form (/signup) ---
  const signupForm = document.getElementById('signupForm');
  if (signupForm) {
    const resultEl = document.getElementById('signupResult');
    signupForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const data = Object.fromEntries(new FormData(signupForm).entries());
      try {
        const res = await fetch('/auth/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data)
        });
        const r = await res.json();
        if (resultEl) {
          resultEl.textContent = r.ok ? 'Registered and logged in.' : (r.error || 'Registration failed.');
        }
        if (r.ok) window.location.href = '/';
      } catch (err) {
        if (resultEl) resultEl.textContent = 'Something went wrong. Please try again.';
      }
    });
  }

  // --- Login form (/login) ---
  const loginForm = document.getElementById('loginForm');
  if (loginForm) {
    const resultEl = document.getElementById('loginResult');
    loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const data = Object.fromEntries(new FormData(loginForm).entries());
      try {
        const res = await fetch('/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data)
        });
        const r = await res.json();
        if (resultEl) {
          resultEl.textContent = r.ok ? 'Logged in.' : (r.error || 'Login failed.');
        }
        if (r.ok) window.location.href = '/';
      } catch (err) {
        if (resultEl) resultEl.textContent = 'Something went wrong. Please try again.';
      }
    });
  }

    
});
