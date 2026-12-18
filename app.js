const main = document.querySelector('#main');
const header = document.querySelector('#site-header');
const footer = document.querySelector('#site-footer');
const modal = document.querySelector('#modal');
const toast = document.querySelector('#toast');
const storageKey = 'campus-loop-v1';
const model = readModel();
const priceFormat = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 });
const dateFormat = new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium' });
const money = value => priceFormat.format(value);
const escapeHtml = value => String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
const photoNames = new Set(['books', 'calculator', 'headphones', 'backpack', 'notes', 'lamp']);
const filterDefaults = { query: '', category: 'All items', conditions: [], department: '', year: '', max: 50000, sort: 'latest', limit: 6 };
const filters = { ...filterDefaults };
const icons = {
  loop: '<path d="M4 9h15m-4-4 4 4-4 4M20 15H5m4-4-4 4 4 4"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="1.2"/><rect x="14" y="3" width="7" height="7" rx="1.2"/><rect x="3" y="14" width="7" height="7" rx="1.2"/><rect x="14" y="14" width="7" height="7" rx="1.2"/>',
  book: '<path d="M12 6v15m0-15C9 3 6 3 3 4v15c3-1 6-1 9 2 3-3 6-3 9-2V4c-3-1-6-1-9 2Z"/>',
  notebook: '<rect x="6" y="3" width="14" height="18" rx="2"/><path d="M4 7h4M4 12h4m-4 5h4m4-9h4m-4 4h4"/>',
  headphones: '<path d="M3 14v-2a9 9 0 0 1 18 0v2"/><rect x="3" y="13" width="5" height="8" rx="2"/><rect x="16" y="13" width="5" height="8" rx="2"/>',
  calculator: '<rect x="5" y="2.5" width="14" height="19" rx="2"/><path d="M8 7h8m-8 4h1m3.5 0h1m2.5 0h1m-9 3h1m3.5 0h1m2.5 0h1m-9 3h1m3.5 0h1m2.5 0h1"/>',
  flask: '<path d="M9 3h6m-5 0v7.1L4.5 19a1.4 1.4 0 0 0 1.2 2h12.6a1.4 1.4 0 0 0 1.2-2L14 10.1V3M8 15h8"/>',
  lamp: '<path d="M3 13h18L17 4H7l-4 9Zm9 0v7m-5 1h10m1-8v4"/>',
  box: '<path d="m12 3 9 4.5v9L12 21l-9-4.5v-9L12 3Zm0 9 9-4.5m-9 4.5L3 7.5M12 12v9M7.5 5.25l9 4.5"/>',
  search: '<circle cx="10.8" cy="10.8" r="6.3"/><path d="m16 16 4.5 4.5"/>',
  heart: '<path d="M20.8 8.6c0 4.8-8.8 10.1-8.8 10.1S3.2 13.4 3.2 8.6a4.6 4.6 0 0 1 8.8-2 4.6 4.6 0 0 1 8.8 2Z"/>',
  person: '<circle cx="12" cy="8" r="3.4"/><path d="M5 20v-2a4.7 4.7 0 0 1 4.7-4.7h4.6A4.7 4.7 0 0 1 19 18v2"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  filter: '<path d="M3 7h4m4 0h10M3 17h10m4 0h4"/><circle cx="9" cy="7" r="2"/><circle cx="15" cy="17" r="2"/>',
  pin: '<path d="M19 10c0 5-7 10-7 10s-7-5-7-10a7 7 0 1 1 14 0Z"/><circle cx="12" cy="10" r="2.2"/>',
  shield: '<path d="m12 3 7 3v6c0 4-3 7-7 9-4-2-7-5-7-9V6l7-3Z"/><path d="m9 12 2 2 4-4"/>',
  chat: '<path d="M20 11.5a7.5 7.5 0 0 1-7.5 7.5H5l1.7-3A7.5 7.5 0 1 1 20 11.5Z"/><path d="M9 11.5h7"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
  chevron: '<path d="m6 9 6 6 6-6"/>',
  receipt: '<path d="M6 3h12v18l-3-1.7-3 1.7-3-1.7L6 21V3Zm3 5h6m-6 4h6m-6 4h3"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
};

function icon(name) {
  return `<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">${icons[name] || icons.box}</svg>`;
}

function readModel() {
  const empty = { listings: [], requests: [], saved: [], threads: {}, bills: [], profile: null };
  try {
    return { ...empty, ...JSON.parse(localStorage.getItem(storageKey)) };
  } catch {
    return empty;
  }
}

function updateModel(changes) {
  const next = { ...model, ...changes };
  try {
    localStorage.setItem(storageKey, JSON.stringify(next));
  } catch {
    notify('Browser storage is unavailable or full. Your change could not be saved.');
    return false;
  }
  Object.assign(model, changes);
  return true;
}

