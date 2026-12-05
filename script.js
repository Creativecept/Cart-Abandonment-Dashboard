// 01. Original cart records (values stored in cents)
const originalCarts = [
  {
    "id": 1,
    "name": "Sarah Johnson",
    "email": "sarah.j@email.com",
    "products": [
      "🎧 Wireless Headphones",
      "📱 Phone Case ×2"
    ],
    "cents": 13997,
    "hours": 2,
    "device": "mobile",
    "emailStatus": "sent",
    "sent": 1,
    "status": "active"
  },
  {
    "id": 2,
    "name": "Michael Chen",
    "email": "mchen@email.com",
    "products": [
      "⌚ Smart Watch",
      "⚡ Watch Band"
    ],
    "cents": 33998,
    "hours": 24,
    "device": "desktop",
    "emailStatus": "opened",
    "sent": 2,
    "status": "active"
  },
  {
    "id": 3,
    "name": "Emma Williams",
    "email": "emma.w@email.com",
    "products": [
      "💻 Laptop Stand",
      "🖱️ Wireless Mouse",
      "⌨️ Keyboard"
    ],
    "cents": 16497,
    "hours": 6,
    "device": "desktop",
    "emailStatus": "pending",
    "sent": 0,
    "status": "active"
  },
  {
    "id": 4,
    "name": "James Rodriguez",
    "email": "james.r@email.com",
    "products": [
      "🔊 Bluetooth Speaker"
    ],
    "cents": 12999,
    "hours": 48,
    "device": "tablet",
    "emailStatus": "clicked",
    "sent": 3,
    "status": "recovered"
  },
  {
    "id": 5,
    "name": "Olivia Martinez",
    "email": "olivia.m@email.com",
    "products": [
      "🏃 Fitness Tracker",
      "🧘 Yoga Mat"
    ],
    "cents": 17998,
    "hours": 12,
    "device": "mobile",
    "emailStatus": "bounced",
    "sent": 1,
    "status": "active"
  },
  {
    "id": 6,
    "name": "David Kim",
    "email": "david.k@email.com",
    "products": [
      "🖱️ Gaming Mouse",
      "🎮 Mouse Pad",
      "🔌 USB Cable ×2"
    ],
    "cents": 11596,
    "hours": 24,
    "device": "desktop",
    "emailStatus": "sent",
    "sent": 2,
    "status": "active"
  },
  {
    "id": 7,
    "name": "Sophia Anderson",
    "email": "sophia.a@email.com",
    "products": [
      "💡 Smart Light Bulbs ×3"
    ],
    "cents": 13497,
    "hours": 4,
    "device": "mobile",
    "emailStatus": "pending",
    "sent": 0,
    "status": "active"
  },
  {
    "id": 8,
    "name": "Alex Thompson",
    "email": "alex.t@email.com",
    "products": [
      "🔋 Portable Charger ×2",
      "🔌 USB-C Cable ×3"
    ],
    "cents": 12495,
    "hours": 72,
    "device": "tablet",
    "emailStatus": "opened",
    "sent": 3,
    "status": "active"
  }
];

// 02. State, configuration and utilities
const storageKey = 'cart-dashboard-v1';
const $ = (id) => document.getElementById(id);
const money = (cents) => new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD'
}).format(cents / 100);
const percent = (count, total) => total ? (count / total * 100).toFixed(1) : '0.0';
const sum = (items, key) => items.reduce((total, item) => total + item[key], 0);
const clone = () => originalCarts.map((cart) => ({ ...cart, products: [...cart.products] }));
const deviceIcons = { mobile: '📱', desktop: '💻', tablet: '📲' };
const emailIcons = { pending: '⏳', sent: '✉️', opened: '📖', clicked: '✅', bounced: '❌' };
const controlIds = ['search', 'device', 'email-status', 'status', 'sort'];

function readStorage(key) {
  try {
    return JSON.parse(localStorage.getItem(key));
  } catch {
    return null;
  }
}

function writeStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    $('notice').textContent = 'Browser storage is unavailable; changes last for this session only.';
  }
}

const saved = readStorage(storageKey);
let carts = clone().map((cart) => {
  const update = Array.isArray(saved) ? saved.find((item) => item.id === cart.id) : null;
  if (!update || !['active', 'recovered'].includes(update.status) ||
      !Object.hasOwn(emailIcons, update.emailStatus) ||
      !Number.isSafeInteger(update.sent) || update.sent < 0) {
    return cart;
  }
  return { ...cart, status: update.status, emailStatus: update.emailStatus, sent: update.sent };
});

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[character]);
}

function timeLabel(hours) {
  return hours >= 24 ? `${hours / 24}d ago` : `${hours}h ago`;
}

