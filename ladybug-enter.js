// horizontal
window.addEventListener('scroll', () => {
  window.requestAnimationFrame(() => {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;

    // the parts of the long homepage, in order: home, about, ladybug sightings
    const parts = [...document.querySelectorAll('.h-crawl-stop')]
      .map((stop) => document.getElementById(stop.dataset.target))
      .filter(Boolean);

    // where each part starts (200px early, so it lights up just before it reaches the top)
    const starts = parts.map((part) => Math.min(Math.max(part.offsetTop - 200, 0), docHeight));

    // works out which part is on screen
    let current = 0;
    starts.forEach((start, i) => {
      if (scrollTop >= start) current = i;
    });
    const currentSectionId = parts.length ? parts[current].id : '';

    const marker = document.getElementById('ladybugMarker');
    const line = document.querySelector('.h-crawl-line');

    // moves the ladybug along the line so it reaches each dot as that part starts
    if (marker && line) {
      const maxTravel = Math.max(0, line.clientWidth - marker.clientWidth);
      let progress = docHeight > 0 ? Math.min(Math.max(scrollTop / docHeight, 0), 1) : 0;

      if (parts.length > 1) {
        // where a part sits once you've jumped to it (just under the 40px trail)
        const tops = parts.map((part) => Math.min(Math.max(part.offsetTop - 40, 0), docHeight));
        const last = tops.length - 1;
        const from = Math.max(tops.findLastIndex((top) => scrollTop >= top), 0);
        const gap = from < last ? tops[from + 1] - tops[from] : 0;
        progress = (from + (gap > 0 ? (scrollTop - tops[from]) / gap : 0)) / last;
      }

      marker.style.transform = `translateY(-50%) translateX(${progress * maxTravel}px)`;
    }

    const stops = document.querySelectorAll('.h-crawl-stop');
    const navLinks = document.querySelectorAll('.nav-links a');

    // updates the active state on crawl track dots
    stops.forEach((stop) => {
      stop.classList.toggle('active', stop.dataset.target === currentSectionId);
    });

    // updates the active state on explore sidebar links
    navLinks.forEach((link) => {
      const linkTarget = link.getAttribute('href').replace('#', '');
      link.classList.toggle('is-active', linkTarget === currentSectionId);
    });
  });
});

// vertical
document.addEventListener("DOMContentLoaded", () => {
      const steps = document.querySelectorAll(".timeline-item");
  const sections = document.querySelectorAll(".case-study-section");
  const marker = document.getElementById("vLadybugMarker");

      function updateWheelNav() {
        let currentSectionId = "context";
        const scrollPosition = window.scrollY + 180;

        sections.forEach(section => {
          const sectionTop = section.offsetTop;
          const sectionHeight = section.offsetHeight;
          if (scrollPosition >= sectionTop && scrollPosition < sectionTop + sectionHeight) {
            currentSectionId = section.getAttribute("id");
          }
        });

        // at the bottom of the page, light up the last section even if it's short
        const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
        if (atBottom && sections.length) {
          currentSectionId = sections[sections.length - 1].getAttribute("id");
        }

        steps.forEach(step => {
          const targetSection = step.getAttribute("href").substring(1);
          if (targetSection === currentSectionId) {
        step.classList.add("active");
            if (marker) {
          marker.style.top = `${step.offsetTop}px`;
            }
          } else {
        step.classList.remove("active");
      }
    });
  }
  window.addEventListener("scroll", updateWheelNav);
  updateWheelNav();

  steps.forEach(step => {
    step.addEventListener("click", function() {
      steps.forEach(s => s.classList.remove("active"));
      this.classList.add("active");
      if (marker) {
        marker.style.top = `${this.offsetTop}px`;
      }
    });
  });

      // click handler for about page
        const card = document.querySelector('.doily-card');
  const photo = document.querySelector('.polaroid-photo');

  card?.addEventListener('click', () => card.classList.toggle('on-top'));
  photo?.addEventListener('click', () => card?.classList.remove('on-top'));


   // image lightbox
const lightbox = document.getElementById("image-lightbox");
const lightboxImg = document.getElementById("lightbox-img");
const closeBtn = document.querySelector(".lightbox-close");

if (lightbox && lightboxImg && closeBtn) {
  document.querySelectorAll(".clickable").forEach((element) => {
    element.addEventListener("click", () => {
      const img = element.tagName === "IMG"
        ? element
        : element.querySelector("img");

      if (img) {
        lightbox.style.display = "flex";
        lightboxImg.src = img.src;
      }
    });
  });

  closeBtn.addEventListener("click", () => {
    lightbox.style.display = "none";
  });

  lightbox.addEventListener("click", (e) => {
    if (e.target === lightbox) {
      lightbox.style.display = "none";
    }
  });
}
});

// recruiter mode toggle ignore for assignment submission as its been added 16/11/12
// grab both buttons from the sidebar
const enterBtn = document.querySelector(".recruiter-button");
const exitBtn = document.querySelector(".exit-recruiter-mode");

// turns recruiter mode on or off
// adds/removes the "recruiter-mode" class on body, which the css uses to swap the buttons
function setRecruiterMode(on) {
  document.body.classList.toggle("recruiter-mode", on);

  // save the choice so it stays on after a refresh or on other pages
  // (try/catch in case localStorage is blocked
  try {
    localStorage.setItem("recruiterMode", on ? "1" : "0");
  } catch {}
}

// clicking recruiter mode turns it on, then moves focus to exit for keyboard users
enterBtn?.addEventListener("click", () => {
  setRecruiterMode(true);
  window.scrollTo({ top: 0, behavior: 'instant' }); // the cv is at the top of the long page
  exitBtn.focus();
});

// clicking exit turns it off then moves focus back to the recruiter button
exitBtn?.addEventListener("click", () => {
  setRecruiterMode(false);
  window.scrollTo({ top: 0, behavior: 'instant' });
  enterBtn.focus();
});

// on page load, check if recruiter mode was left on last time and turn it back on :)
try {
  if (localStorage.getItem("recruiterMode") === "1") {
    setRecruiterMode(true);
  }
} catch {}