const allListings = () => [...model.listings, ...sampleListings];
const allRequests = () => [...model.requests, ...sampleRequests];
const findListing = id => allListings().find(item => item.id === id);
const bought = id => model.bills.some(bill => bill.itemId === id);
const uid = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 9)}`;
const linkTo = (route, id) => `#${route}${id ? `/${encodeURIComponent(id)}` : ''}`;
const optionList = (values, selection = '') => values.map(value => `<option${value === selection ? ' selected' : ''}>${escapeHtml(value)}</option>`).join('');
const categoryNames = categories.slice(1).map(([name]) => name);
const navItems = [['marketplace', 'Marketplace'], ['requests', 'Requests'], ['messages', 'Messages'], ['support', 'Help']];

function brand() {
  return `<a class="brand" href="#marketplace" aria-label="ReOwn home"><span class="brand-icon">${icon('loop')}</span><span>Re<span class="brand-accent">Own</span></span></a>`;
}

function siteHeader(route) {
  const account = model.profile ? 'Profile' : 'Sign in';
  header.innerHTML = `<div class="shell header-inner">
    ${brand()}
    <nav aria-label="Main navigation" class="main-nav" id="main-nav">${navItems.map(([id, label]) => `<a href="#${id}"${route === id ? ' aria-current="page"' : ''}>${label}</a>`).join('')}<a class="mobile-account" href="#${model.profile ? 'profile' : 'login'}">${account}</a><a class="mobile-account" href="#bills">My bills</a></nav>
    <div class="header-actions"><a class="icon-button wishlist-link" href="#wishlist" aria-label="Wishlist"${route === 'wishlist' ? ' aria-current="page"' : ''}>${icon('heart')}${model.saved.length ? `<span class="count-dot">${model.saved.length}</span>` : ''}</a>
    <a class="account-link" href="#${model.profile ? 'profile' : 'login'}">${icon('person')}<span>${account}</span></a>
    <a class="button primary header-sell" href="#sell">${icon('plus')}<span>Sell an item</span></a>
    <button class="icon-button menu-toggle" type="button" data-action="menu" aria-controls="main-nav" aria-expanded="false" aria-label="Menu">${icon('menu')}</button></div>
  </div>`;
}

function siteFooter() {
  footer.innerHTML = `<div class="shell footer-grid">
    <div class="footer-brand">${brand()}<p>Buy and sell student essentials on campus.</p></div>
    <div><h2>Marketplace</h2><a href="#marketplace">Browse listings</a><a href="#sell">Sell an item</a><a href="#requests">Request board</a></div>
    <div><h2>Your account</h2><a href="#wishlist">Wishlist</a><a href="#messages">Messages</a><a href="#bills">My bills</a></div>
    <div><h2>ReOwn</h2><a href="#about">About</a><a href="#support">Help center</a><a href="#privacy">Privacy</a><a href="#terms">Terms</a></div>
    <p class="footer-copy">© ${new Date().getFullYear()} ReOwn · Local demo</p>
  </div>`;
}

function marketplace() {
  return `<div class="shell marketplace">
    <section class="hero" aria-labelledby="hero-title">
      <div class="hero-content">
        <div class="hero-kicker">${icon('pin')} <span>THE CAMPUS MARKETPLACE</span></div>
        <h1 id="hero-title">Buy &amp; sell.<br><em>Stay on campus.</em></h1>
        <p>Find textbooks, tech, and everyday essentials from other students. Pass on what you no longer need.</p>
        <form class="hero-search" id="search-form" role="search">
          ${icon('search')}<input type="search" name="query" aria-label="Search listings" placeholder="Search books, notes, tech…" value="${escapeHtml(filters.query)}"><button type="submit">Search</button>
        </form>
      </div>
      <div class="hero-photo"><img src="assets/campus-hero.png" alt="Canvas backpack, used textbooks, headphones, and a calculator on a blue desk" width="1536" height="1024" fetchpriority="high"></div>
    </section>
    <nav id="category-nav" class="categories" aria-label="Listing categories">${categoryButtons()}</nav>
    <section class="browse-layout" id="browse" aria-labelledby="browse-title">
      <aside class="filter-panel" id="filter-panel" aria-label="Listing filters">
        <div class="filter-heading"><h2>${icon('filter')} Filters</h2><button type="button" class="text-button" data-action="reset-filters">Reset</button></div>
        <fieldset><legend>Condition</legend>${conditions.map(condition => `<label class="checkbox"><input type="checkbox" name="condition" value="${condition}"${filters.conditions.includes(condition) ? ' checked' : ''}>${condition}</label>`).join('')}</fieldset>
        <label class="filter-field">Department<select name="department"><option value="">All departments</option>${optionList(departments, filters.department)}</select></label>
        <label class="filter-field">Year<select name="year"><option value="">All years</option>${optionList(years, filters.year)}</select></label>
        <label class="filter-field">Maximum price<input type="range" name="max" min="0" max="50000" step="100" value="${filters.max}"><output id="max-price">${money(filters.max)}</output></label>
      </aside>
      <div class="listing-section">
        <div class="listing-heading"><div><h2 id="browse-title" tabindex="-1">Browse listings</h2><p id="result-count" aria-live="polite"></p></div>
          <div class="listing-controls"><button type="button" class="button secondary mobile-filter" data-action="filter-menu" aria-controls="filter-panel" aria-expanded="false">${icon('filter')} Filters</button><label class="sort-control"><span>Sort by</span><select id="sort-listings" aria-label="Sort listings"><option value="latest">Newest first</option><option value="price-up">Price: low to high</option><option value="price-down">Price: high to low</option></select></label></div>
        </div>
        <div class="listing-grid" id="listing-results"></div>
        <div class="load-more" id="load-more"></div>
      </div>
    </section>
    <aside class="safety-band"><span class="safety-icon">${icon('shield')}</span><div><h2>Trading on campus?</h2><p>Arrange a public meetup and check the item before you buy.</p></div><a href="#support" class="button secondary">Safety tips</a></aside>
  </div>`;
}

