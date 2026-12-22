// News titles come from outside, so escape everything before it goes into HTML
const esc = (value) => String(value ?? 'N/A').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

const formatPrice = (n) =>
    '$' + n.toLocaleString('en-US', n >= 1 ? { minimumFractionDigits: 2, maximumFractionDigits: 2 } : { maximumSignificantDigits: 4 });

const formatChange = (n) =>
    n == null ? '' : `<span class="${n >= 0 ? 'up' : 'down'}">${n >= 0 ? '+' : ''}${n.toFixed(2)}%</span>`;

const formatTime = (iso) =>
    new Date(iso).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });

const TONE_CLASS = { Positive: 'up', Negative: 'down' };

const infoCard = (d) => `
    <div class="card">
        <h3>${esc(d.full_name)} (${esc(d.coin)})</h3>
        <p>Price: ${formatPrice(d.price_usd)}</p>
        <p>Market cap: ${esc(d.market_cap_usd)}</p>
        <p>Launched: ${esc(d.launch_date)}</p>
        <p>Consensus: ${esc(d.consensus)}</p>
    </div>`;

const priceCard = (d) => `
    <div class="card price-card">
        <span>${esc(d.full_name)}</span>
        <span style="text-align:right">${formatPrice(d.price_usd)}<br>${formatChange(d.change_24h)}</span>
    </div>`;

const newsCard = (d) => `
    <div class="card news-card">
        <h3><a href="${esc(d.link)}" target="_blank" rel="noopener">${esc(d.title)}</a></h3>
        <p>${esc(d.source)}, ${formatTime(d.time_utc)}</p>
        <p>Tone: <span class="${TONE_CLASS[d.tone] || ''}">${esc(d.tone)}</span>${d.coins.length ? ` | ${esc(d.coins.join(', '))}` : ''}</p>
    </div>`;

const sentimentCard = (d) => `
    <div class="card">
        <h3>${esc(d.label)}: ${Number(d.score)}</h3>
        <p>${esc(d.mood)}</p>
        <div class="meter"><div style="width:${Number(d.score)}%"></div></div>
    </div>`;

async function load(endpoint, containerId, render) {
    const container = document.getElementById(containerId);
    try {
        const response = await fetch(endpoint);
        const data = await response.json();
        if (!response.ok) throw new Error(data.error);
        container.innerHTML = `<div class="grid-cards">${data.map(render).join('')}</div>`;
    } catch (error) {
        console.error(endpoint, error);
        container.innerHTML = '<p class="error">Could not load this section. Press Refresh to try again.</p>';
    }
}

function loadAll() {
    load('/api/general_info', 'general-info-container', infoCard);
    load('/api/prices', 'prices-container', priceCard);
    load('/api/news', 'news-container', newsCard);
    load('/api/sentiment', 'sentiment-container', sentimentCard);
}

document.getElementById('refresh-btn').addEventListener('click', loadAll);
loadAll();
