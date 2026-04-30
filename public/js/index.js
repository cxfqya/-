async function loadRegions() {
  const grid = document.getElementById('regionGrid');
  const res = await fetch('/api/regions');
  const regions = await res.json();
  if (!regions.length) {
    grid.innerHTML = '<p>暂无地区数据，请先执行 npm run init-db 初始化。</p>';
    return;
  }
  grid.innerHTML = regions.map(r => `
    <a class="region-card" href="/region.html?id=${r.id}">
      <span class="tag">${r.province} · ${r.city}</span>
      <h3>${r.name}</h3>
      <small>点击查看当地腕力排行榜</small>
    </a>
  `).join('');
}
loadRegions();