function categoryButtons() {
  return categories.map(([name, art]) => `<button class="category" type="button" data-action="category" data-value="${name}" aria-pressed="${filters.category === name}">${icon(art)}<span>${name}</span></button>`).join('');
}

function listingPhoto(item) {
  if (photoNames.has(item.image)) {
    return `<div class="listing-photo" role="img" aria-label="${escapeHtml(item.title)}"><div class="photo-tile ${item.image}"></div></div>`;
  }
  if (item.image?.startsWith('data:image/')) {
    return `<div class="listing-photo"><img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.title)}"></div>`;
  }
  return `<div class="listing-photo no-photo" aria-hidden="true">${icon(categories.find(([name]) => name === item.category)?.[1])}</div>`;
}

function wishButton(item) {
  const saved = model.saved.includes(item.id);
  return `<button type="button" class="icon-button wish-button" data-action="wishlist" data-id="${escapeHtml(item.id)}" aria-label="${saved ? 'Remove' : 'Save'} ${escapeHtml(item.title)} ${saved ? 'from' : 'to'} wishlist" aria-pressed="${saved}">${icon('heart')}</button>`;
}

function listingCard(item) {
  return `<article class="listing-card">
    <a class="card-photo-link" href="${linkTo('listing', item.id)}" aria-label="View ${escapeHtml(item.title)}">${listingPhoto(item)}</a>
    ${wishButton(item)}
    <div class="card-content"><div class="card-meta"><span>${escapeHtml(item.category)}</span><span class="condition">${escapeHtml(item.sold || bought(item.id) ? 'Sold' : item.condition)}</span></div>
    <h3><a href="${linkTo('listing', item.id)}">${escapeHtml(item.title)}</a></h3><div class="card-bottom"><strong>${money(item.price)}</strong><span>${icon('pin')} Campus pickup</span></div></div>
  </article>`;
}

function refreshMarket() {
  const result = document.querySelector('#listing-results');
  if (!result) return;
  const words = filters.query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  const items = allListings().filter(item => {
    const haystack = `${item.title} ${item.description} ${item.category} ${item.department}`.toLowerCase();
    return !item.sold && !bought(item.id)
      && (filters.category === 'All items' || item.category === filters.category)
      && (!filters.conditions.length || filters.conditions.includes(item.condition))
      && (!filters.department || item.department === filters.department)
      && (!filters.year || item.year === filters.year)
      && item.price <= filters.max && words.every(word => haystack.includes(word));
  });
  if (filters.sort === 'price-up') items.sort((first, second) => first.price - second.price);
  if (filters.sort === 'price-down') items.sort((first, second) => second.price - first.price);

  document.querySelector('#result-count').textContent = `${items.length} ${items.length === 1 ? 'listing' : 'listings'}${filters.query ? ` for “${filters.query}”` : ' on campus'}`;
  result.innerHTML = items.length ? items.slice(0, filters.limit).map(listingCard).join('') : emptyState('search', 'No matching listings', 'Try another search or broaden your filters.', '<button type="button" class="button secondary" data-action="reset-all">Clear search and filters</button>');
  document.querySelector('#load-more').innerHTML = items.length > filters.limit ? '<button type="button" class="button secondary" data-action="load">Load more listings</button>' : '';
}

function emptyState(art, title, copy, action = '') {
  return `<div class="empty-state"><span class="empty-icon">${icon(art)}</span><h3>${title}</h3><p>${copy}</p>${action}</div>`;
}

function screen(title, copy, body) {
  return `<div class="shell screen"><h1>${title}</h1>${copy ? `<p class="screen-intro">${copy}</p>` : ''}${body}</div>`;
}

