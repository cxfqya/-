function getId(){return new URLSearchParams(location.search).get('id')}
async function loadRanking(){
  const id=getId();
  const res=await fetch(`/api/regions/${id}/rankings`);
  if(!res.ok){document.getElementById('regionTitle').textContent='地区不存在';return;}
  const data=await res.json();
  document.getElementById('regionTitle').textContent=`${data.region.name} 腕力榜`;
  document.getElementById('regionMeta').textContent=`${data.region.province} · ${data.region.city}`;
  const list=document.getElementById('rankingList');
  list.innerHTML=data.rankings.map((a,i)=>`
    <article class="row">
      <div class="rank">#${i+1}</div>
      <img class="avatar" src="${a.avatar_url||'https://api.dicebear.com/9.x/thumbs/svg?seed=default'}" alt="${a.athlete_name}"/>
      <div>
        <div class="name">${a.athlete_name}</div>
        <div class="meta">${a.club_name} · ${a.style_tag}</div>
      </div>
      <div class="score">${a.arm_power_score}</div>
    </article>
  `).join('');
}
loadRanking();
