const express = require('express');
const app = express();
const port = 3000;

app.use(express.json());

// Root: GET /
app.get('/', (req, res) => {
  res.send('Сервер работает. Доступные маршруты: /products');
});

let products = []; // [{id: 1, name: 'Товар1', price: 100}]

// CREATE: POST /products {name: 'Товар', price: 200}
app.post('/products', (req, res) => {
  const { name, price } = req.body;
  const newProduct = { id: Date.now(), name, price: Number(price) };
  products.push(newProduct);
  res.status(201).json(newProduct);
});

// READ all: GET /products
app.get('/products', (req, res) => {
  res.json(products);
});

// READ one: GET /products/1
app.get('/products/:id', (req, res) => {
  const product = products.find(p => p.id == req.params.id);
  if (!product) return res.status(404).json({ error: 'Не найден' });
  res.json(product);
});

// PATCH /products/1 {name: 'Новый', price: 300}
app.patch('/products/:id', (req, res) => {
  const product = products.find(p => p.id == req.params.id);
  if (!product) return res.status(404).json({ error: 'Не найден' });
  if (req.body.name !== undefined) product.name = req.body.name;
  if (req.body.price !== undefined) product.price = Number(req.body.price);
  res.json(product);
});

//  DELETE /products/1
app.delete('/products/:id', (req, res) => {
  const index = products.findIndex(p => p.id == req.params.id);
  if (index === -1) return res.status(404).json({ error: 'Не найден' });
  products.splice(index, 1);
  res.json({ message: 'Удален' });
});

app.listen(port, () => {
  console.log(`Сервер запущен на http://localhost:${port}`);
});