function listingDetail(id) {
  const item = findListing(id);
  if (!item) return missingPage('Listing unavailable');
  const owner = model.listings.some(listing => listing.id === id);
  const available = !item.sold && !bought(id);
  const actions = owner
    ? `<button class="button primary" type="button" data-action="sold" data-id="${id}">${item.sold ? 'Relist item' : 'Mark as sold'}</button><button class="button secondary" type="button" data-action="remove-listing" data-id="${id}">Remove listing</button>`
    : `<button class="button primary" type="button" data-action="checkout" data-id="${id}" ${available ? '' : 'disabled'}>${available ? 'Buy in demo' : 'Sold'}</button><button class="button secondary" type="button" data-action="start-chat" data-kind="listing" data-id="${id}">${icon('chat')} Message seller</button>`;
  return `<div class="shell screen"><a class="back-link" href="#marketplace">‹ Marketplace</a><article class="detail-layout">
    <div class="detail-image">${listingPhoto(item)}</div>
    <div class="detail-content"><div class="card-meta"><span>${escapeHtml(item.category)}</span><span class="condition">${escapeHtml(item.condition)}</span></div>
      <h1>${escapeHtml(item.title)}</h1><strong class="detail-price">${money(item.price)}</strong>
      <p class="preserve-lines">${escapeHtml(item.description)}</p>
      <dl class="detail-meta"><div><dt>Seller</dt><dd>${escapeHtml(item.seller)}</dd></div><div><dt>Pickup</dt><dd>On campus</dd></div><div><dt>Department</dt><dd>${escapeHtml(item.department || 'Any department')}</dd></div><div><dt>Year</dt><dd>${escapeHtml(item.year || 'Any year')}</dd></div></dl>
      <div class="detail-actions">${actions}${wishButton(item)}</div>
    </div></article></div>`;
}

function sellPage() {
  return screen('Sell an item', 'Add the details students will need to decide if your item is right for them.', `<form id="sell-form" class="panel form-panel">
    <label>Item name<input name="title" required maxlength="85" placeholder="e.g. Second-year engineering textbooks"></label>
    <div class="form-row"><label>Category<select name="category" required><option value="">Choose a category</option>${optionList(categoryNames)}</select></label><label>Condition<select name="condition" required><option value="">Choose a condition</option>${optionList(conditions)}</select></label></div>
    <div class="form-row"><label>Department<select name="department"><option value="">Any department</option>${optionList(departments)}</select></label><label>Academic year<select name="year"><option value="">Any year</option>${optionList(years)}</select></label></div>
    <label>Price (₹)<input name="price" type="number" min="0" max="50000" step="1" required placeholder="650"></label>
    <label>Description<textarea name="description" required maxlength="1200" rows="5" placeholder="Share what’s included, any wear, and where you can meet."></textarea></label>
    <label>Item photo <span class="muted">(optional)</span><input name="photo" type="file" accept="image/png,image/jpeg,image/webp" aria-describedby="photo-hint"><small id="photo-hint">Choose a JPG, PNG, or WebP up to 5 MB.</small></label>
    <div class="form-actions"><button type="submit" class="button primary">Publish listing</button><a href="#marketplace" class="button secondary">Cancel</a></div>
  </form>`);
}

function requestsPage() {
  const requests = allRequests().map(request => `<article class="panel request-card"><div class="card-meta"><span>${escapeHtml(request.category)}</span>${request.budget ? `<strong>Up to ${money(request.budget)}</strong>` : ''}</div><h3>${escapeHtml(request.title)}</h3><p class="preserve-lines">${escapeHtml(request.description)}</p><div class="request-footer"><span>${icon('person')} ${escapeHtml(request.seller)}</span>${model.requests.some(item => item.id === request.id) ? `<button type="button" class="text-button" data-action="close-request" data-id="${request.id}">Close request</button>` : `<button type="button" class="button secondary" data-action="start-chat" data-kind="request" data-id="${request.id}">Respond</button>`}</div></article>`).join('');
  return screen('Request board', 'Looking for something specific? Ask other students or respond to an open request.', `<div class="requests-layout"><section aria-labelledby="request-list-title"><h2 id="request-list-title">Open requests</h2><div class="request-list">${requests}</div></section><form class="panel form-panel" id="request-form"><h2>Post a request</h2><label>What do you need?<input name="title" maxlength="85" required placeholder="e.g. Lab coat, size M"></label><label>Category<select name="category" required><option value="">Choose a category</option>${optionList(categoryNames)}</select></label><label>Maximum budget (₹) <span class="muted">(optional)</span><input name="budget" type="number" min="0" max="50000" step="1"></label><label>Details<textarea name="description" required maxlength="600" rows="4"></textarea></label><button type="submit" class="button primary">Post request</button></form></div>`);
}

