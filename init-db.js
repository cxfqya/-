require('dotenv').config();
const mysql = require('mysql2/promise');

async function init() {
  const conn = await mysql.createConnection({
    host: process.env.DB_HOST || '127.0.0.1',
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || ''
  });

  const dbName = process.env.DB_NAME || 'wrist_power_rank';
  await conn.query(`CREATE DATABASE IF NOT EXISTS \`${dbName}\` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`);
  await conn.query(`USE \`${dbName}\``);

  await conn.query(`
    CREATE TABLE IF NOT EXISTS regions (
      id INT PRIMARY KEY AUTO_INCREMENT,
      name VARCHAR(100) NOT NULL,
      province VARCHAR(60) NOT NULL,
      city VARCHAR(60) NOT NULL,
      banner_color VARCHAR(20) DEFAULT '#22d3ee',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);

  await conn.query(`
    CREATE TABLE IF NOT EXISTS rankings (
      id INT PRIMARY KEY AUTO_INCREMENT,
      region_id INT NOT NULL,
      athlete_name VARCHAR(80) NOT NULL,
      club_name VARCHAR(100) NOT NULL,
      arm_power_score INT NOT NULL,
      style_tag VARCHAR(60) NOT NULL,
      avatar_url VARCHAR(255) DEFAULT '',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      CONSTRAINT fk_region FOREIGN KEY (region_id) REFERENCES regions(id) ON DELETE CASCADE
    )
  `);

  const [countRows] = await conn.query('SELECT COUNT(*) AS total FROM regions');
  if (countRows[0].total === 0) {
    await conn.query(`INSERT INTO regions (name, province, city, banner_color) VALUES
      ('华北铁腕联盟', '北京', '北京', '#38bdf8'),
      ('中原擎天榜', '河南', '郑州', '#22c55e'),
      ('珠三角爆发力榜', '广东', '广州', '#f97316')`);

    await conn.query(`INSERT INTO rankings (region_id, athlete_name, club_name, arm_power_score, style_tag, avatar_url) VALUES
      (1, '张擎天', '京城铁臂会', 988, '爆发流', 'https://api.dicebear.com/9.x/thumbs/svg?seed=zhang'),
      (1, '王北斗', '北境角力社', 965, '控腕流', 'https://api.dicebear.com/9.x/thumbs/svg?seed=wang'),
      (2, '李破军', '中原猛虎机械臂', 972, '耐力流', 'https://api.dicebear.com/9.x/thumbs/svg?seed=li'),
      (2, '刘重山', '洛城铁手团', 951, '防反流', 'https://api.dicebear.com/9.x/thumbs/svg?seed=liu'),
      (3, '陈烈', '南海力量站', 982, '闪压流', 'https://api.dicebear.com/9.x/thumbs/svg?seed=chen'),
      (3, '赵云锋', '羊城重锤馆', 960, '全能流', 'https://api.dicebear.com/9.x/thumbs/svg?seed=zhao')`);
  }

  await conn.end();
  console.log('MySQL 数据库初始化完成 ✅');
}

init().catch((err) => {
  console.error('初始化失败:', err);
  process.exit(1);
});