// 03. Reusable UI components
function metricCard({ title, value, subtitle, color, icon }) {
  return `
    <article class="metric-card">
      <div class="metric-header">
        <div class="metric-info">
          <h3>${escapeHTML(title)}</h3>
          <div class="metric-value">${escapeHTML(value)}</div>
          <p class="metric-subtext">${escapeHTML(subtitle)}</p>
        </div>
        
      </div>
    </article>
  `;
}

function progressItem(label, count, total, color, icon = '') {
  const share = percent(count, total);
  return `
    <div class="stat-item">
      <div class="stat-label">
        <span class="stat-name">${escapeHTML(label)}</span>
        <span>${count} (${share}%)</span>
      </div>
      <div class="stat-bar" role="progressbar" aria-label="${escapeHTML(label)} share"
        aria-valuemin="0" aria-valuemax="100" aria-valuenow="${share}">
        <div class="stat-fill ${color}" style="width: ${share}%"></div>
      </div>
    </div>
  `;
}

function statusBadge(status, icon = '') {
  return `<span class="status-badge ${status}">${escapeHTML(status)}</span>`;
}

function cartRow(cart) {
  const recovered = cart.status === 'recovered';
  return `
    <tr>
      <td>
        <div class="customer-info">
          <span class="customer-name">${escapeHTML(cart.name)}</span>
          <span class="customer-email">${escapeHTML(cart.email)}</span>
        </div>
      </td>
      <td>
        <div class="products-list">
          ${cart.products.map((product) => `<span class="product-tag">${escapeHTML(product.replace(/^[^\p{L}\p{N}]+/u, ''))}</span>`).join('')}
        </div>
      </td>
      <td class="cart-value">${money(cart.cents)}</td>
      <td class="time-badge">${timeLabel(cart.hours)}</td>
      <td class="device-badge">${cart.device}</td>
      <td>${statusBadge(cart.emailStatus, emailIcons[cart.emailStatus])}</td>
      <td>${cart.sent}</td>
      <td>${statusBadge(cart.status, recovered ? '✓' : '⚠️')}</td>
      <td>
        <div class="row-actions">
          <button type="button" data-id="${cart.id}" data-action="email"
            aria-label="Simulate recovery email for ${escapeHTML(cart.name)}" ${recovered ? 'disabled' : ''}>Simulate email</button>
          <button type="button" data-id="${cart.id}" data-action="recover"
            aria-label="Mark ${escapeHTML(cart.name)} cart as recovered" ${recovered ? 'disabled' : ''}>Mark recovered</button>
        </div>
      </td>
    </tr>
  `;
}

// 04. Derived analytics (all records, independent of filters)
function renderAnalytics() {
  const recovered = carts.filter((cart) => cart.status === 'recovered');
  const active = carts.filter((cart) => cart.status === 'active');
  const total = carts.length;
  const rate = percent(recovered.length, total);
  const metrics = [
    { title: 'Total Abandoned', value: total, subtitle: '68.5% abandonment rate (supplied)', color: 'red', icon: '🛒' },
    { title: 'Potential Revenue', value: money(sum(active, 'cents')), subtitle: `Avg active cart: ${money(active.length ? Math.round(sum(active, 'cents') / active.length) : 0)}`, color: 'amber', icon: '💰' },
    { title: 'Recovery Rate', value: `${rate}%`, subtitle: `${money(sum(recovered, 'cents'))} recovered`, color: 'green', icon: '📈' },
    { title: 'Recovery Emails', value: sum(carts, 'sent'), subtitle: `${carts.filter((cart) => ['opened', 'clicked'].includes(cart.emailStatus)).length} carts opened or clicked`, color: 'blue', icon: '✉️' }
  ];
  $('metrics').innerHTML = metrics.map(metricCard).join('');

  const devices = [ ['mobile', 'Mobile', 'purple'], ['desktop', 'Desktop', 'indigo'], ['tablet', 'Tablet', 'blue'] ];
  const deviceCounts = devices.map(([key, label, color]) => ({ key, label, color, count: carts.filter((cart) => cart.device === key).length }));
  $('devices').innerHTML = deviceCounts.map(({ key, label, color, count }) => progressItem(label, count, total, color, deviceIcons[key])).join('');

  const statuses = [ ['pending', 'gray'], ['sent', 'blue'], ['opened', 'purple'], ['clicked', 'green'], ['bounced', 'red'] ];
  $('campaign').innerHTML = statuses.map(([key, color]) => progressItem(key[0].toUpperCase() + key.slice(1), carts.filter((cart) => cart.emailStatus === key).length, total, color)).join('');

  const maxCount = Math.max(...deviceCounts.map((device) => device.count));
  const largest = deviceCounts.filter((device) => device.count === maxCount);
  const deviceSummary = largest.map((device) => device.label).join(' and ');
  $('insights').textContent = `${recovered.length} of ${total} abandoned carts have been recovered (${rate}%). ${deviceSummary} ${largest.length > 1 ? 'share' : 'accounts for'} the largest recorded device share (${percent(maxCount, total)}% each). ${active.length} active carts remain, worth ${money(sum(active, 'cents'))}. Review checkout friction and follow-up opportunities.`;
}

