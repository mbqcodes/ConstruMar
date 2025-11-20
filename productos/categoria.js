function getUrlParameter(name) {
    name = name.replace(/[\[]/, '\\[').replace(/[\]]/, '\\]');
    const regex = new RegExp('[\\?&]' + name + '=([^&#]*)');
    const results = regex.exec(location.search);
    return results === null ? '' : decodeURIComponent(results[1].replace(/\+/g, ' '));
}

function searchProducts(searchTerm) {
    const allProducts = [];
    
    Object.keys(productsData).forEach(category => {
        productsData[category].products.forEach(product => {
            allProducts.push({
                ...product,
                category: category,
                categoryName: productsData[category].name
            });
        });
    });
    
    const filteredProducts = allProducts.filter(product => {
        const searchLower = searchTerm.toLowerCase();
        return product.name.toLowerCase().includes(searchLower) ||
                product.description.toLowerCase().includes(searchLower) ||
                product.categoryName.toLowerCase().includes(searchLower);
    });
    
    return filteredProducts;
}

function displaySearchResults(searchTerm, products) {
    document.getElementById('category-name').textContent = `Resultados de búsqueda: "${searchTerm}"`;
    document.getElementById('category-description').textContent = `Se encontraron ${products.length} productos`;
    document.getElementById('breadcrumb-category').textContent = `Búsqueda: ${searchTerm}`;
    
    const productsContainer = document.getElementById('products-container');
    productsContainer.innerHTML = '';
    
    if (products.length === 0) {
        productsContainer.innerHTML = `
            <div class="no-results" style="grid-column: 1 / -1; text-align: center; padding: 3rem;">
                <i class="bi bi-search" style="font-size: 3rem; color: #ccc; margin-bottom: 1rem;"></i>
                <h3 style="color: #666; margin-bottom: 1rem;">No se encontraron productos</h3>
                <p style="color: #888;">Intenta con otros términos de búsqueda</p>
            </div>
        `;
        return;
    }
    
    products.forEach(product => {
        const productCard = document.createElement('div');
        productCard.className = 'product-card';
        productCard.innerHTML = `
            <img src="${product.image}" alt="${product.name}" class="product-image">
            <div class="product-info">
                <h3 class="product-name">${product.name}</h3>
                <p class="product-price">$${typeof product.price === 'number' ? product.price.toFixed(2) : product.price}</p>
                <div class="product-buttons">
                    <button class="more-info-btn" data-product-id="${product.id}">Más Información</button>
                    <button class="add-to-cart-btn" data-product-id="${product.id}">Agregar al carrito</button>
                </div>
            </div>
            <div class="product-description" id="desc-${product.id}">
                <p>${product.description}</p>
            </div>
        `;
        productsContainer.appendChild(productCard);
    });
    
    addProductEventListeners(products);
}

function loadProducts() {
    const category = getUrlParameter('categoria');
    const searchTerm = getUrlParameter('busqueda');
    
    if (searchTerm) {
        const results = searchProducts(searchTerm);
        displaySearchResults(searchTerm, results);
        
        const searchInput = document.getElementById('searchInput');
        if (searchInput) {
            searchInput.value = searchTerm;
        }
    } else if (category && productsData[category]) {
        const categoryData = productsData[category];
        document.getElementById('category-name').textContent = categoryData.name;
        document.getElementById('category-description').textContent = categoryData.description;
        document.getElementById('breadcrumb-category').textContent = categoryData.name;
        
        const productsContainer = document.getElementById('products-container');
        productsContainer.innerHTML = '';
        
        categoryData.products.forEach(product => {
            const productCard = document.createElement('div');
            productCard.className = 'product-card';
            productCard.innerHTML = `
                <img src="${product.image}" alt="${product.name}" class="product-image">
                <div class="product-info">
                    <h3 class="product-name">${product.name}</h3>
                    <p class="product-price">$${typeof product.price === 'number' ? product.price.toFixed(2) : product.price}</p>
                    <div class="product-buttons">
                        <button class="more-info-btn" data-product-id="${product.id}">Más Información</button>
                        <button class="add-to-cart-btn" data-product-id="${product.id}">Agregar al carrito</button>
                    </div>
                </div>
                <div class="product-description" id="desc-${product.id}">
                    <p>${product.description}</p>
                </div>
            `;
            productsContainer.appendChild(productCard);
        });
        
        addProductEventListeners(categoryData.products);
    } else {
        document.getElementById('category-name').textContent = 'Categoría no encontrada';
        document.getElementById('category-description').textContent = 'La categoría solicitada no existe.';
        document.getElementById('products-container').innerHTML = '<p>No se encontraron productos para esta categoría.</p>';
    }
}

function addProductEventListeners(products) {
    document.querySelectorAll('.more-info-btn').forEach(button => {
        button.addEventListener('click', function() {
            const productId = this.getAttribute('data-product-id');
            const description = document.getElementById(`desc-${productId}`);
            description.classList.toggle('active');
        });
    });
    
    document.querySelectorAll('.add-to-cart-btn').forEach(button => {
        button.addEventListener('click', function() {
            const productId = parseInt(this.getAttribute('data-product-id'));
            const product = products.find(p => p.id === productId);
            if (product && window.shoppingCart) {
                window.shoppingCart.addProduct(product);
            } else {
                console.error('Carrito no disponible o producto no encontrado');
            }
        });
    });
}

document.addEventListener('DOMContentLoaded', function() {
    loadProducts();
    
    const searchInput = document.getElementById('searchInput');
    const searchBtn = document.getElementById('searchBtn');
    
    function performSearch() {
        const searchTerm = searchInput.value.trim();
        
        if (searchTerm) {
            window.location.href = `productos.html?busqueda=${encodeURIComponent(searchTerm)}`;
        }
    }
    
    if (searchBtn) {
        searchBtn.addEventListener('click', performSearch);
    }
    
    if (searchInput) {
        searchInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                performSearch();
            }
        });
    }
    
    const mobileMenuToggle = document.querySelector('.mobile-menu-toggle');
    if (mobileMenuToggle) {
        mobileMenuToggle.addEventListener('click', function() {
            document.querySelector('.nav').classList.toggle('active');
        });
    }
    
    if (typeof ShoppingCart !== 'undefined' && !window.shoppingCart) {
        window.shoppingCart = new ShoppingCart();
    }
});