function messagesPage(threadId) {
  const threads = Object.values(model.threads);
  const thread = model.threads[threadId] ?? threads[0];
  const sidebar = threads.length ? threads.map(item => `<a href="${linkTo('messages', item.id)}" class="thread-link"${thread?.id === item.id ? ' aria-current="page"' : ''}><strong>${escapeHtml(item.seller)}</strong><span>${escapeHtml(item.title)}</span></a>`).join('') : '<p class="muted thread-none">No conversations yet.</p>';
  const chat = thread ? `<div class="chat-heading"><h2>${escapeHtml(thread.seller)}</h2><p>${escapeHtml(thread.title)}</p></div>
    <div class="chat-log" id="chat-log" aria-label="Conversation" tabindex="0">${thread.messages.length ? thread.messages.map(message => `<p class="chat-bubble preserve-lines">${escapeHtml(message)}</p>`).join('') : '<p class="muted">Start by asking about the item or a place to meet.</p>'}</div>
    <form id="message-form" class="chat-form" data-id="${escapeHtml(thread.id)}"><input name="message" aria-label="Your message" maxlength="500" required placeholder="Write a message…"><button class="button primary" type="submit">Send</button></form>` : emptyState('chat', 'Start a conversation', 'Open a listing or respond to a request to start a chat.', '<a class="button secondary" href="#marketplace">Browse listings</a>');
  return screen('Messages', 'Demo conversations are stored on this device.', `<div class="panel messages-layout"><aside aria-label="Conversations"><h2>Conversations</h2>${sidebar}</aside><section class="chat-panel" aria-label="Chat">${chat}</section></div>`);
}

function wishlistPage() {
  const saved = allListings().filter(item => model.saved.includes(item.id));
  return screen('Wishlist', 'Keep the listings you want to come back to.', `<div class="listing-grid standalone-grid">${saved.length ? saved.map(listingCard).join('') : emptyState('heart', 'Your wishlist is empty', 'Tap the heart on a listing to save it here.', '<a class="button secondary" href="#marketplace">Browse listings</a>')}</div>`);
}

function billsPage() {
  const bills = model.bills.map(bill => `<article class="panel bill"><span class="empty-icon">${icon('receipt')}</span><div><h2>${escapeHtml(bill.title)}</h2><p>${dateFormat.format(bill.date)} · Demo purchase</p></div><strong>${money(bill.amount)}</strong><button class="button secondary" type="button" data-action="receipt" data-id="${escapeHtml(bill.id)}">View receipt</button></article>`).join('');
  return screen('My bills', 'View receipts for purchases you made in this demo.', `<div class="bill-list">${bills || emptyState('receipt', 'No receipts yet', 'A receipt will appear here after you complete a demo purchase.', '<a class="button secondary" href="#marketplace">Browse listings</a>')}</div>`);
}

function accountPage(route) {
  const profile = model.profile ?? {};
  const editing = route === 'profile' && Boolean(model.profile);
  const form = `<form class="panel form-panel" id="profile-form">
    <label>Display name<input name="name" required maxlength="45" autocomplete="nickname" value="${escapeHtml(profile.name)}" placeholder="Your first name"></label>
    <div class="form-row"><label>Department<select name="department"><option value="">Choose a department</option>${optionList(departments, profile.department)}</select></label><label>Academic year<select name="year"><option value="">Choose a year</option>${optionList(years, profile.year)}</select></label></div>
    <div class="form-actions"><button class="button primary" type="submit">${editing ? 'Save profile' : 'Open demo account'}</button>${editing ? '<button class="button secondary" type="button" data-action="sign-out">Sign out</button>' : ''}</div>
  </form>`;
  if (route === 'login') return screen('Open a demo account', 'Choose a display name to try the profile on this device.', form);
  return screen(editing ? `${escapeHtml(profile.name)}’s profile` : 'Your profile', 'Manage your display name, listings, and saved items.', `<nav class="profile-shortcuts" aria-label="Your account"><a class="button secondary" href="#wishlist">${icon('heart')} Wishlist (${model.saved.length})</a><a class="button secondary" href="#messages">${icon('chat')} Messages (${Object.keys(model.threads).length})</a><a class="button secondary" href="#bills">${icon('receipt')} My bills (${model.bills.length})</a></nav>${form}<section class="profile-listings"><h2>Your listings</h2><div class="listing-grid standalone-grid">${model.listings.length ? model.listings.map(listingCard).join('') : emptyState('box', 'You haven’t listed anything yet', 'List a textbook, spare calculator, or something else another student could use.', '<a class="button secondary" href="#sell">Sell an item</a>')}</div></section>`);
}

