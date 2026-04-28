require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { Sequelize, DataTypes } = require('sequelize');
const { createClient } = require('redis');

const PORT = process.env.PORT || 3000;
const SERVER_ID = process.env.SERVER_ID || 'local';
const DATABASE_URL = process.env.DATABASE_URL || 'postgres://demo_user:demo_pass@localhost:5432/demo_db';
const REDIS_URL = process.env.REDIS_URL || 'redis://127.0.0.1:6379';

const app = express();
app.use(express.json());
app.use(cors());

const sequelize = new Sequelize(DATABASE_URL, {
  dialect: 'postgres',
  logging: false,
});

function unixSeconds() {
  return Math.floor(Date.now() / 1000);
}

const User = sequelize.define('User', {
  first_name: { type: DataTypes.STRING, allowNull: false },
  last_name: { type: DataTypes.STRING, allowNull: false },
  age: { type: DataTypes.INTEGER, allowNull: false },
  created_at: { type: DataTypes.BIGINT, allowNull: false, defaultValue: unixSeconds },
  updated_at: { type: DataTypes.BIGINT, allowNull: false, defaultValue: unixSeconds },
}, {
  tableName: 'users',
  timestamps: false,
});

const Product = sequelize.define('Product', {
  name: { type: DataTypes.STRING, allowNull: false },
  price: { type: DataTypes.INTEGER, allowNull: false },
  description: { type: DataTypes.STRING, allowNull: false },
  created_at: { type: DataTypes.BIGINT, allowNull: false, defaultValue: unixSeconds },
  updated_at: { type: DataTypes.BIGINT, allowNull: false, defaultValue: unixSeconds },
}, {
  tableName: 'products',
  timestamps: false,
});

User.beforeCreate((user) => {
  const now = unixSeconds();
  user.created_at = now;
  user.updated_at = now;
});

User.beforeUpdate((user) => {
  user.updated_at = unixSeconds();
});

Product.beforeCreate((product) => {
  const now = unixSeconds();
  product.created_at = now;
  product.updated_at = now;
});

Product.beforeUpdate((product) => {
  product.updated_at = unixSeconds();
});

const redisClient = createClient({ url: REDIS_URL });
let redisReady = false;

redisClient.on('error', (err) => {
  console.error('Redis error:', err.message);
  redisReady = false;
});

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function connectDbWithRetry(retries = 10, waitMs = 2000) {
  for (let i = 1; i <= retries; i += 1) {
    try {
      await sequelize.authenticate();
      return;
    } catch (err) {
      console.log(`[${SERVER_ID}] DB not ready (${i}/${retries}). Retrying...`);
      await delay(waitMs);
    }
  }
  throw new Error('PostgreSQL connection failed after retries');
}

async function connectRedisWithRetry(retries = 10, waitMs = 2000) {
  for (let i = 1; i <= retries; i += 1) {
    try {
      await redisClient.connect();
      redisReady = true;
      return;
    } catch (err) {
      console.log(`[${SERVER_ID}] Redis not ready (${i}/${retries}). Retrying...`);
      await delay(waitMs);
    }
  }
}

function cacheMiddleware(keyBuilder, ttl) {
  return async (req, res, next) => {
    if (!redisReady) return next();

    try {
      const key = keyBuilder(req);
      const cached = await redisClient.get(key);
      if (cached) {
        return res.json({ source: 'cache', server: SERVER_ID, data: JSON.parse(cached) });
      }
      req.cacheKey = key;
      req.cacheTTL = ttl;
      return next();
    } catch (err) {
      console.error('Cache read error:', err.message);
      return next();
    }
  };
}

async function saveToCache(key, data, ttl) {
  if (!redisReady || !key) return;
  try {
    await redisClient.set(key, JSON.stringify(data), { EX: ttl });
  } catch (err) {
    console.error('Cache save error:', err.message);
  }
}

async function invalidateCache(prefix, id) {
  if (!redisReady) return;
  try {
    await redisClient.del(`${prefix}:all`);
    if (id) await redisClient.del(`${prefix}:${id}`);
  } catch (err) {
    console.error('Cache invalidate error:', err.message);
  }
}

app.get('/', (req, res) => {
  res.json({ message: 'ok', server: SERVER_ID });
});

// Users
app.get('/api/users', cacheMiddleware(() => 'users:all', 60), async (req, res) => {
  const users = await User.findAll();
  await saveToCache(req.cacheKey, users, req.cacheTTL);
  res.json({ source: 'server', server: SERVER_ID, data: users });
});

app.get('/api/users/:id', cacheMiddleware((req) => `users:${req.params.id}`, 60), async (req, res) => {
  const user = await User.findByPk(req.params.id);
  if (!user) return res.status(404).json({ error: 'User not found' });
  await saveToCache(req.cacheKey, user, req.cacheTTL);
  return res.json({ source: 'server', server: SERVER_ID, data: user });
});

app.post('/api/users', async (req, res) => {
  try {
    const user = await User.create(req.body);
    await invalidateCache('users');
    return res.status(201).json(user);
  } catch (err) {
    return res.status(400).json({ error: err.message });
  }
});

app.patch('/api/users/:id', async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id);
    if (!user) return res.status(404).json({ error: 'User not found' });
    await user.update(req.body);
    await invalidateCache('users', req.params.id);
    return res.json(user);
  } catch (err) {
    return res.status(400).json({ error: err.message });
  }
});

app.delete('/api/users/:id', async (req, res) => {
  const deleted = await User.destroy({ where: { id: req.params.id } });
  if (!deleted) return res.status(404).json({ error: 'User not found' });
  await invalidateCache('users', req.params.id);
  return res.json({ message: 'Deleted successfully' });
});

// Products
app.get('/api/products', cacheMiddleware(() => 'products:all', 600), async (req, res) => {
  const products = await Product.findAll();

  await saveToCache(req.cacheKey, products, req.cacheTTL);
  res.json({ source: 'server', server: SERVER_ID, data: products });
});

app.get('/api/products/:id', cacheMiddleware((req) => `products:${req.params.id}`, 600), async (req, res) => {
  const product = await Product.findByPk(req.params.id);
  if (!product) return res.status(404).json({ error: 'Product not found' });
  await saveToCache(req.cacheKey, product, req.cacheTTL);
  return res.json({ source: 'server', server: SERVER_ID, data: product });
});

app.post('/api/products', async (req, res) => {
  try {
    const product = await Product.create(req.body);
    await invalidateCache('products');
    return res.status(201).json(product);
  } catch (err) {
    return res.status(400).json({ error: err.message });
  }
});

async function start() {
  await connectDbWithRetry();
  await sequelize.sync();
  await connectRedisWithRetry();

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[${SERVER_ID}] Server running on port ${PORT}`);
  });
}

start().catch((err) => {
  console.error('Startup error:', err.message);
  process.exit(1);
});