// 05. Search, filtering and sorting
function getVisibleCarts() {
  const query = $('search').value.trim().toLowerCase();
  const device = $('device').value;
  const emailStatus = $('email-status').value;
  const status = $('status').value;
  const sort = $('sort').value;
  const visible = carts.filter((cart) => {
    const text = [cart.name, cart.email, ...cart.products].join(' ').toLowerCase();
    return text.includes(query) && (!device || cart.device === device) &&
      (!emailStatus || cart.emailStatus === emailStatus) && (!status || cart.status === status);
  });
  const comparators = {
    high: (a, b) => b.cents - a.cents,
    low: (a, b) => a.cents - b.cents,
    recent: (a, b) => a.hours - b.hours,
    old: (a, b) => b.hours - a.hours,
    name: (a, b) => a.name.localeCompare(b.name),
    original: (a, b) => a.id - b.id
  };
  return visible.sort(comparators[sort] || comparators.original);
}

function renderTable() {
  const visible = getVisibleCarts();
  $('cart-rows').innerHTML = visible.map(cartRow).join('');
  $('empty').hidden = visible.length !== 0;
  $('export').disabled = visible.length === 0;
  $('count').textContent = `Showing ${visible.length} of ${carts.length} carts · ${money(sum(visible, 'cents'))} displayed value`;
}

function render() {
  renderAnalytics();
  renderTable();
}

// 06. Local recovery actions (simulation only)
$('cart-rows').addEventListener('click', (event) => {
  const button = event.target.closest('button[data-action]');
  if (!button) return;
  const cart = carts.find((item) => item.id === Number(button.dataset.id));
  if (!cart || cart.status === 'recovered') return;
  if (button.dataset.action === 'email') {
    cart.sent += 1;
    cart.emailStatus = 'sent';
    $('notice').textContent = `Simulated recovery email for ${cart.name}. No real email was sent.`;
  } else if (button.dataset.action === 'recover') {
    cart.status = 'recovered';
    $('notice').textContent = `${cart.name}'s cart marked recovered in this demo.`;
  }
  writeStorage(storageKey, carts);
  render();
  const replacement = $('cart-rows').querySelector(`button[data-id="${cart.id}"][data-action="${button.dataset.action}"]`);
  if (replacement && !replacement.disabled) replacement.focus();
  else $('search').focus();
});

// 07. CSV export of the filtered records
function csvCell(value) {
  let text = String(value);
  if (/^[\s]*[=+@-]/.test(text)) text = "'" + text;
  return '"' + text.replace(/"/g, '""') + '"';
}

function exportCSV() {
  const records = getVisibleCarts();
  if (!records.length) return;
  const rows = [
    ['Customer', 'Email', 'Products', 'Cart Value (USD)', 'Hours Ago', 'Device', 'Email Status', 'Emails Sent', 'Cart Status'],
    ...records.map((cart) => [cart.name, cart.email, cart.products.join('; '), (cart.cents / 100).toFixed(2), cart.hours, cart.device, cart.emailStatus, cart.sent, cart.status])
  ];
  const csv = '\uFEFF' + rows.map((row) => row.map(csvCell).join(',')).join('\r\n');
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = 'abandoned-carts.csv';
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// 08. Theme preference and event initialization
function applyTheme(dark) {
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  $('theme').setAttribute('aria-pressed', String(dark));
  $('theme').textContent = dark ? 'Light mode' : 'Dark mode';
}

applyTheme(readStorage('cart-theme') === 'dark');
$('theme').addEventListener('click', () => {
  const dark = document.documentElement.dataset.theme !== 'dark';
  applyTheme(dark);
  writeStorage('cart-theme', dark ? 'dark' : 'light');
});

controlIds.forEach((id) => {
  $(id).addEventListener(id === 'search' ? 'input' : 'change', renderTable);
});

$('reset').addEventListener('click', () => {
  controlIds.forEach((id) => { $(id).value = id === 'sort' ? 'original' : ''; });
  renderTable();
});

$('restore').addEventListener('click', () => {
  carts = clone();
  writeStorage(storageKey, carts);
  $('notice').textContent = 'Original demo records restored.';
  render();
});

$('export').addEventListener('click', exportCSV);
$('print').addEventListener('click', () => window.print());
render();

// 09. Workspace navigation
const navigationLinks = document.querySelectorAll('.navigation a');
navigationLinks.forEach((link) => {
  link.addEventListener('click', () => {
    navigationLinks.forEach((item) => item.removeAttribute('aria-current'));
    link.setAttribute('aria-current', 'location');
  });
});
