import { soundEngine } from "./sound-engine.js";
import { store } from "./store.js";

const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

export class DeckProduct extends HTMLElement {
  set product(value) {
    this._product = value;
    this.render();
  }

  get product() { return this._product; }

  connectedCallback() {
    this.tabIndex = 0;
    this.setAttribute("role", "group");
    this.addEventListener("keydown", this.onKeydown);
  }

  disconnectedCallback() {
    this.removeEventListener("keydown", this.onKeydown);
  }

  render() {
    if (!this._product) return;
    const p = this._product;
    this.style.setProperty("--accent", p.accent);
    this.style.setProperty("--tilt", p.tilt);
    this.setAttribute("aria-label", `${p.name}, ${money.format(p.price)}`);
    this.innerHTML = `
      <article class="product-card">
        <div class="product-visual">
          <img src="${p.image}" alt="${p.alt}" loading="lazy" />
          <div class="sound-bars" aria-hidden="true"><span></span><span></span><span></span><span></span><span></span></div>
        </div>
        <div class="product-info">
          <h3>${p.name}</h3>
          <p class="product-edition">${p.edition}</p>
          <div class="product-buy">
            <span class="product-price">${money.format(p.price)}</span>
            <div class="product-actions">
              <button type="button" data-preview aria-label="Preview ${p.name} sound">Preview</button>
              <button type="button" data-add>Add</button>
            </div>
          </div>
        </div>
      </article>`;

    this.querySelector("[data-preview]").addEventListener("click", () => this.preview());
    this.querySelector("[data-add]").addEventListener("click", () => this.addToCart());
  }

  async preview() {
    document.querySelectorAll("deck-product").forEach(card => card.removeAttribute("data-previewing"));
    const played = await soundEngine.play(this.product.notes);
    if (!played) {
      this.announce("Sound is off. Turn sound on to preview.");
      return;
    }
    this.setAttribute("data-previewing", "true");
    this.announce(`${this.product.name} sound preview`);
    setTimeout(() => this.removeAttribute("data-previewing"), 1050);
  }

  addToCart() {
    const added = store.add(this.product);
    this.announce(added ? `${this.product.name} added to cart` : `${this.product.name} is already in cart`);
  }

  announce(message) {
    window.dispatchEvent(new CustomEvent("toast", { detail: message }));
  }

  onKeydown = event => {
    if (event.target !== this) return;
    const cards = [...document.querySelectorAll("deck-product")];
    const index = cards.indexOf(this);
    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      event.preventDefault();
      cards[(index + 1) % cards.length].focus();
    }
    if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      event.preventDefault();
      cards[(index - 1 + cards.length) % cards.length].focus();
    }
    if (event.key.toLowerCase() === "p" || event.key === "Enter") {
      event.preventDefault();
      this.preview();
    }
    if (event.key.toLowerCase() === "a") {
      event.preventDefault();
      this.addToCart();
    }
  };
}

customElements.define("deck-product", DeckProduct);
