const menuToggle = document.querySelector(".menu-toggle");
const siteNav = document.querySelector(".site-nav");

if (menuToggle && siteNav) {
  menuToggle.addEventListener("click", () => {
    const isOpen = siteNav.classList.toggle("is-open");
    menuToggle.setAttribute("aria-expanded", String(isOpen));
  });
}

document.querySelectorAll(".faq-item").forEach((item) => {
  const button = item.querySelector(".faq-question");
  if (!button) return;
  button.addEventListener("click", () => {
    item.classList.toggle("is-open");
  });
});

const bookingStorageKey = "healthylife-bookings";

function loadBookings() {
  try {
    const stored = localStorage.getItem(bookingStorageKey);
    return stored ? JSON.parse(stored) : [];
  } catch (error) {
    return [];
  }
}

function saveBookings(bookings) {
  localStorage.setItem(bookingStorageKey, JSON.stringify(bookings));
}

function formatBookingDate(dateValue) {
  if (!dateValue) return "Date not set";
  const date = new Date(dateValue);
  return new Intl.DateTimeFormat("en-ZA", {
    year: "numeric",
    month: "short",
    day: "numeric"
  }).format(date);
}

function renderBookings() {
  const bookingList = document.querySelector("#booking-list");
  if (!bookingList) return;

  const totalNode = document.querySelector("#stat-total");
  const upcomingNode = document.querySelector("#stat-upcoming");
  const servicesNode = document.querySelector("#stat-services");
  const bookings = loadBookings();

  if (totalNode) totalNode.textContent = bookings.length;

  const upcomingCount = bookings.filter((booking) => new Date(booking.date) >= new Date(new Date().toDateString())).length;
  if (upcomingNode) upcomingNode.textContent = upcomingCount;

  const activeServices = new Set(bookings.map((booking) => booking.service).filter(Boolean)).size;
  if (servicesNode) servicesNode.textContent = activeServices;

  if (!bookings.length) {
    bookingList.innerHTML = '<div class="empty-state">No appointments yet. Submit the form to populate the booking management UI.</div>';
    return;
  }

  bookingList.innerHTML = bookings.slice().reverse().map((booking) => `
    <article class="booking-item">
      <div class="booking-item-top">
        <div>
          <strong>${booking.name}</strong>
          <span>${booking.service} with ${booking.doctor}</span>
        </div>
        <span class="status-pill">Pending Review</span>
      </div>
      <p>${booking.notes || "No extra notes provided."}</p>
      <div class="booking-item-meta">
        <span>${formatBookingDate(booking.date)} at ${booking.time}</span>
        <span>${booking.visitType}</span>
        <span>${booking.phone}</span>
      </div>
    </article>
  `).join("");
}

const bookingForm = document.querySelector("#booking-form");

if (bookingForm) {
  const dateField = bookingForm.querySelector('input[name="date"]');
  if (dateField) {
    dateField.min = new Date().toISOString().split("T")[0];
  }

  bookingForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const feedback = document.querySelector("#form-feedback");
    const formData = new FormData(bookingForm);
    const booking = Object.fromEntries(formData.entries());
    const currentBookings = loadBookings();

    currentBookings.push(booking);
    saveBookings(currentBookings);
    bookingForm.reset();

    if (dateField) {
      dateField.min = new Date().toISOString().split("T")[0];
    }

    if (feedback) {
      feedback.textContent = "Appointment request submitted successfully.";
    }

    renderBookings();
  });

  renderBookings();
}

const clearBookingsButton = document.querySelector("#clear-bookings");
if (clearBookingsButton) {
  clearBookingsButton.addEventListener("click", () => {
    localStorage.removeItem(bookingStorageKey);
    renderBookings();
  });
}

const revealTargets = document.querySelectorAll(".info-card, .doctor-card, .service-detail-card, .doctor-profile-card, .feature-item, .stat-card, .contact-card, .quote-panel, .faq-item, .hero-metrics article");

if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });

  revealTargets.forEach((target) => {
    target.setAttribute("data-reveal", "");
    observer.observe(target);
  });
}
