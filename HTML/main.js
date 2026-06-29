fetch('/photo-of-week')
    .then(r => r.json())
    .then(data => {
        if (data.photo) {
            document.getElementById('week-photo').src = data.photo;
            document.getElementById('week-photo').style.display = 'block';
            document.getElementById('no-photo').style.display = 'none';
        }
    });

async function submitPhoto() {
    const file = document.getElementById('photo-input').files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('photo', file);

    document.getElementById('upload-status').textContent = 'Uploading...';

    const res = await fetch('/submit-photo', {
        method: 'POST',
        body: formData
    });

    const data = await res.json();
    document.getElementById('upload-status').textContent = data.success
        ? 'Submitted! Check back soon to see if you get featured :3'
        : 'Something went wrong :(';
}