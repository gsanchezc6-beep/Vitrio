// Búsqueda, filtro por categoría y orden, sin recargar la página.
const searchInput = document.querySelector("#buscador");
const sortSelect = document.querySelector("#orden");
const chips = document.querySelectorAll(".chip");
const grid = document.querySelector("#lista-productos");
const cards = [...grid.children]; // conserva el orden original
const results = document.querySelector("#resultados");
const emptyMessage = document.querySelector("#sin-resultados");

let selectedCategory = "";

// Quita mayúsculas y tildes: "espanol" también encuentra "español".
function normalize(text) {
  return text.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase().trim();
}

// Se busca en el nombre, la categoría y data-keywords, no en el precio ni en los botones.
const searchableText = new Map(
  cards.map((card) => {
    const name = card.querySelector(".product-card__name").textContent;
    const category = card.querySelector(".product-card__category").textContent;
    return [card, normalize(`${name} ${category} ${card.dataset.keywords}`)];
  })
);

function updateCatalog() {
  const words = normalize(searchInput.value).split(/\s+/);
  let visible = 0;

  cards.forEach((card) => {
    const text = searchableText.get(card);
    const matchesSearch = words.every((word) => text.includes(word));
    const matchesCategory = !selectedCategory || card.dataset.category === selectedCategory;
    card.hidden = !(matchesSearch && matchesCategory);
    if (!card.hidden) visible += 1;
  });

  results.textContent = visible === 1 ? "1 producto" : `${visible} productos`;
  emptyMessage.hidden = visible > 0;
}

function sortCatalog() {
  const sorted = [...cards];
  if (sortSelect.value) {
    const direction = sortSelect.value === "asc" ? 1 : -1;
    sorted.sort((a, b) => direction * (a.dataset.price - b.dataset.price));
  }
  grid.append(...sorted); // append mueve las tarjetas, no las duplica
}

chips.forEach((chip) => {
  chip.addEventListener("click", () => {
    selectedCategory = chip.dataset.category;
    chips.forEach((other) => other.setAttribute("aria-pressed", String(other === chip)));
    updateCatalog();
  });
});

searchInput.addEventListener("input", updateCatalog);
sortSelect.addEventListener("change", sortCatalog);

// Aquí el catálogo ya está en pantalla: "Buscar" baja hasta él en vez de recargar.
searchInput.form.addEventListener("submit", (event) => {
  event.preventDefault();
  document.querySelector("#productos").scrollIntoView();
});

// La dirección puede traer una búsqueda (?q=ram) o una categoría (?categoria=laptops).
const params = new URLSearchParams(location.search);
searchInput.value = params.get("q") ?? searchInput.value;
sortCatalog();
updateCatalog();
[...chips].find((chip) => chip.dataset.category === params.get("categoria"))?.click();
