document.addEventListener('DOMContentLoaded', () => {
    const featuredProductGrid = document.getElementById('featured-product-grid');
    const productGrid = document.getElementById('product-grid');
    const cartItemsContainer = document.getElementById('cart-items');
    const cartCount = document.getElementById('cart-count');
    const cartTotal = document.getElementById('cart-total');

    let allProducts = [];
    let cart = JSON.parse(localStorage.getItem('cart')) || [];

    const loadProducts = async () => {
        try {
            const response = await fetch('data/products.json');
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            allProducts = await response.json();
            
            if (featuredProductGrid) {
                displayProducts(allProducts.slice(0, 4), featuredProductGrid);
            }
            if (productGrid) {
                displayProducts(allProducts, productGrid);
            }
            if (cartItemsContainer) {
                displayCart();
            }
            updateCartCount();

        } catch (error) {
            console.error("Could not load products:", error);
            const grid = featuredProductGrid || productGrid;
            if(grid) grid.innerHTML = '<p>Could not load products. Please try again later.</p>';
        }
    };

    const displayProducts = (products, grid) => {
        grid.innerHTML = '';
        products.forEach(product => {
            const productCard = `
                <div class="product-card" data-id="${product.id}">
                    <div class="product-image-container">
                        <img src="${product.image}" alt="${product.name}">
                    </div>
                    <div class="product-info">
                        <h3>${product.name}</h3>
                        <p>₹${product.price.toFixed(2)}</p>
                        <button class="add-to-cart-btn">Add to Cart</button>
                    </div>
                </div>
            `;
            grid.innerHTML += productCard;
        });

        document.querySelectorAll('.add-to-cart-btn').forEach(button => {
            button.addEventListener('click', (e) => {
                const card = e.target.closest('.product-card');
                const productId = card.dataset.id;
                addToCart(productId);
            });
        });
    };

    const addToCart = (productId) => {
        const product = allProducts.find(p => p.id.toString() === productId);
        if (!product) return;

        const cartItem = cart.find(item => item.id === product.id);
        if (cartItem) {
            cartItem.quantity++;
        } else {
            cart.push({ ...product, quantity: 1 });
        }
        saveCart();
        updateCartCount();
        alert(`${product.name} has been added to your cart.`);
    };

    const saveCart = () => {
        localStorage.setItem('cart', JSON.stringify(cart));
    };


    const updateCartCount = () => {
        if (cartCount) {
            const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
            cartCount.textContent = totalItems;
            cartCount.style.display = totalItems > 0 ? 'block' : 'none';
        }
    };

    const displayCart = () => {
        if (!cartItemsContainer) return;
        cartItemsContainer.innerHTML = '';

        if (cart.length === 0) {
            cartItemsContainer.innerHTML = '<tr><td colspan="5">Your cart is empty.</td></tr>';
            if(cartTotal) cartTotal.textContent = '0.00';
            return;
        }

        let total = 0;
        cart.forEach(item => {
            const itemTotal = item.price * item.quantity;
            total += itemTotal;
            const cartRow = `
                <tr>
                    <td>
                        <div class="cart-item-info">
                            <img src="${item.image}" alt="${item.name}" class="cart-item-image">
                            <div>
                                <strong>${item.name}</strong>
                                <br>
                                <small>₹${item.price.toFixed(2)}</small>
                            </div>
                        </div>
                    </td>
                    <td>
                        <input type="number" value="${item.quantity}" min="1" class="cart-quantity-input" data-id="${item.id}">
                    </td>
                    <td>₹${itemTotal.toFixed(2)}</td>
                    <td>
                        <button class="remove-from-cart-btn" data-id="${item.id}">Remove</button>
                    </td>
                </tr>
            `;
            cartItemsContainer.innerHTML += cartRow;
        });

        if(cartTotal) cartTotal.textContent = total.toFixed(2);

        document.querySelectorAll('.cart-quantity-input').forEach(input => {
            input.addEventListener('change', (e) => {
                const newQuantity = parseInt(e.target.value);
                const productId = e.target.dataset.id;
                updateCartQuantity(productId, newQuantity);
            });
        });

        document.querySelectorAll('.remove-from-cart-btn').forEach(button => {
            button.addEventListener('click', (e) => {
                const productId = e.target.dataset.id;
                removeFromCart(productId);
            });
        });
    };

    const updateCartQuantity = (productId, quantity) => {
        const cartItem = cart.find(item => item.id.toString() === productId);
        if (cartItem) {
            cartItem.quantity = quantity;
            if (cartItem.quantity <= 0) {
                removeFromCart(productId);
            } else {
                saveCart();
                displayCart();
                updateCartCount();
            }
        }
    };

    const removeFromCart = (productId) => {
        cart = cart.filter(item => item.id.toString() !== productId);
        saveCart();
        displayCart();
        updateCartCount();
    };

    loadProducts();
});
