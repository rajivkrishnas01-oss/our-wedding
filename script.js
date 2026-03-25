// ============================================
// WEDDING ALBUM — JAVASCRIPT
// Handles: Navbar, Lightbox, Gallery Filter,
//          Scroll Animations, Contact Form
// ============================================


// ============================================
// STEP 5A — GRAB ALL THE HTML ELEMENTS WE NEED
// ============================================

const navbar      = document.getElementById('navbar');
const navToggle   = document.getElementById('navToggle');
const navLinks    = document.querySelector('.nav-links');
const galleryGrid = document.getElementById('galleryGrid');
const filterBtns  = document.querySelectorAll('.filter-btn');
const modalOverlay = document.getElementById('modalOverlay');
const modalImg     = document.getElementById('modalImg');
const modalCaption = document.getElementById('modalCaption');
const modalClose   = document.getElementById('modalClose');
const modalPrev    = document.getElementById('modalPrev');
const modalNext    = document.getElementById('modalNext');
const contactForm  = document.getElementById('contactForm');
const formSuccess  = document.getElementById('formSuccess');


// ============================================
// STEP 5B — NAVBAR: Scroll + Mobile Toggle
// ============================================

// When the user scrolls down 50px, add "scrolled" class
// This gives the navbar a solid background (see CSS .navbar.scrolled)
window.addEventListener('scroll', () => {
  if (window.scrollY > 50) {
    navbar.classList.add('scrolled');
  } else {
    navbar.classList.remove('scrolled');
  }
});

// Hamburger button: toggle mobile nav open/closed
navToggle.addEventListener('click', () => {
  navToggle.classList.toggle('open');   // Animate 3-lines → X
  navLinks.classList.toggle('open');    // Slide nav panel in/out
});

// Close mobile nav when a link is clicked
navLinks.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => {
    navToggle.classList.remove('open');
    navLinks.classList.remove('open');
  });
});


// ============================================
// STEP 5C — GALLERY FILTER
// When a filter button is clicked, we show only
// gallery items that match the selected category.
// ============================================

filterBtns.forEach(btn => {
  btn.addEventListener('click', () => {

    // 1. Mark this button as active (for CSS styling)
    filterBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');

    // 2. Get the chosen category from data-filter attribute
    const selectedFilter = btn.dataset.filter;  // e.g. "ceremony", "all"

    // 3. Loop through all gallery items
    const items = galleryGrid.querySelectorAll('.gallery-item');
    items.forEach(item => {
      const itemCategory = item.dataset.category; // e.g. "ceremony"

      if (selectedFilter === 'all' || itemCategory === selectedFilter) {
        // Show this item
        item.classList.remove('hidden');
      } else {
        // Hide this item
        item.classList.add('hidden');
      }
    });
  });
});


// ============================================
// STEP 5D — LIGHTBOX / MODAL
// Clicking a gallery photo opens it full-size.
// We also support prev/next navigation between photos.
// ============================================

// Keep track of which photo is currently open
let currentIndex = 0;
// Build an array of all visible gallery items (for prev/next)
let visibleItems = [];

// Open modal when a gallery item is clicked
galleryGrid.addEventListener('click', (e) => {
  // Find the parent .gallery-item that was clicked
  const item = e.target.closest('.gallery-item');
  if (!item || item.classList.contains('hidden')) return;

  // Build list of currently visible items
  visibleItems = [...galleryGrid.querySelectorAll('.gallery-item:not(.hidden)')];

  // Find where this item sits in the list
  currentIndex = visibleItems.indexOf(item);

  // Open the modal with this photo
  openModal(item);
});

// Actually open the modal with a given gallery item's data
function openModal(item) {
  modalImg.src           = item.dataset.src;
  modalCaption.textContent = item.dataset.caption;
  modalOverlay.classList.add('open');
  document.body.style.overflow = 'hidden'; // Prevent background scrolling
}

// Close the modal
function closeModal() {
  modalOverlay.classList.remove('open');
  document.body.style.overflow = '';       // Re-enable scrolling
  // Small delay so the image doesn't flash during close animation
  setTimeout(() => { modalImg.src = ''; }, 350);
}

// Close when clicking the X button
modalClose.addEventListener('click', closeModal);

// Close when clicking the dark overlay background (not the photo itself)
modalOverlay.addEventListener('click', (e) => {
  if (e.target === modalOverlay) closeModal();
});

// Navigate to previous photo
modalPrev.addEventListener('click', () => {
  currentIndex = (currentIndex - 1 + visibleItems.length) % visibleItems.length;
  // Wraps around: going left from item 0 → last item
  openModal(visibleItems[currentIndex]);
});

// Navigate to next photo
modalNext.addEventListener('click', () => {
  currentIndex = (currentIndex + 1) % visibleItems.length;
  // Wraps around: going right from last item → item 0
  openModal(visibleItems[currentIndex]);
});

// Keyboard navigation: Escape = close, Arrow keys = prev/next
document.addEventListener('keydown', (e) => {
  if (!modalOverlay.classList.contains('open')) return;

  if (e.key === 'Escape')      closeModal();
  if (e.key === 'ArrowLeft')   modalPrev.click();
  if (e.key === 'ArrowRight')  modalNext.click();
});

// Touch/swipe support for mobile
let touchStartX = 0;

modalOverlay.addEventListener('touchstart', (e) => {
  touchStartX = e.touches[0].clientX;
}, { passive: true });

modalOverlay.addEventListener('touchend', (e) => {
  const delta = touchStartX - e.changedTouches[0].clientX;
  if (Math.abs(delta) > 50) {             // Only register if swipe > 50px
    if (delta > 0) modalNext.click();     // Swipe left = next
    else           modalPrev.click();     // Swipe right = prev
  }
});


// ============================================
// STEP 5E — SCROLL REVEAL ANIMATION
// Elements with class "reveal" fade in gently
// as they enter the viewport while scrolling.
// ============================================

// IntersectionObserver watches elements and fires when they appear
const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        // Element is now visible — add "revealed" class to animate it in
        entry.target.classList.add('revealed');
        // Stop watching once revealed (no need to re-animate)
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.15 }   // Trigger when 15% of element is visible
);

// Watch all elements with class "reveal"
document.querySelectorAll('.reveal').forEach(el => {
  revealObserver.observe(el);
});


// ============================================
// STEP 5F — STAGGERED GALLERY ANIMATION
// When gallery items load or filter changes,
// add a small delay between each item's fade-in.
// ============================================

function staggerGalleryItems() {
  const items = galleryGrid.querySelectorAll('.gallery-item:not(.hidden)');
  items.forEach((item, i) => {
    item.style.animationDelay = `${i * 0.07}s`; // 70ms between each
  });
}

// Run on page load
staggerGalleryItems();

// Re-run when filters change (so newly visible items animate in)
filterBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    setTimeout(staggerGalleryItems, 10);
  });
});


// ============================================
// STEP 5G — CONTACT FORM
// Prevent default form submission.
// Show a success message instead.
// ============================================

contactForm.addEventListener('submit', (e) => {
  e.preventDefault();  // Stops the page from reloading

  // You could send data to a backend here with fetch()
  // For now, we just show a thank-you message

  contactForm.style.opacity = '0';
  contactForm.style.transform = 'translateY(-12px)';
  contactForm.style.transition = 'opacity 0.4s, transform 0.4s';

  setTimeout(() => {
    contactForm.style.display = 'none';
    formSuccess.style.display = 'block';
  }, 400);
});
