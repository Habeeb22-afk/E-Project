// Default details by AC type (matches the alt text on your images)
const acDetails = {
  "Split Air Conditioner":
    "Wall-mounted split unit with a quiet indoor unit and an outdoor compressor. Great for bedrooms and living rooms. Energy efficient, remote controlled, and installation is available.",
  "Window Air Conditioner":
    "Compact all-in-one unit that fits in a window or wall opening. Affordable and easy to install, ideal for small to medium rooms.",
  "Cassette Air Conditioner":
    "Ceiling-mounted unit that blows air in several directions. Perfect for offices, shops, and large open spaces."
};

const modal = document.getElementById("productModal");
const modalImage = document.getElementById("modalImage");
const modalTitle = document.getElementById("modalTitle");
const modalDescription = document.getElementById("modalDescription");
const modalPrice = document.getElementById("modalPrice");

function openModal(card) {
  const img = card.querySelector("img");
  modalImage.src = img.src;
  modalImage.alt = img.alt;
  modalTitle.textContent = card.querySelector("figcaption").textContent;
  modalPrice.textContent = "Price: " + card.querySelector(".price").textContent;

  // Use a custom data-description if you add one, otherwise the default for that type
  modalDescription.textContent =
    card.dataset.description || acDetails[img.alt] || "Contact us for more details.";

  // ----- Extra details (brand, color, coverage, ratings) -----
  let extras = document.getElementById("modalExtras");
  if (!extras) {
    extras = document.createElement("div");
    extras.id = "modalExtras";
    modalDescription.insertAdjacentElement("afterend", extras);
  }

  // ----- Thumbnails -----
  let thumbs = document.getElementById("modalThumbs");
  if (!thumbs) {
    thumbs = document.createElement("div");
    thumbs.id = "modalThumbs";
    modalImage.insertAdjacentElement("beforebegin", thumbs);
  }

  const d = card.dataset;
  const rating = Math.round(Number(d.rating) || 0);

  extras.innerHTML =
    (d.brand ? `<p>${d.brand}${d.ton ? " • " + d.ton : ""}</p>` : "") +
    (d.color ? `<p class="muted">Color: ${d.color}</p>` : "") +
    (d.coverage ? `<p>Coverage Area: <span class="muted">${d.coverage}</span></p>` : "") +
    (d.rating ? `<p>Ratings(${d.reviews || 0}): ${"★".repeat(rating)}${"☆".repeat(5 - rating)}</p>` : "");

  // First thumbnail is the card image, then any extra images in data-images
  const imgs = [img.src].concat(
    (d.images || "").split(",").map((s) => s.trim()).filter(Boolean)
  );

  thumbs.innerHTML = "";
  if (imgs.length > 1) {
    imgs.forEach((src, i) => {
      const t = document.createElement("img");
      t.src = src;
      t.alt = img.alt + " view " + (i + 1);
      t.className = "modal-thumb" + (i === 0 ? " active" : "");
      t.addEventListener("click", () => {
        modalImage.src = src;
        thumbs.querySelectorAll(".modal-thumb").forEach((x) => x.classList.remove("active"));
        t.classList.add("active");
      });
      thumbs.appendChild(t);
    });
  }

  modal.classList.add("show");
}

function closeModal() {
  modal.classList.remove("show");
}

// One listener handles every View Details button on the page
document.addEventListener("click", (e) => {
  const btn = e.target.closest(".view-btn");
  if (btn) openModal(btn.closest(".product-card"));
});

document.getElementById("closeModal").addEventListener("click", closeModal);

// Click the dark background to close
modal.addEventListener("click", (e) => {
  if (e.target === modal) closeModal();
});

// Press Escape to close
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeModal();
});

/* ===== Filter: brand (LG / Samsung) + type ===== */
const brandFilter = document.getElementById("brandFilter");
const typeFilter = document.getElementById("typeFilter");

