async function login() {
    const password = document.getElementById('password').value;
    const res = await fetch('/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password })
    });
    const data = await res.json();
    if (data.success) {
        document.getElementById('login-section').style.display = 'none';
        document.getElementById('admin-section').style.display = 'block';
        loadPending();
    } else {
        document.getElementById('login-error').textContent = 'Wrong password!';
    }
}

async function logout() {
    await fetch('/admin/logout', { method: 'POST' });
    location.reload();
}

async function loadPending() {
    const res = await fetch('/admin/pending');
    const data = await res.json();
    const container = document.getElementById('pending-photos');
    if (data.photos.length === 0) {
        container.innerHTML = '<p>No pending photos :3</p>';
        return;
    }
    container.innerHTML = data.photos.map(p => `
        <div class="photo-card" id="card-${p.filename}">
          <img src="${p.url}">
          <button onclick="approve('${p.filename}')">Approve ✓</button>
          <button class="reject" onclick="reject('${p.filename}')">Reject ✗</button>
        </div>
      `).join('');
}

async function approve(filename) {
    await fetch('/admin/approve/' + filename, { method: 'POST' });
    document.getElementById('card-' + filename).remove();
}

async function reject(filename) {
    await fetch('/admin/reject/' + filename, { method: 'POST' });
    document.getElementById('card-' + filename).remove();
}

async function addProduct() {
    const imageFile = document.getElementById('product-image-file').files[0];
    if (!imageFile) {
        document.getElementById('product-status').textContent = 'Please choose an image :3';
        return;
    }

    const imageForm = new FormData();
    imageForm.append('image', imageFile);

    const imageRes = await fetch('/admin/upload-image', {
        method: 'POST',
        body: imageForm
    });
    const imageData = await imageRes.json();
    if (!imageData.success) {
        document.getElementById('product-status').textContent = 'Image upload failed :(';
        return;
    }

    const body = {
        category: document.getElementById('product-category').value,
        name: document.getElementById('product-name').value,
        description: document.getElementById('product-description').value,
        price: document.getElementById('product-price').value,
        image: imageData.path
    };

    const res = await fetch('/admin/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
    });

    const data = await res.json();
    document.getElementById('product-status').textContent = data.success
        ? `Added "${data.product.name}" successfully :3`
        : 'Something went wrong :(';
}

document.getElementById('product-image-file').addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const preview = document.getElementById('image-preview');
    preview.src = URL.createObjectURL(file);
    preview.style.display = 'block';
    document.getElementById('image-preview-label').textContent = file.name;
});