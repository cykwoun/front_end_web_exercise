class Store extends EventTarget {
  constructor() {
    super();
    this.items = [];
  }

  add(product) {
    if (!this.items.some(item => item.id === product.id)) {
      this.items = [...this.items, product];
      this.emit();
      return true;
    }
    return false;
  }

  remove(id) {
    this.items = this.items.filter(item => item.id !== id);
    this.emit();
  }

  get total() {
    return this.items.reduce((sum, item) => sum + item.price, 0);
  }

  emit() {
    this.dispatchEvent(new CustomEvent("cartchange", { detail: { items: this.items, total: this.total } }));
  }
}

export const store = new Store();
