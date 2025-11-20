class ShoppingCart {
    constructor() {
        this.cart = JSON.parse(localStorage.getItem('cart')) || [];
        this.init();
    }

    init() {
        this.updateCartUI();
        this.bindEvents();
    }

    bindEvents() {
        const cartIcon = document.querySelector('.cart-icon');
        const closeCart = document.querySelector('.close-cart');
        const cartOverlay = document.querySelector('.cart-overlay');
        
        if (cartIcon) {
            cartIcon.addEventListener('click', () => this.openCart());
        }
        
        if (closeCart) {
            closeCart.addEventListener('click', () => this.closeCart());
        }
        
        if (cartOverlay) {
            cartOverlay.addEventListener('click', () => this.closeCart());
        }

        const checkoutBtn = document.querySelector('.checkout-btn');
        if (checkoutBtn) {
            checkoutBtn.addEventListener('click', () => this.checkout());
        }
    }

    addProduct(product) {
        const productWithCorrectImage = {
            ...product,
            image: this.fixImagePath(product.image)
        };
        
        const existingItem = this.cart.find(item => item.id === productWithCorrectImage.id);
        
        if (existingItem) {
            existingItem.quantity += 1;
        } else {
            this.cart.push({
                ...productWithCorrectImage,
                quantity: 1
            });
        }
        
        this.saveCart();
        this.updateCartUI();
        this.showAddedToCartMessage(productWithCorrectImage.name);
    }

    fixImagePath(imagePath) {
        if (imagePath.startsWith('images/') && window.location.pathname.includes('productos/')) {
            return '../' + imagePath;
        }
        return imagePath;
    }

    removeProduct(productId) {
        this.cart = this.cart.filter(item => item.id !== productId);
        this.saveCart();
        this.updateCartUI();
    }

    updateQuantity(productId, change) {
        const item = this.cart.find(item => item.id === productId);
        
        if (item) {
            item.quantity += change;
            
            if (item.quantity <= 0) {
                this.removeProduct(productId);
            } else {
                this.saveCart();
                this.updateCartUI();
            }
        }
    }

    saveCart() {
        localStorage.setItem('cart', JSON.stringify(this.cart));
    }

    getTotalItems() {
        return this.cart.reduce((total, item) => total + item.quantity, 0);
    }

    getTotalPrice() {
        return this.cart.reduce((total, item) => {
            const price = typeof item.price === 'number' ? item.price : parseFloat(item.price);
            return total + (price * item.quantity);
        }, 0);
    }

    updateCartUI() {
        const cartCount = document.querySelector('.cart-count');
        if (cartCount) {
            cartCount.textContent = this.getTotalItems();
        }
        
        const cartItems = document.querySelector('.cart-items');
        const cartTotal = document.querySelector('.cart-total-price');
        
        if (cartItems) {
            if (this.cart.length === 0) {
                cartItems.innerHTML = `
                    <div class="empty-cart">
                        <i class="bi bi-cart-x"></i>
                        <p>Tu carrito está vacío</p>
                    </div>
                `;
            } else {
                cartItems.innerHTML = this.cart.map(item => `
                    <div class="cart-item">
                        <img src="${item.image}" alt="${item.name}" class="cart-item-image">
                        <div class="cart-item-details">
                            <div class="cart-item-name">${item.name}</div>
                            <div class="cart-item-price">$${typeof item.price === 'number' ? item.price.toFixed(2) : item.price}</div>
                            <div class="cart-item-controls">
                                <button class="quantity-btn minus" data-id="${item.id}">-</button>
                                <span class="cart-item-quantity">${item.quantity}</span>
                                <button class="quantity-btn plus" data-id="${item.id}">+</button>
                                <button class="remove-item" data-id="${item.id}">
                                    <i class="bi bi-trash"></i>
                                </button>
                            </div>
                        </div>
                    </div>
                `).join('');

                cartItems.querySelectorAll('.quantity-btn.minus').forEach(btn => {
                    btn.addEventListener('click', (e) => {
                        const productId = parseInt(e.target.closest('button').dataset.id);
                        this.updateQuantity(productId, -1);
                    });
                });

                cartItems.querySelectorAll('.quantity-btn.plus').forEach(btn => {
                    btn.addEventListener('click', (e) => {
                        const productId = parseInt(e.target.closest('button').dataset.id);
                        this.updateQuantity(productId, 1);
                    });
                });

                cartItems.querySelectorAll('.remove-item').forEach(btn => {
                    btn.addEventListener('click', (e) => {
                        const productId = parseInt(e.target.closest('button').dataset.id);
                        this.removeProduct(productId);
                    });
                });
            }
        }

        if (cartTotal) {
            cartTotal.textContent = `$${this.getTotalPrice().toFixed(2)}`;
        }
    }

    openCart() {
        const cartModal = document.querySelector('.cart-modal');
        const cartOverlay = document.querySelector('.cart-overlay');
        
        if (cartModal && cartOverlay) {
            cartModal.classList.add('active');
            cartOverlay.classList.add('active');
            document.body.style.overflow = 'hidden';
        }
    }

    closeCart() {
        const cartModal = document.querySelector('.cart-modal');
        const cartOverlay = document.querySelector('.cart-overlay');
        
        if (cartModal && cartOverlay) {
            cartModal.classList.remove('active');
            cartOverlay.classList.remove('active');
            document.body.style.overflow = 'auto';
        }
    }

    showAddedToCartMessage(productName) {
        const notification = document.createElement('div');
        notification.style.cssText = `
            position: fixed;
            top: 100px;
            right: 20px;
            background: var(--main);
            color: white;
            padding: 1rem 1.5rem;
            border-radius: 5px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.15);
            z-index: 1001;
            animation: slideIn 0.3s ease;
        `;
        notification.innerHTML = `
            <i class="bi bi-check-circle"></i>
            ${productName} agregado al carrito
        `;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.remove();
        }, 3000);
    }

    checkout() {
        if (this.cart.length === 0) {
            alert('Tu carrito está vacío');
            return;
        }
        
        alert(`¡Gracias por tu compra! Total: $${this.getTotalPrice().toFixed(2)}`);
        this.cart = [];
        this.saveCart();
        this.updateCartUI();
        this.closeCart();
    }
}

document.addEventListener('DOMContentLoaded', () => {
    window.shoppingCart = new ShoppingCart();
});