function applyFilters() {
  const brand = brandFilter.value;
  const type = typeFilter.value;

  document.querySelectorAll(".products .product-card").forEach((card) => {
    const name = card.querySelector("figcaption").textContent.toLowerCase();
    const alt = (card.querySelector("img").alt || "").toLowerCase();

    const okBrand = brand === "all" || new RegExp("\\b" + brand + "\\b").test(name);
    const okType = type === "all" || (name + " " + alt).includes(type);

    card.style.display = okBrand && okType ? "" : "none";
  });

  // Hide a whole row and its heading if nothing in it matches
  document.querySelectorAll(".products .product-grid").forEach((grid) => {
    const hasMatch = [...grid.querySelectorAll(".product-card")]
      .some((c) => c.style.display !== "none");
    grid.style.display = hasMatch ? "" : "none";
    const heading = grid.previousElementSibling;
    if (heading && heading.tagName === "H2") heading.style.display = hasMatch ? "" : "none";
  });
}

brandFilter.addEventListener("change", applyFilters);
typeFilter.addEventListener("change", applyFilters);
document.getElementById("filterForm").addEventListener("submit", (e) => e.preventDefault());


// Rheem Cooling | enhancements.js
// Load this AFTER script.js. It adds:
// 1. A menu button on phones
// 2. A navbar underline that follows the link you click and the section you scroll to
// 3. A back-to-top arrow
// 4. FAQ: only one answer open at a time
(function () {
  const header = document.querySelector("header");
  const nav = header.querySelector("nav");
  const links = [...nav.querySelectorAll(".nav-link")];
  const targets = links.map((a) => document.querySelector(a.getAttribute("href")));

  document.documentElement.classList.add("has-menu");

  /* 1. Menu button (phones) */
  nav.id = nav.id || "mainNav";
  const menuBtn = document.createElement("button");
  menuBtn.className = "menu-toggle";
  menuBtn.type = "button";
  menuBtn.setAttribute("aria-controls", nav.id);
  menuBtn.setAttribute("aria-expanded", "false");
  menuBtn.setAttribute("aria-label", "Open menu");
  menuBtn.innerHTML = "<span></span><span></span><span></span>";
  header.querySelector(".header-container").appendChild(menuBtn);

  function setMenu(open) {
    nav.classList.toggle("open", open);
    menuBtn.setAttribute("aria-expanded", open);
    menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  }

  menuBtn.addEventListener("click", () => setMenu(!nav.classList.contains("open")));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") setMenu(false); });
  document.addEventListener("click", (e) => { if (!header.contains(e.target)) setMenu(false); });
  addEventListener("resize", () => { if (innerWidth > 768) setMenu(false); });

  /* 2. Navbar underline follows the clicked link and the scroll position */
  let lockUntil = 0;

  function setActive(index) {
    links.forEach((a, i) => {
      a.classList.toggle("active", i === index);
      if (i === index) a.setAttribute("aria-current", "true");
      else a.removeAttribute("aria-current");
    });
  }

  function spy() {
    if (Date.now() < lockUntil) return; // pause while a clicked link is scrolling
    const line = scrollY + header.offsetHeight + 80;
    let index = 0;
    targets.forEach((t, i) => { if (t && t.offsetTop <= line) index = i; });
    if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) index = links.length - 1;
    setActive(index);
  }

  links.forEach((a, i) => {
    a.addEventListener("click", () => {
      setActive(i);
      lockUntil = Date.now() + 900;
      setTimeout(spy, 950);
      setMenu(false);
    });
  });

  /* 3. Back-to-top arrow */
  const toTop = document.createElement("button");
  toTop.className = "to-top";
  toTop.type = "button";
  toTop.setAttribute("aria-label", "Back to top");
  toTop.innerHTML =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" ' +
    'stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5M5 12l7-7 7 7"/></svg>';
  document.body.appendChild(toTop);
  toTop.addEventListener("click", () => scrollTo({ top: 0, behavior: "smooth" }));

  let ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      spy();
      toTop.classList.toggle("show", scrollY > 400);
      ticking = false;
    });
  }
  addEventListener("scroll", onScroll, { passive: true });
  addEventListener("resize", spy);
  spy();

  /* 4. FAQ: opening one answer closes the others */
  document.querySelectorAll(".faq-item").forEach((item) => {
    item.addEventListener("toggle", () => {
      if (!item.open) return;
      document.querySelectorAll(".faq-item[open]").forEach((other) => {
        if (other !== item) other.open = false;
      });
    });
  });
})();