const supportTopics = [
  ['How do I list an item?', 'Choose Sell an item, add a price and condition, and publish the listing. You can manage it from your profile.'],
  ['How do I find something specific?', 'Search the marketplace by name or filter by category, department, academic year, condition, and price. You can also post a request.'],
  ['How do I message another student?', 'Open a listing and choose Message seller, or use Respond on the request board. Messages are saved locally in this demo.'],
  ['How do payments work in the demo?', 'Choose Buy in demo on an available listing and confirm to create a sample receipt. The checkout does not charge you.'],
  ['How can I trade safely on campus?', 'Arrange to meet in a busy public place on campus, inspect the item before paying, and keep personal details private.'],
  ['How do I take down a listing?', 'Open a listing from your profile. Choose Mark as sold to keep a record or Remove listing to delete it from the demo.'],
];

function supportPage() {
  return screen('Help center', 'Find answers about browsing, listing, and arranging a campus pickup.', `<section class="panel faq" aria-label="Frequently asked questions">${supportTopics.map(([title, copy]) => `<details><summary>${title}${icon('chevron')}</summary><p>${copy}</p></details>`).join('')}</section>`);
}

function infoPage(route) {
  const pages = {
    about: ['About ReOwn', 'A student marketplace for the things you need each semester.', [['Browse locally', 'Find books, class notes, electronics, calculators, lab supplies, and hostel essentials.'], ['Keep useful gear in circulation', 'List things you no longer use and help another student find them.'], ['Find it on the request board', 'Post what you need so other students can help you find it.']]],
    privacy: ['Privacy', 'How this local demo handles your information.', [['Browser storage', 'Your display name, listings, requests, wishlist, messages, and sample receipts are stored in this browser.'], ['Clearing your data', 'Clearing site data in your browser also removes your saved demo activity.']]],
    terms: ['Demo terms', 'ReOwn is a frontend demonstration of a student marketplace.', [['Sample content', 'The starter listings and requests are fictional examples.'], ['Demo transactions', 'Checkout produces a local sample receipt. Arrange real trades and payment only through a service you trust.']]],
  };
  const [title, intro, sections] = pages[route];
  return screen(title, intro, `<section class="panel prose">${sections.map(([heading, copy]) => `<h2>${heading}</h2><p>${copy}</p>`).join('')}</section>`);
}

function missingPage(title) {
  return screen(title, 'This page or listing may have been removed.', '<a class="button primary" href="#marketplace">Return to marketplace</a>');
}

const pages = {
  marketplace: ['Marketplace', marketplace],
  listing: ['Listing', listingDetail],
  sell: ['Sell an item', sellPage],
  requests: ['Request board', requestsPage],
  messages: ['Messages', messagesPage],
  wishlist: ['Wishlist', wishlistPage],
  bills: ['My bills', billsPage],
  login: ['Sign in', () => accountPage('login')],
  profile: ['Profile', () => accountPage('profile')],
  support: ['Help center', supportPage],
  about: ['About', () => infoPage('about')],
  terms: ['Terms', () => infoPage('terms')],
  privacy: ['Privacy', () => infoPage('privacy')],
};

function currentRoute() {
  const [route = 'marketplace', id = ''] = location.hash.slice(1).split('/');
  try {
    return [route || 'marketplace', decodeURIComponent(id)];
  } catch {
    return ['missing', ''];
  }
}

function render({ navigate = false } = {}) {
  const [route, id] = currentRoute();
  const [title, template] = Object.hasOwn(pages, route) ? pages[route] : ['Page unavailable', () => missingPage('Page unavailable')];
  document.title = `${title} | ReOwn`;
  siteHeader(route);
  main.innerHTML = template(id);
  if (route === 'marketplace') {
    document.querySelector('#sort-listings').value = filters.sort;
    refreshMarket();
  }
  const chat = document.querySelector('#chat-log');
  if (chat) chat.scrollTop = chat.scrollHeight;
  if (navigate) {
    if (modal.open) modal.close();
    window.scrollTo(0, 0);
    main.focus({ preventScroll: true });
  }
}

let toastTimeout;

function notify(message) {
  toast.textContent = message;
  toast.hidden = false;
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => { toast.hidden = true; }, 3400);
}

function resetFilters(clearSearch) {
  const keep = clearSearch ? {} : { query: filters.query, category: filters.category, sort: filters.sort };
  const filterOpen = document.querySelector('#filter-panel').classList.contains('is-open');
  Object.assign(filters, filterDefaults, keep);
  render();
  if (filterOpen) toggleFilters(document.querySelector('.mobile-filter'));
  const anchor = clearSearch ? '#browse-title' : '[data-action="reset-filters"]';
  document.querySelector(anchor).focus({ preventScroll: true });
}

function toggleFilters(button) {
  const open = document.querySelector('#filter-panel').classList.toggle('is-open');
  button.setAttribute('aria-expanded', String(open));
}

