const businessWhatsapp = "5491100000000";

const products = [
  {
    id: "sticker-emprendedor",
    name: "Pack Emprendedor",
    description: "50 stickers con frases para packaging.",
    price: 4500,
    image:
      "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: "sticker-kawaii",
    name: "Pack Kawaii",
    description: "30 stickers ilustrados en estilo cute.",
    price: 3200,
    image:
      "https://images.unsplash.com/photo-1516762689617-e1cffcef479d?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: "sticker-planner",
    name: "Pack Planner",
    description: "40 stickers para organizar tu agenda.",
    price: 3900,
    image:
      "https://images.unsplash.com/photo-1517842645767-c639042777db?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: "sticker-personalizado",
    name: "Sticker Personalizado",
    description: "Diseño exclusivo con tu logo o idea.",
    price: 5200,
    image:
      "https://images.unsplash.com/photo-1545239351-1141bd82e8a6?auto=format&fit=crop&w=800&q=80",
  },
];

const cart = new Map();

const productGrid = document.getElementById("product-grid");
const cartItems = document.getElementById("cart-items");
const cartTotal = document.getElementById("cart-total");
const orderForm = document.getElementById("order-form");

const productCardTemplate = document.getElementById("product-card-template");
const cartItemTemplate = document.getElementById("cart-item-template");

const currency = new Intl.NumberFormat("es-AR", {
  style: "currency",
  currency: "ARS",
  maximumFractionDigits: 0,
});

function renderProducts() {
  const fragment = document.createDocumentFragment();

  products.forEach((product) => {
    const card = productCardTemplate.content.cloneNode(true);
    const image = card.querySelector(".product-image");
    const name = card.querySelector(".product-name");
    const description = card.querySelector(".product-description");
    const price = card.querySelector(".product-price");
    const button = card.querySelector(".add-button");

    image.src = product.image;
    image.alt = product.name;
    name.textContent = product.name;
    description.textContent = product.description;
    price.textContent = currency.format(product.price);

    button.addEventListener("click", () => addToCart(product.id));

    fragment.append(card);
  });

  productGrid.append(fragment);
}

function addToCart(productId) {
  const existing = cart.get(productId);
  if (existing) {
    existing.quantity += 1;
  } else {
    cart.set(productId, { quantity: 1 });
  }

  renderCart();
}

function updateQuantity(productId, quantity) {
  if (!cart.has(productId)) return;

  if (quantity <= 0) {
    cart.delete(productId);
  } else {
    cart.get(productId).quantity = quantity;
  }

  renderCart();
}

function removeFromCart(productId) {
  cart.delete(productId);
  renderCart();
}

function renderCart() {
  cartItems.innerHTML = "";

  if (cart.size === 0) {
    cartItems.innerHTML = "<p class='empty-state'>Todavía no agregaste productos.</p>";
    cartTotal.textContent = currency.format(0);
    return;
  }

  const fragment = document.createDocumentFragment();
  let total = 0;

  cart.forEach((entry, productId) => {
    const product = products.find((item) => item.id === productId);
    if (!product) return;

    const item = cartItemTemplate.content.cloneNode(true);

    const image = item.querySelector(".cart-item-image");
    const name = item.querySelector(".cart-item-name");
    const price = item.querySelector(".cart-item-price");
    const quantityInput = item.querySelector(".quantity-input");
    const removeButton = item.querySelector(".remove-button");

    image.src = product.image;
    image.alt = product.name;
    name.textContent = product.name;

    const subtotal = product.price * entry.quantity;
    total += subtotal;
    price.textContent = `${currency.format(product.price)} c/u • Subtotal: ${currency.format(subtotal)}`;

    quantityInput.value = entry.quantity;
    quantityInput.addEventListener("change", (event) => {
      const nextQuantity = Number.parseInt(event.target.value, 10);
      if (Number.isNaN(nextQuantity)) return;
      updateQuantity(productId, nextQuantity);
    });

    removeButton.addEventListener("click", () => removeFromCart(productId));

    fragment.append(item);
  });

  cartItems.append(fragment);
  cartTotal.textContent = currency.format(total);
}

function buildWhatsappMessage(name, clientWhatsapp) {
  let total = 0;
  const lines = [
    "¡Hola! Quiero hacer este pedido:",
    "",
    `Nombre: ${name}`,
    `WhatsApp cliente: ${clientWhatsapp}`,
    "",
    "Detalle:",
  ];

  cart.forEach((entry, productId) => {
    const product = products.find((item) => item.id === productId);
    if (!product) return;

    const subtotal = product.price * entry.quantity;
    total += subtotal;

    lines.push(`- ${product.name} x${entry.quantity} = ${currency.format(subtotal)}`);
  });

  lines.push("", `Total: ${currency.format(total)}`);

  return lines.join("\n");
}

orderForm.addEventListener("submit", (event) => {
  event.preventDefault();

  if (cart.size === 0) {
    alert("Agregá al menos un producto antes de enviar el pedido.");
    return;
  }

  const formData = new FormData(orderForm);
  const name = formData.get("client-name")?.toString().trim();
  const clientWhatsapp = formData.get("client-whatsapp")?.toString().trim();

  if (!name || !clientWhatsapp) {
    alert("Completá nombre y WhatsApp para continuar.");
    return;
  }

  const message = buildWhatsappMessage(name, clientWhatsapp);
  const url = `https://wa.me/${businessWhatsapp}?text=${encodeURIComponent(message)}`;

  window.open(url, "_blank", "noopener,noreferrer");
});

renderProducts();
renderCart();
