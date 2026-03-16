class BestSellersSection extends HTMLElement {
  connectedCallback() {
    this.tabs = [...this.querySelectorAll('.best-sellers__tab')];
    this.panels = [...this.querySelectorAll('.best-sellers__panel')];
    this.overlay = this.querySelector('.best-sellers__overlay');
    this.modal = this.querySelector('.best-sellers__modal');
    this.modalText = this.querySelector('.best-sellers__modal-text');
    this.modalClose = this.querySelector('.best-sellers__modal-close');

    this.bindEvents();
  }

  bindEvents() {
    this.tabs.forEach((tab, i) => {
      tab.addEventListener('click', () => this.selectTab(i));
    });

    this.querySelectorAll('.best-sellers__wishlist-btn').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        this.openWishlist(btn.dataset.productTitle);
      });
    });

    this.querySelectorAll('.best-sellers__cart-btn').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        this.addToCart(btn);
      });
    });

    if (this.modalClose) {
      this.modalClose.addEventListener('click', () => this.closeWishlist());
    }

    if (this.overlay) {
      this.overlay.addEventListener('click', () => this.closeWishlist());
    }

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && this.modal && !this.modal.hidden) {
        this.closeWishlist();
      }
    });
  }

  selectTab(index) {
    if (this.tabs[index] && this.tabs[index].getAttribute('aria-selected') === 'true') {
      return;
    }

    this.tabs.forEach((tab, i) => {
      tab.setAttribute('aria-selected', String(i === index));
    });

    this.panels.forEach((panel, i) => {
      panel.hidden = i !== index;
    });
  }

  addToCart(button) {
    if (button.disabled) return;

    var variantId = button.dataset.variantId;
    button.classList.add('best-sellers__cart-btn--loading');

    fetch('/cart/add.js', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        id: parseInt(variantId, 10),
        quantity: 1,
      }),
    })
      .then(function (response) {
        return response.json();
      })
      .then(function (data) {
        button.classList.remove('best-sellers__cart-btn--loading');
        if (data.status && data.status !== 200) {
          console.error('Cart error:', data.description);
        } else {
          button.classList.add('best-sellers__cart-btn--added');
          setTimeout(function () {
            button.classList.remove('best-sellers__cart-btn--added');
          }, 2000);
        }
      })
      .catch(function (error) {
        button.classList.remove('best-sellers__cart-btn--loading');
        console.error('Add to cart failed:', error);
      });
  }

  openWishlist(productTitle) {
    if (!this.modal || !this.overlay || !this.modalText) return;
    this.modalText.textContent =
      productTitle + ' has been added to the your wishlist.';
    this.overlay.hidden = false;
    this.modal.hidden = false;
    document.documentElement.setAttribute('scroll-lock', '');
  }

  closeWishlist() {
    if (!this.modal || !this.overlay) return;
    this.overlay.hidden = true;
    this.modal.hidden = true;
    document.documentElement.removeAttribute('scroll-lock');
  }
}

if (!customElements.get('best-sellers-section')) {
  customElements.define('best-sellers-section', BestSellersSection);
}
