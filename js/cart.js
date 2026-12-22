// Carrito provisional: vive en el navegador (sessionStorage) y es solo visual.
// En la iteración 2 lo reemplaza la sesión de Django, que validará precio y stock.
(() => {
  const STORAGE_KEY = "vitrio-cart";
  const dialog = document.querySelector("#carrito");
  const list = document.querySelector("#carrito-items");
  const template = document.querySelector("#plantilla-item");
  const total = document.querySelector("#carrito-total");
  const status = document.querySelector("#aviso-carrito");
  const currency = new Intl.NumberFormat("es-EC", { style: "currency", currency: "USD" });

  // Ejemplo: { "ssd-1tb": { name, price, stock, quantity } }
  const cart = JSON.parse(sessionStorage.getItem(STORAGE_KEY)) ?? {};

  function changeQuantity(slug, amount) {
    const item = cart[slug];
    item.quantity = Math.min(item.quantity + amount, item.stock);
    if (item.quantity <= 0) delete cart[slug];
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
    render();
  }

  function createItem(slug, item) {
    const element = template.content.cloneNode(true);
    const increase = element.querySelector('[data-action="increase"]');
    const decrease = element.querySelector('[data-action="decrease"]');

    // textContent (y no innerHTML) evita que un nombre se interprete como código.
    element.querySelector(".cart-item__name").textContent = item.name;
    element.querySelector(".cart-item__price").textContent = currency.format(item.price);
    element.querySelector(".cart-item__quantity").textContent = item.quantity;

    increase.disabled = item.quantity >= item.stock;
    [increase, decrease].forEach((button) => (button.dataset.slug = slug));
    increase.setAttribute("aria-label", `Agregar una unidad de ${item.name}`);
    decrease.setAttribute("aria-label", `Quitar una unidad de ${item.name}`);
    return element;
  }

  function render() {
    const items = Object.entries(cart);
    const units = items.reduce((sum, [, item]) => sum + item.quantity, 0);
    const amount = items.reduce((sum, [, item]) => sum + item.price * item.quantity, 0);

    list.replaceChildren(...items.map(([slug, item]) => createItem(slug, item)));
    document.querySelector("#contador-carrito").textContent = units;
    document.querySelector("#carrito-vacio").hidden = units > 0;
    total.hidden = units === 0;
    total.querySelector("strong").textContent = currency.format(amount);
  }

  document.querySelectorAll("[data-add-to-cart]").forEach((button) => {
    button.addEventListener("click", () => {
      const { slug, name, price, stock } = button.dataset;
      cart[slug] ??= { name, price: Number(price), stock: Number(stock), quantity: 0 };
      const isFull = cart[slug].quantity >= cart[slug].stock;
      changeQuantity(slug, 1);

      const label = button.textContent;
      status.textContent = isFull ? `No hay más unidades de ${name}` : `${name} agregado al carrito`;
      button.textContent = isFull ? "Sin más stock" : "Agregado";
      button.disabled = true;
      setTimeout(() => {
        button.textContent = label;
        button.disabled = false;
      }, 1000);
    });
  });

  // Un solo listener en la lista sirve para los botones que se crean después.
  list.addEventListener("click", (event) => {
    const button = event.target.closest("[data-action]");
    if (!button) return;
    const { slug, action } = button.dataset;
    changeQuantity(slug, action === "increase" ? 1 : -1);
    // render() recrea los botones: se devuelve el foco para quien usa teclado.
    const next = list.querySelector(`[data-slug="${slug}"][data-action="${action}"]:enabled`);
    (next ?? document.querySelector("#cerrar-carrito")).focus();
  });

  document.querySelector("#abrir-carrito").addEventListener("click", () => dialog.showModal());
  document.querySelector("#cerrar-carrito").addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog && event.clientX < dialog.getBoundingClientRect().left) dialog.close();
  });

  render();
})();
