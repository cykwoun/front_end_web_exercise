import { products } from "./products.js";
import { store } from "./store.js";
import "./deck-product.js";
import "./cart-drawer.js";

const grid = document.querySelector("#product-grid");
const cart = document.querySelector("cart-drawer");
const toast = document.querySelector(".toast");
let toastTimer;

function renderProducts(items) {
  grid.innerHTML = "";
  items.forEach(product => {
    const card = document.createElement("deck-product");
    card.product = product;
    grid.append(card);
  });
}

function showToast(message) {
  clearTimeout(toastTimer);
  toast.textContent = message;
  toast.classList.add("show");
  toastTimer = setTimeout(() => toast.classList.remove("show"), 1800);
}

renderProducts(products);

document.querySelectorAll("[data-cart-toggle]").forEach(button => button.addEventListener("click", () => cart.open()));

store.addEventListener("cartchange", event => {
  document.querySelectorAll("[data-cart-count]").forEach(node => node.textContent = event.detail.items.length);
});

window.addEventListener("toast", event => showToast(event.detail));

document.addEventListener("keydown", event => {
  if (event.key.toLowerCase() === "c" && !event.metaKey && !event.ctrlKey && !event.altKey && !event.target.matches("input, select, textarea")) {
    event.preventDefault();
    cart.open();
  }
});
