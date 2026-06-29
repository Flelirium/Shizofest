const express = require('express');
const multer = require('multer');
const session = require('express-session');
const path = require('path');
const fs = require('fs');
const app = express();
const products = require('./products.json');

const ADMIN_PASSWORD = 'SceneIsRad';

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(session({
  secret: 'SceneIsFun',
  resave: false,
  saveUninitialized: false
}));

app.use(express.static('HTML'));
app.use('/uploads', express.static('uploads'));
app.use('/CSS', express.static('CSS'));
app.use('/Images', express.static('Images'));
app.use('/main.js', express.static('HTML/main.js'));
app.use('/shop.js', express.static('HTML/shop.js'));

['uploads/pending', 'uploads/approved'].forEach(dir => {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
});

const storage = multer.diskStorage({
  destination: './uploads/pending',
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname));
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowed = /jpeg|jpg|png|gif|webp/;
    allowed.test(path.extname(file.originalname).toLowerCase())
      ? cb(null, true)
      : cb(new Error('Images only!'));
  }
});

function requireAdmin(req, res, next) {
  if (req.session.isAdmin) return next();
  res.status(401).json({ error: 'Not logged in' });
}

app.post('/submit-photo', upload.single('photo'), (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No file uploaded' });
  res.json({ success: true, message: 'Photo submitted for review!' });
});

app.get('/photo-of-week', (req, res) => {
  const files = fs.readdirSync('./uploads/approved/');
  if (files.length === 0) return res.json({ photo: null });

  const latest = files.sort().reverse()[0];
  res.json({ photo: '/uploads/approved/' + latest });
});

app.post('/admin/login', (req, res) => {
  if (req.body.password === ADMIN_PASSWORD) {
    req.session.isAdmin = true;
    res.json({ success: true });
  } else {
    res.status(401).json({ error: 'Wrong password' });
  }
});

app.post('/admin/logout', (req, res) => {
  req.session.destroy();
  res.json({ success: true });
});

app.get('/admin/pending', requireAdmin, (req, res) => {
  const files = fs.readdirSync('./uploads/pending/');
  res.json({ photos: files.map(f => ({ filename: f, url: '/uploads/pending/' + f })) });
});

app.post('/admin/approve/:filename', requireAdmin, (req, res) => {
  const filename = req.params.filename;
  const from = `./uploads/pending/${filename}`;
  const to = `./uploads/approved/${filename}`;

  if (!fs.existsSync(from)) return res.status(404).json({ error: 'File not found' });

  fs.readdirSync('./uploads/approved/').forEach(f => {
    fs.unlinkSync(`./uploads/approved/${f}`);
  });

  fs.renameSync(from, to);
  res.json({ success: true });
});

app.post('/admin/reject/:filename', requireAdmin, (req, res) => {
  const filename = req.params.filename;
  const filepath = `./uploads/pending/${filename}`;
  if (!fs.existsSync(filepath)) return res.status(404).json({ error: 'File not found' });
  fs.unlinkSync(filepath);
  res.json({ success: true });
});

app.get('/products/:category', (req, res) => {
  const category = req.params.category.toLowerCase();
  if (!products[category]) return res.status(404).json({ error: 'Category not found' });
  res.json({ products: products[category] });
});

app.get('/shop/:category', (req, res) => {
  res.sendFile(path.join(__dirname, 'HTML', 'shop.html'));
});

app.get('/shop', (req, res) => {
  res.sendFile(path.join(__dirname, 'HTML', 'shop.html'));
});

app.get('/home', (req, res) => {
  res.sendFile(path.join(__dirname, 'HTML', 'index.html'));
});

app.put('/products/:category/:id', requireAdmin, (req, res) => {
  const category = req.params.category.toLowerCase();
  const id = parseInt(req.params.id);
  const { price } = req.body;

  if (!products[category]) return res.status(404).json({ error: 'Category not found' });

  const product = products[category].find(p => p.id === id);
  if (!product) return res.status(404).json({ error: 'Product not found' });

  product.price = parseFloat(price);

  fs.writeFileSync('./products.json', JSON.stringify(products, null, 2));
  res.json({ success: true, product });
});

app.post('/admin/products', requireAdmin, (req, res) => {
  const { category, name, description, price, image } = req.body;

  if (!products[category]) return res.status(404).json({ error: 'Category not found' });

  const allProducts = Object.values(products).flat();
  const newId = allProducts.length > 0 ? Math.max(...allProducts.map(p => p.id)) + 1 : 1;

  const newProduct = {
    id: newId,
    name,
    description,
    price: parseFloat(price),
    image
  };

  products[category].push(newProduct);
  fs.writeFileSync('./products.json', JSON.stringify(products, null, 2));
  res.json({ success: true, product: newProduct });
});

const productImageStorage = multer.diskStorage({
  destination: './Images',
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname));
  }
});

const uploadProductImage = multer({
  storage: productImageStorage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowed = /jpeg|jpg|png|gif|webp/;
    allowed.test(path.extname(file.originalname).toLowerCase())
      ? cb(null, true)
      : cb(new Error('Images only!'));
  }
});

app.post('/admin/upload-image', requireAdmin, uploadProductImage.single('image'), (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No file uploaded' });
  res.json({ success: true, path: '/Images/' + req.file.filename });
});

app.use('/admin', express.static('admin'));

app.listen(3000, () => console.log('Fulgentius running on port 3000 :3'));