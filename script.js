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