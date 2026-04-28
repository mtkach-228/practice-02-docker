const express = require('express');
const { Pool } = require('pg');
const Redis = require('ioredis');

const app = express();
app.use(express.json());

// Підключення до БД
const pool = new Pool({
  connectionString: process.env.DATABASE_URL
});

// Підключення до Redis
const redis = new Redis(process.env.REDIS_URL);

// Healthcheck endpoint (Обов'язково за завданням!)
app.get('/health', (req, res) => {
  res.status(200).json({ status: "ok" });
});

// Роут для додавання RSS-стрічки
app.post('/feeds', async (req, res) => {
  const { url, name } = req.body;
  try {
    const result = await pool.query(
      'INSERT INTO feeds (url, name) VALUES ($1, $2) RETURNING *',
      [url, name]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

const PORT = 3000;
app.listen(PORT, () => {
  console.log(`RSS Aggregator running on port ${PORT}`);
});