function toggleWish(button, id) {
  const item = findListing(id);
  if (!item) return;
  const saved = model.saved.includes(id);
  if (!updateModel({ saved: saved ? model.saved.filter(value => value !== id) : [...model.saved, id] })) return;
  const [route] = currentRoute();
  siteHeader(route);
  if (route === 'wishlist') {
    render();
    (main.querySelector('.wish-button') ?? main).focus({ preventScroll: true });
  } else {
    button.outerHTML = wishButton(item);
    main.querySelector(`[data-action="wishlist"][data-id="${CSS.escape(id)}"]`)?.focus({ preventScroll: true });
  }
  notify(saved ? 'Removed from your wishlist.' : 'Saved to your wishlist.');
}

function showDialog(title, content) {
  modal.innerHTML = `<div class="dialog-heading"><h2 id="modal-title">${title}</h2><button class="icon-button" type="button" data-action="dismiss" aria-label="Close dialog">${icon('close')}</button></div>${content}`;
  if (!modal.open) modal.showModal();
}

function checkout(id) {
  const item = findListing(id);
  if (!item || item.sold || bought(id) || model.listings.some(listing => listing.id === id)) return;
  showDialog('Demo checkout', `<p>This creates a sample receipt on this device. There is no charge.</p><div class="dialog-total"><span>${escapeHtml(item.title)}</span><strong>${money(item.price)}</strong></div><div class="form-actions"><button class="button primary" type="button" data-action="confirm-checkout" data-id="${id}">Confirm demo purchase</button><button class="button secondary" type="button" data-action="dismiss">Cancel</button></div>`);
}

function completePurchase(id) {
  const item = findListing(id);
  if (!item || item.sold || bought(id) || model.listings.some(listing => listing.id === id)) return;
  const bill = { id: uid(), itemId: id, title: item.title, amount: item.price, date: Date.now() };
  if (!updateModel({ bills: [bill, ...model.bills] })) return;
  modal.close();
  location.hash = '#bills';
  notify('Demo receipt created.');
}

function startChat(kind, id) {
  const item = kind === 'request' ? allRequests().find(request => request.id === id) : findListing(id);
  if (!item) return;
  const threadId = `${kind}-${id}`;
  if (!Object.hasOwn(model.threads, threadId)) {
    const thread = { id: threadId, seller: item.seller, title: item.title, messages: [] };
    if (!updateModel({ threads: { ...model.threads, [threadId]: thread } })) return;
  }
  location.hash = linkTo('messages', threadId);
}

function showReceipt(id) {
  const bill = model.bills.find(entry => entry.id === id);
  if (!bill) return;
  showDialog('Sample receipt', `<p>${dateFormat.format(bill.date)} · ${escapeHtml(bill.id.toUpperCase())}</p><div class="dialog-total"><span>${escapeHtml(bill.title)}</span><strong>${money(bill.amount)}</strong></div><p>No payment was collected.</p><button class="button secondary" type="button" data-action="dismiss">Close receipt</button>`);
}

const actions = {
  menu(button) {
    const open = header.querySelector('.main-nav').classList.toggle('is-open');
    button.setAttribute('aria-expanded', String(open));
    button.innerHTML = icon(open ? 'close' : 'menu');
  },
  'filter-menu': toggleFilters,
  'reset-filters': () => resetFilters(false),
  'reset-all': () => resetFilters(true),
  category(button) {
    filters.category = button.dataset.value;
    filters.limit = filterDefaults.limit;
    document.querySelectorAll('.category').forEach(category => category.setAttribute('aria-pressed', String(category === button)));
    refreshMarket();
  },
  load() {
    const previous = filters.limit;
    filters.limit += 6;
    refreshMarket();
    document.querySelectorAll('.card-photo-link')[previous]?.focus({ preventScroll: true });
  },
  wishlist: toggleWish,
  checkout: (_button, id) => checkout(id),
  'confirm-checkout': (_button, id) => completePurchase(id),
  receipt: (_button, id) => showReceipt(id),
  dismiss: () => modal.close(),
  'start-chat': (button, id) => startChat(button.dataset.kind, id),
  'sign-out'() {
    if (!updateModel({ profile: null })) return;
    location.hash = '#marketplace';
    notify('Signed out of the demo profile.');
  },
  'close-request'(_button, id) {
    if (!updateModel({ requests: model.requests.filter(request => request.id !== id) })) return;
    render();
    notify('Request closed.');
  },
  sold(_button, id) {
    if (!updateModel({ listings: model.listings.map(item => item.id === id ? { ...item, sold: !item.sold } : item) })) return;
    render();
  },
  'remove-listing'(_button, id) {
    showDialog('Remove this listing?', `<p>It will disappear from the marketplace and your profile.</p><div class="form-actions"><button class="button primary" type="button" data-action="confirm-remove" data-id="${id}">Remove listing</button><button class="button secondary" type="button" data-action="dismiss">Cancel</button></div>`);
  },
  'confirm-remove'(_button, id) {
    if (!updateModel({ listings: model.listings.filter(item => item.id !== id), saved: model.saved.filter(itemId => itemId !== id) })) return;
    modal.close();
    location.hash = '#profile';
    notify('Listing removed.');
  },
};

