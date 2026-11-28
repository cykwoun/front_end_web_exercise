import { store } from "./store.js";

const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

export class CartDrawer extends HTMLElement {
  connectedCallback() {
    this.render();
    store.addEventListener("cartchange", this.onCartChange);
    this.addEventListener("click", this.onClick);
    document.addEventListener("keydown", this.onKeydown);
  }

  disconnectedCallback() {
    store.removeEventListener("cartchange", this.onCartChange);
    this.removeEventListener("click", this.onClick);
    document.removeEventListener("keydown", this.onKeydown);
  }

  open() {
    this.previouslyFocused = document.activeElement;
    this.setAttribute("open", "");
    document.body.style.overflow = "hidden";
    this.querySelector("[data-close]").focus();
  }

  close() {
    this.removeAttribute("open");
    document.body.style.overflow = "";
    this.previouslyFocused?.focus();
  }

  render() {
    const items = store.items;
    this.innerHTML = `
      <div class="cart-backdrop" data-close aria-hidden="true"></div>
      <aside class="cart-panel" role="dialog" aria-modal="true" aria-labelledby="cart-title">
        <div class="cart-header">
          <h2 id="cart-title">YOUR CRATE</h2>
          <button class="cart-close" type="button" data-close aria-label="Close cart">×</button>
        </div>
        ${items.length ? `
          <ul class="cart-items">${items.map(item => `
            <li class="cart-item">
              <img src="${item.image}" alt="" />
              <div><p class="cart-item-name">${item.name}</p><p>${money.format(item.price)}</p></div>
              <button class="remove-item" type="button" data-remove="${item.id}" aria-label="Remove ${item.name}">Remove</button>
            </li>`).join("")}</ul>` : `<p class="empty-cart">NO DECKS IN THE CRATE YET.</p>`}
        <div class="cart-footer">
          <div class="cart-total"><span>TOTAL</span><span>${money.format(store.total)}</span></div>
          <button class="checkout-button" type="button" ${items.length ? "" : "disabled"}>Demo checkout</button>
          <p class="demo-note">Prototype store — no payment will be taken.</p>
        </div>
      </aside>`;
  }

  onCartChange = () => {
    const wasOpen = this.hasAttribute("open");
    this.render();
    if (wasOpen) this.setAttribute("open", "");
  };

  onClick = event => {
    if (event.target.closest("[data-close]")) this.close();
    const remove = event.target.closest("[data-remove]");
    if (remove) store.remove(remove.dataset.remove);
    if (event.target.closest(".checkout-button")) {
      window.dispatchEvent(new CustomEvent("toast", { detail: "Demo checkout only — your card stays safe." }));
    }
  };

  onKeydown = event => {
    if (!this.hasAttribute("open")) return;
    if (event.key === "Escape") this.close();
    if (event.key === "Tab") {
      const focusable = [...this.querySelectorAll("button:not(:disabled)")];
      const first = focusable[0];
      const last = focusable.at(-1);
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault(); last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault(); first.focus();
      }
    }
  };
}

customElements.define("cart-drawer", CartDrawer);
