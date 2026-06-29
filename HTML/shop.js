const category = window.location.pathname.split('/').pop() || 'scene';

document.getElementById('category-title').textContent =
    category.charAt(0).toUpperCase() + category.slice(1);

fetch(`/products/${category}`)
    .then(r => r.json())
    .then(data => {
        const grid = document.getElementById('shop-grid');

        if (data.products.length === 0) {
            grid.innerHTML = '<p class="no-products">No products yet in this category :3</p>';
            return;
        }

        grid.innerHTML = data.products.map(p => `
                    <div class="shop-card">
                        <img src="${p.image}" alt="${p.name}">
                        <div class="shop-card-info">
                            <h3>${p.name}</h3>
                            <p>${p.description}</p>
                            <span class="price">€${p.price.toFixed(2)}</span>
                            <button class="buy-btn" onclick="alert('Coming soon :3')">Add to Cart</button>
                        </div>
                    </div>
                `).join('');
    });