document.addEventListener('click', event => {
  if (event.target.closest('.skip-link')) {
    event.preventDefault();
    main.focus();
    return;
  }
  if (event.target.closest('.main-nav.is-open a')) {
    actions.menu(header.querySelector('.menu-toggle'));
  }
  const button = event.target.closest('button[data-action]');
  if (button && Object.hasOwn(actions, button.dataset.action)) actions[button.dataset.action](button, button.dataset.id);
});

document.addEventListener('change', event => {
  const { name, value, id } = event.target;
  const panel = event.target.closest('#filter-panel');
  if (!panel && id !== 'sort-listings') return;
  if (id === 'sort-listings') filters.sort = value;
  else if (name === 'condition') filters.conditions = Array.from(panel.querySelectorAll('[name="condition"]:checked'), input => input.value);
  else if (name === 'department' || name === 'year') filters[name] = value;
  else return;
  filters.limit = filterDefaults.limit;
  refreshMarket();
});

document.addEventListener('input', event => {
  if (!event.target.matches('#filter-panel [name="max"]')) return;
  filters.max = Number(event.target.value);
  filters.limit = filterDefaults.limit;
  document.querySelector('#max-price').textContent = money(filters.max);
  refreshMarket();
});

function requireText(form, fields) {
  for (const field of fields) {
    const input = form.elements.namedItem(field);
    if (input.value.trim()) continue;
    input.setCustomValidity('Enter a value before continuing.');
    input.reportValidity();
    input.addEventListener('input', () => input.setCustomValidity(''), { once: true });
    return false;
  }
  return true;
}

async function readPhoto(file) {
  if (!file?.size) return '';
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 5 * 1024 * 1024) throw new Error('Choose a JPG, PNG, or WebP photo up to 5 MB.');
  const url = URL.createObjectURL(file);
  const image = new Image();
  image.src = url;
  try {
    await image.decode();
    const scale = Math.min(1, 900 / Math.max(image.naturalWidth, image.naturalHeight));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
    canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/webp', 0.84);
  } catch {
    throw new Error('This photo could not be opened. Choose a different image.');
  } finally {
    URL.revokeObjectURL(url);
  }
}

async function publishListing(form, data) {
  if (!requireText(form, ['title', 'description'])) return;
  const button = form.querySelector('[type="submit"]');
  if (button.disabled) return;
  button.disabled = true;
  try {
    const listing = { ...data, id: uid(), title: data.title.trim(), description: data.description.trim(), price: Number(data.price), seller: model.profile?.name || 'You', image: await readPhoto(data.photo) };
    delete listing.photo;
    if (!updateModel({ listings: [listing, ...model.listings] })) return;
    location.hash = linkTo('listing', listing.id);
    notify('Listing published.');
  } catch (error) {
    notify(error.message);
  } finally {
    button.disabled = false;
  }
}

const formActions = {
  'search-form'(_form, data) {
    filters.query = data.query.trim();
    filters.limit = filterDefaults.limit;
    refreshMarket();
    document.querySelector('#browse-title').focus();
  },
  'sell-form': publishListing,
  'request-form'(form, data) {
    if (!requireText(form, ['title', 'description'])) return;
    const request = { ...data, id: uid(), title: data.title.trim(), description: data.description.trim(), budget: Number(data.budget), seller: model.profile?.name || 'You' };
    if (!updateModel({ requests: [request, ...model.requests] })) return;
    render();
    notify('Request posted.');
  },
  'profile-form'(form, data) {
    if (!requireText(form, ['name'])) return;
    if (!updateModel({ profile: { ...data, name: data.name.trim() } })) return;
    if (currentRoute()[0] === 'profile') render();
    else location.hash = '#profile';
    notify('Profile saved.');
  },
  'message-form'(form, data) {
    if (!requireText(form, ['message'])) return;
    const thread = model.threads[form.dataset.id];
    if (!thread) return;
    const updated = { ...thread, messages: [...thread.messages, data.message.trim()] };
    if (!updateModel({ threads: { ...model.threads, [thread.id]: updated } })) return;
    render();
    document.querySelector('#message-form input').focus({ preventScroll: true });
  },
};

document.addEventListener('submit', event => {
  const form = event.target;
  if (!Object.hasOwn(formActions, form.id)) return;
  event.preventDefault();
  formActions[form.id](form, Object.fromEntries(new FormData(form)));
});

window.addEventListener('hashchange', () => render({ navigate: true }));
siteFooter();
render();
