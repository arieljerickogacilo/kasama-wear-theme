class CartDrawer {
  constructor(drawer) {
    this.drawer = drawer;
    this.panel = drawer.querySelector('[data-cart-drawer-panel]');
    this.status = drawer.querySelector('[data-cart-status]');
    this.openButtons = document.querySelectorAll('[data-cart-open]');
    this.closeButtons = drawer.querySelectorAll('[data-cart-close]');
    this.previousFocus = null;

    this.openButtons.forEach((button) => {
      button.addEventListener('click', () => this.open(button));
    });

    this.closeButtons.forEach((button) => {
      button.addEventListener('click', () => this.close());
    });

    drawer.addEventListener('click', (event) => this.handleCartAction(event));
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && !this.drawer.hidden) {
        this.close();
      }
    });
  }

  open(trigger) {
    this.previousFocus = trigger;
    this.drawer.hidden = false;
    document.body.classList.add('drawer-open');
    trigger.setAttribute('aria-expanded', 'true');
    this.panel.focus();
  }

  close() {
    this.drawer.hidden = true;
    document.body.classList.remove('drawer-open');
    this.openButtons.forEach((button) => button.setAttribute('aria-expanded', 'false'));
    this.previousFocus?.focus();
  }

  async handleCartAction(event) {
    const button = event.target.closest('[data-cart-change]');

    if (!button) return;

    const item = button.closest('[data-cart-item]');
    const key = item.dataset.key;
    const currentQuantity = Number(item.querySelector('[data-cart-quantity]').value);
    const quantity = button.dataset.cartChange === 'remove'
      ? 0
      : Math.max(0, currentQuantity + Number(button.dataset.cartChange));

    item.classList.add('is-loading');
    button.disabled = true;
    this.status.textContent = 'Updating cart...';

    try {
      const response = await fetch(`${window.Shopify.routes.root}cart/change.js`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({ id: key, quantity }),
      });

      const cart = await response.json();
      if (!response.ok) throw new Error(cart.description || 'Unable to update the cart.');

      window.location.reload();
    } catch (error) {
      item.classList.remove('is-loading');
      button.disabled = false;
      this.status.textContent = error.message;
    }
  }
}

const cartDrawer = document.querySelector('[data-cart-drawer]');
if (cartDrawer) new CartDrawer(cartDrawer);

class AccountModal {
  constructor(modal) {
    this.modal = modal;
    this.dialog = modal.querySelector('.account-modal__dialog');
    this.openButton = document.querySelector('[data-account-open]');
    this.closeButtons = modal.querySelectorAll('[data-account-close]');

    this.openButton?.addEventListener('click', () => this.open());
    this.closeButtons.forEach((button) => {
      button.addEventListener('click', () => this.close());
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && !this.modal.hidden) this.close();
    });
  }

  open() {
    this.modal.hidden = false;
    document.body.classList.add('modal-open');
    this.openButton.setAttribute('aria-expanded', 'true');
    this.dialog.focus();
  }

  close() {
    this.modal.hidden = true;
    document.body.classList.remove('modal-open');
    this.openButton.setAttribute('aria-expanded', 'false');
    this.openButton.focus();
  }
}

const accountModal = document.querySelector('[data-account-modal]');
if (accountModal) new AccountModal(accountModal);

document.querySelectorAll('.product-form').forEach((form) => {
  const variantSelect = form.querySelector('[name="id"]');
  const addButton = form.querySelector('[name="add"]');
  const price = form.closest('[data-product]')?.querySelector('[data-product-price]');
  const variantsData = form.querySelector('[data-product-variants]');

  if (!variantSelect || !variantsData) return;

  const variants = JSON.parse(variantsData.textContent);
  const updateVariant = () => {
    const variant = variants.find((item) => String(item.id) === variantSelect.value);
    if (!variant) return;

    addButton.disabled = !variant.available;
    addButton.textContent = variant.available ? 'Add to cart' : 'Sold out';
    if (price) price.textContent = variant.price;

    const url = new URL(window.location.href);
    url.searchParams.set('variant', variant.id);
    window.history.replaceState({}, '', url);
  };

  variantSelect.addEventListener('change', updateVariant);
  updateVariant();
});

