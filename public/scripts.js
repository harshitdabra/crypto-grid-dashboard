const $ = (id) => document.getElementById(id);
const state = { coins: [], news: [], mood: [], picked: null };

// News titles come from outside, so escape everything before it goes into HTML
const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const price = (n) =>
    '$' + n.toLocaleString('en-US', n >= 1 ? { minimumFractionDigits: 2, maximumFractionDigits: 2 } : { maximumSignificantDigits: 4 });
const change = (n) => `${n > 0 ? '+' : n < 0 ? '\u2212' : ''}${Math.abs(n).toFixed(2)}%`;
const ago = (iso) => {
    const mins = Math.max(1, Math.round((Date.now() - new Date(iso)) / 60000));
    if (mins < 60) return `${mins} min ago`;
    const hours = Math.round(mins / 60);
    return hours < 24 ? `${hours} hour${hours === 1 ? '' : 's'} ago` : new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
};

function drawSummary() {
    const { coins, mood } = state;
    if (!coins.length) return;
    const up = coins.filter((c) => c.change_24h > 0).length;
    const moves = up === coins.length ? 'Every coin is up today' : up === 0 ? 'Every coin is down today' : `${up} of ${coins.length} coins are up today`;
    $('summary').textContent = mood.length ? `${moves}. The mood is ${mood[0].mood.toLowerCase()}.` : `${moves}.`;
}

function drawMood() {
    const [now, ...past] = state.mood;
    if (!now) return;
    const score = Number(now.score);
    $('mood').innerHTML = `
        <div class="mood-top"><h2>Fear &amp; Greed Index</h2>
            <p class="past">${past.map((p) => `<span>${esc(p.label)} <b>${Number(p.score)}</b></span>`).join('')}</p></div>
        <div class="scale" role="img" aria-label="${score} out of 100, ${esc(now.mood)}">
            <div class="fill" style="width:${score}%"></div>
            <div class="pin now" style="left:${score}%"><b style="${score > 70 ? 'left:auto;right:0' : ''}">${score}, ${esc(now.mood.toLowerCase())}</b></div>
            <div class="ends"><span>0, extreme fear</span><span>100, extreme greed</span></div>
        </div>`;
}

function drawPrices() {
    const max = Math.max(1, ...state.coins.map((c) => Math.abs(c.change_24h ?? 0)));
    const rows = state.coins.map((c) => {
        const v = c.change_24h ?? 0;
        const bar = `<i class="${v < 0 ? 'neg' : ''}" style="width:${(Math.abs(v) / max) * 100}%"></i>`;
        const open = state.picked === c.coin;
        return `<button class="row" data-coin="${esc(c.coin)}" aria-pressed="${open}">
            <span class="name">${esc(c.full_name)}<small>${esc(c.coin)}</small></span>
            <span class="right">${price(c.price_usd)}</span>
            <span class="move"><span class="half">${v < 0 ? bar : ''}</span><span class="half">${v > 0 ? bar : ''}</span><span class="right">${change(v)}</span></span>
            <span class="right cap">${esc(c.market_cap_usd)}</span></button>
            ${open ? `<p class="facts">Live since ${esc(c.launch_date.slice(0, 4))}. Runs on ${esc(c.consensus)}.<span class="phone"> Market cap ${esc(c.market_cap_usd)}.</span></p>` : ''}`;
    });
    $('prices').innerHTML = `<div class="row head"><span>Coin</span><span class="right">Price</span><span class="right">Past 24 hours</span><span class="right cap">Market cap</span></div>${rows.join('')}`;
    $('prices').querySelectorAll('button').forEach((b) => {
        b.onclick = () => {
            state.picked = state.picked === b.dataset.coin ? null : b.dataset.coin;
            drawPrices();
            drawNews();
            $('prices').querySelector(`[data-coin="${b.dataset.coin}"]`).focus({ preventScroll: true });
        };
    });
}

function drawNews() {
    const coin = state.coins.find((c) => c.coin === state.picked);
    const list = coin ? state.news.filter((n) => n.coins.includes(coin.coin)) : state.news;
    $('news-hint').innerHTML = coin
        ? `Showing ${esc(coin.full_name)}. <button class="clear">Show all headlines</button>`
        : 'Latest from Cointelegraph and Decrypt.';
    const clear = $('news-hint').querySelector('button');
    if (clear) clear.onclick = () => { state.picked = null; drawPrices(); drawNews(); };
    $('news').innerHTML = list.length
        ? list.map((n) => `<article><a href="${esc(n.link)}" target="_blank" rel="noopener">${esc(n.title)}</a>
            <p>${esc(n.source)}, ${ago(n.time_utc)}${n.tone === 'Neutral' ? '' : `. ${esc(n.tone)} tone`}</p></article>`).join('')
        : `<p class="status">No current headline mentions ${esc(coin?.full_name)}.</p>`;
}

async function get(url) {
    const res = await fetch(url);
    const data = await res.json();
    if (!res.ok) throw new Error(data.error);
    return data;
}

async function loadAll() {
    const button = $('refresh-btn');
    button.disabled = true;
    const [info, prices, news, mood] = await Promise.allSettled(
        ['general_info', 'prices', 'news', 'sentiment'].map((p) => get(`/api/${p}`))
    );
    if (info.status === 'fulfilled' && prices.status === 'fulfilled') {
        const moves = Object.fromEntries(prices.value.map((p) => [p.coin, p.change_24h]));
        state.coins = info.value.map((c) => ({ ...c, change_24h: moves[c.coin] }));
        drawPrices();
        $('updated').textContent = `Updated ${new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}`;
    } else if (!state.coins.length) {
        $('prices').innerHTML = '<p class="status">Prices did not load. Press Refresh to try again.</p>';
        $('summary').textContent = 'Prices are not loading right now';
    }
    if (news.status === 'fulfilled') {
        state.news = news.value;
        drawNews();
    } else if (!state.news.length) {
        $('news').innerHTML = '<p class="status">Headlines did not load. Press Refresh to try again.</p>';
    }
    if (mood.status === 'fulfilled') {
        state.mood = mood.value;
        drawMood();
    }
    drawSummary();
    button.disabled = false;
}

$('refresh-btn').onclick = loadAll;
loadAll();
