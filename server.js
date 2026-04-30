require('dotenv').config();
const express = require('express');
const path = require('path');
const mysql = require('mysql2/promise');

const app = express();
const PORT = process.env.PORT || 3000;

const pool = mysql.createPool({
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'wrist_power_rank',
  waitForConnections: true,
  connectionLimit: 10
});

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

app.get('/api/regions', async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT id, name, province, city, banner_color, created_at FROM regions ORDER BY province, city, name'
    );
    res.json(rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: '加载地区失败' });
  }
});

app.get('/api/regions/:id/rankings', async (req, res) => {
  try {
    const { id } = req.params;
    const [regions] = await pool.query('SELECT * FROM regions WHERE id = ?', [id]);
    if (!regions.length) return res.status(404).json({ message: '地区不存在' });

    const [rankings] = await pool.query(
      `SELECT id, athlete_name, club_name, arm_power_score, style_tag, avatar_url
       FROM rankings WHERE region_id = ? ORDER BY arm_power_score DESC, athlete_name ASC`,
      [id]
    );

    res.json({ region: regions[0], rankings });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: '加载排行榜失败' });
  }
});

app.get('/', (req, res) => res.sendFile(path.join(__dirname, 'public/index.html')));
app.get('/region.html', (req, res) => res.sendFile(path.join(__dirname, 'public/region.html')));

app.listen(PORT, () => {
  console.log(`中国腕力排行榜已启动: http://localhost:${PORT}`);
});