class QuickView {
  constructor(modal) {
    this.modal = modal;
    this.dialog = modal.querySelector('.quick-view__dialog');
    this.image = modal.querySelector('[data-quick-view-image]');
    this.title = modal.querySelector('[data-quick-view-title]');
    this.price = modal.querySelector('[data-quick-view-price]');
    this.variantSelect = modal.querySelector('[data-quick-view-variant]');
    this.addButton = modal.querySelector('[data-quick-view-add]');
    this.detailsLink = modal.querySelector('[data-quick-view-details]');
    this.status = modal.querySelector('[data-quick-view-status]');
    this.product = null;
    this.previousFocus = null;

    document.addEventListener('click', (event) => {
      const trigger = event.target.closest('[data-quick-view-open]');
      if (trigger) this.open(trigger);
    });

    modal.querySelectorAll('[data-quick-view-close]').forEach((button) => {
      button.addEventListener('click', () => this.close());
    });

    this.variantSelect.addEventListener('change', () => this.updateVariant());
    this.addButton.addEventListener('click', () => this.addToCart());

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && !this.modal.hidden) this.close();
    });
  }

  open(trigger) {
    const productData = trigger
      .closest('.product-card')
      ?.querySelector('[data-quick-view-product]');
    if (!productData) return;

    this.product = JSON.parse(productData.textContent);
    this.previousFocus = trigger;
    this.title.textContent = this.product.title;
    this.detailsLink.href = this.product.url;
    this.image.src = this.product.image || '';
    this.image.alt = this.product.title;
    this.image.hidden = !this.product.image;
    this.status.textContent = '';
    this.variantSelect.innerHTML = '';

    this.product.variants.forEach((variant) => {
      const option = document.createElement('option');
      option.value = variant.id;
      option.textContent = `${variant.title} - ${variant.price}${variant.available ? '' : ' - Sold out'}`;
      option.disabled = !variant.available;
      this.variantSelect.append(option);
    });

    const firstAvailable = this.product.variants.find((variant) => variant.available);
    if (firstAvailable) this.variantSelect.value = firstAvailable.id;

    this.updateVariant();
    this.modal.hidden = false;
    document.body.classList.add('modal-open');
    this.dialog.focus();
  }

  close() {
    this.modal.hidden = true;
    document.body.classList.remove('modal-open');
    this.previousFocus?.focus();
  }

  updateVariant() {
    const variant = this.product?.variants.find(
      (item) => String(item.id) === this.variantSelect.value,
    );

    this.price.textContent = variant?.price || '';
    this.addButton.disabled = !variant?.available;
    this.addButton.textContent = variant?.available ? 'Add to cart' : 'Sold out';
  }

  async addToCart() {
    const variant = this.product?.variants.find(
      (item) => String(item.id) === this.variantSelect.value,
    );

    if (!variant?.available) return;

    this.addButton.disabled = true;
    this.addButton.textContent = 'Adding...';
    this.status.textContent = '';

    try {
      const root = window.Shopify?.routes?.root || '/';
      const response = await fetch(`${root}cart/add.js`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({ id: variant.id, quantity: 1 }),
      });
      const result = await response.json();

      if (!response.ok) throw new Error(result.description || 'Unable to add this item.');

      this.status.textContent = 'Added to cart.';
      this.addButton.textContent = 'Added';
      window.setTimeout(() => window.location.reload(), 500);
    } catch (error) {
      this.status.textContent = error.message;
      this.addButton.disabled = false;
      this.addButton.textContent = 'Add to cart';
    }
  }
}

const quickView = document.querySelector('[data-quick-view]');
if (quickView) new QuickView(quickView);
