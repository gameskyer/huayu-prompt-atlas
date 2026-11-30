'use strict';

const icons = {
  brand: '<rect x="3.5" y="5" width="16" height="15" rx="2.5"/><path d="m6.5 16 3.5-3.5 3 3 2.5-2.5 3.5 3.5M15.5 9.5h.01M20 2.5v5m-2.5-2.5h5"/>',
  all: '<rect x="3.5" y="3.5" width="7" height="7" rx="1.35"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.35"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.35"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.35"/>',
  shirt: '<path d="m8 4-5 3 2 5 3-1v9h8v-9l3 1 2-5-5-3a4 4 0 0 1-8 0Z"/>',
  camera: '<path d="M4 6.5h3l1.5-2h7l1.5 2h3A1.5 1.5 0 0 1 21.5 8v10a1.5 1.5 0 0 1-1.5 1.5H4A1.5 1.5 0 0 1 2.5 18V8A1.5 1.5 0 0 1 4 6.5Z"/><circle cx="12" cy="13" r="3.5"/>',
  palette: '<path d="M12 3a9 9 0 1 0 0 18h1a1.5 1.5 0 0 0 .9-2.7 1.3 1.3 0 0 1 .8-2.3h2.8A3.5 3.5 0 0 0 21 12.5 9 9 0 0 0 12 3Z"/><path d="M7.5 11h.01m3-3.5h.01m4.5.5h.01m2.5 3h.01"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4m0-14.2-1.4 1.4M6.3 17.7l-1.4 1.4"/>',
  frame: '<path d="M9 3.5H5a1.5 1.5 0 0 0-1.5 1.5v4M15 3.5h4A1.5 1.5 0 0 1 20.5 5v4m0 6v4a1.5 1.5 0 0 1-1.5 1.5h-4m-6 0H5A1.5 1.5 0 0 1 3.5 19v-4"/><path d="M12 9v6m-3-3h6"/>',
  scene: '<rect x="3.5" y="4" width="17" height="16" rx="2"/><path d="m4 17 5-6 3 3 2-2 6 5"/><circle cx="15.5" cy="8.5" r="1.3"/>',
  character: '<circle cx="12" cy="7.5" r="3.5"/><path d="M5 20v-1a7 7 0 0 1 14 0v1"/>',
  expression: '<circle cx="12" cy="12" r="8.5"/><path d="M8.7 13.5a3.6 3.6 0 0 0 6.6 0M9 9.5h.01m6 0h.01"/>',
  features: '<path d="M2.8 12s3.3-5.7 9.2-5.7 9.2 5.7 9.2 5.7-3.3 5.7-9.2 5.7S2.8 12 2.8 12Z"/><circle cx="12" cy="12" r="2.5"/>',
  hair: '<path d="M5 16c-1.5-3-1.1-7.5 1-10a7.4 7.4 0 0 1 12 1c1.6 2.8 1.2 5.8.8 8.5-.2 1.8.1 3 1.2 4.5M5 16c.1-2.2-.4-5.2 3.2-6.9C10.8 7.8 12 6 12 4.5c.4 3.2 1.9 4.8 4.2 6.2M5 16c.4 1.4.1 2.7-1 4"/>',
  pose: '<circle cx="12" cy="4.5" r="1.8"/><path d="m5 9 4 2 3-2 3 2 4-2m-7 0v6m0 0-4 5m4-5 4 5"/>',
  color: '<circle cx="9" cy="9" r="5.2"/><circle cx="15" cy="9" r="5.2"/><circle cx="12" cy="14.5" r="5.2"/>',
  texture: '<rect x="4" y="4" width="16" height="16" rx="2"/><path d="m4 13 9-9m-6 16L20 7m-5 13 5-5"/>',
  weather: '<path d="M6.5 15.5a3.5 3.5 0 1 1 .9-6.9 5 5 0 0 1 9.5 1.1 3 3 0 1 1 .6 5.8m-9 2-1 2.5m5-2.5-1 2.5m5-2.5-1 2.5"/>',
  food: '<path d="M3 16.5h18M5 16.5a7 7 0 0 1 14 0M12 7V5.5M3.5 19.5h17"/>',
  leaf: '<path d="M7.5 17.5C2 12 7 5 19.5 4.5 19 16.5 13 21.5 7.5 17.5ZM4.5 20.5l9-9"/>',
  transit: '<rect x="5" y="3.5" width="14" height="15" rx="3"/><path d="M5 11.5h14M12 4v7.5M8 19l-2 2m10-2 2 2M8.5 15h.01m7 0h.01"/>',
  props: '<path d="M4 9h16l-1.2 10.5H5.2L4 9Zm-1-4h18v4H3zm7 8h4"/>',
  interaction: '<circle cx="8.5" cy="7.5" r="2.7"/><circle cx="16.2" cy="8.5" r="2.3"/><path d="M3.5 19v-1.4a5 5 0 0 1 10 0V19m2.3-4.6a4.4 4.4 0 0 1 4.7 4.4v.2"/>',
  complete: '<rect x="4" y="4.5" width="16" height="15" rx="2"/><path d="m4.5 15 4-4 3.5 3 2.8-2.4 4.7 4.4"/><circle cx="15.5" cy="8.5" r="1.3"/>',
  animals: '<path d="M7 20c-2.2 0-3.3-1.7-2.1-3.3l3.7-4.1a3.9 3.9 0 0 1 6.8 0l3.7 4.1c1.2 1.6.1 3.3-2.1 3.3-1.6 0-3.3-1.3-5-1.3S8.6 20 7 20Z"/><ellipse cx="4.5" cy="9" rx="1.5" ry="2.1"/><ellipse cx="9.3" cy="5.8" rx="1.6" ry="2.1"/><ellipse cx="14.7" cy="5.8" rx="1.6" ry="2.1"/><ellipse cx="19.5" cy="9" rx="1.5" ry="2.1"/>',
  architecture: '<path d="M3.5 20h17M5 20V8.5L12 4l7 4.5V20m-10 0v-4a3 3 0 0 1 6 0v4M5 10h14"/><path d="M12 6.7v1"/>',
  heart: '<path d="M20.8 8.7c0 4.2-8.8 9.5-8.8 9.5s-8.8-5.3-8.8-9.5a4.4 4.4 0 0 1 8.8-.6 4.4 4.4 0 0 1 8.8.6Z"/>',
  search: '<circle cx="10.5" cy="10.5" r="5.5"/><path d="m15 15 4.5 4.5"/>',
  chevron: '<path d="m6 9 6 6 6-6"/>',
  x: '<path d="m6 6 12 12M18 6 6 18"/>',
  copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',
  image: '<rect x="3.5" y="4" width="17" height="16" rx="2"/><circle cx="9" cy="9" r="1.4"/><path d="m4 17 4-3 3 2 4-5 5 5"/>',
  reset: '<path d="M4 10a8 8 0 1 1 1.8 7.3M4 5v5h5"/>',
  menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
  spark: '<path d="M12 1c1.35 6.45 4.55 9.65 11 11-6.45 1.35-9.65 4.55-11 11C10.65 16.55 7.45 13.35 1 12 7.45 10.65 10.65 7.45 12 1Z"/>',
};
const icon = (name) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name]}</svg>`;
const htmlEntities = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const escapeHtml = (value) => value.replace(/[&<>"']/g, (character) => htmlEntities[character]);
const get = (id) => document.getElementById(id);
document.querySelectorAll('[data-icon]').forEach((node) => { node.innerHTML = icon(node.dataset.icon); });

const elements = {
  cards: get('cards'), categoryNav: get('category-nav'), collectionNav: get('collection-nav'),
  detail: get('detail'), empty: get('empty'), file: get('image-input'),
  menu: get('menu-button'), sidebar: get('sidebar'), scrim: get('scrim'), search: get('search'),
  toast: get('toast'), subcategories: get('subcategories'), pageSelect: get('page-select'),
};
const entries = new Map(catalog.map((entry) => [entry.id, entry]));
const categoryById = new Map(categories.map((category) => [category.id, category]));
const imageUrls = new Map();
const updatingImages = new Set();
let visibleImageIds = new Set();
let imageLoadVersion = 0;
const favoriteKey = 'huayu-favorites-v1';
let favorites = new Set();
try {
  const saved = JSON.parse(localStorage.getItem(favoriteKey) || '[]');
  if (Array.isArray(saved)) favorites = new Set(saved.filter((id) => entries.has(id)));
} catch { /* The catalog can still be browsed when storage is unavailable. */ }

const pageSize = 12;
const state = { category: 'all', subcategory: '', query: '', expanded: new Set(), page: 1 };
const titles = { all: '全部提示词', favorites: '我的收藏' };
let activeDetail = null;
let pendingImageId = null;
let toastTimer;

function toast(message) {
  clearTimeout(toastTimer);
  elements.toast.textContent = message;
  elements.toast.hidden = false;
  toastTimer = setTimeout(() => { elements.toast.hidden = true; }, 2750);
}

function navButton(id, title, glyph, count, child = '') {
  const active = state.category === id && state.subcategory === child;
  return `<button type="button" class="nav-button${active ? ' active' : ''}" data-category="${id}" data-subcategory="${child}"${active ? ' aria-current="page"' : ''}>
    ${glyph ? icon(glyph) : ''}<span class="nav-text">${escapeHtml(title)}</span><span class="nav-count">${count}</span>
  </button>`;
}

function renderNavigation() {
  const all = navButton('all', titles.all, 'all', catalog.length);
  elements.categoryNav.innerHTML = all + categories.map((category) => {
    const group = catalog.filter((entry) => entry.category === category.id);
    const root = navButton(category.id, category.title, category.icon, group.length);
    if (!category.children) return `<div class="nav-item">${root}</div>`;
    const expanded = state.expanded.has(category.id);
    const childGroupId = `children-${category.id}`;
    const children = category.children.map((child) =>
      navButton(category.id, child.title, '', group.filter((entry) => entry.subcategory === child.id).length, child.id));
    return `<div class="nav-item">${root}
      <button id="expand-${category.id}" class="icon-button nav-toggle" data-action="expand" data-group="${category.id}" aria-label="${expanded ? '收起' : '展开'}${escapeHtml(category.title)}子分类" aria-expanded="${expanded}" aria-controls="${childGroupId}">${icon('chevron')}</button>
    </div><div class="nav-children" id="${childGroupId}" ${expanded ? '' : 'hidden'}>${children.join('')}</div>`;
  }).join('');
  elements.collectionNav.innerHTML = navButton('favorites', titles.favorites, 'heart', favorites.size);
  get('header-count').textContent = favorites.size;
  const headerButton = document.querySelector('.header-favorites');
  if (state.category === 'favorites') headerButton.setAttribute('aria-current', 'page');
  else headerButton.removeAttribute('aria-current');
}

function categoryLabel(entry) {
  const category = categoryById.get(entry.category);
  const child = category.children?.find(({ id }) => id === entry.subcategory);
  return child ? `${category.title} · ${child.title}` : category.title;
}

function imageFor(entry, full = false) {
  return imageUrls.get(entry.id) || (full && entry.fullImage) || `assets/thumbs/${entry.id}.webp`;
}

function renderCard(entry, index) {
  const saved = favorites.has(entry.id);
  return `<article class="card" data-entry="${entry.id}">
    <div class="card-media">
      <button class="card-open" data-action="open" aria-label="查看${escapeHtml(entry.zh)}的提示词">
        <img src="${escapeHtml(imageFor(entry))}" data-entry-image="${entry.id}" alt="${escapeHtml(entry.zh)}示例" loading="${index < 4 ? 'eager' : 'lazy'}" decoding="async">
      </button>
      <button class="heart-button" data-action="favorite" aria-label="${saved ? '取消收藏' : '收藏'}${escapeHtml(entry.zh)}" aria-pressed="${saved}" title="${saved ? '取消收藏' : '收藏'}">
        ${icon('heart')}
      </button>
    </div>
    <div class="card-body">
      <span class="card-meta tone-${entry.category}">${escapeHtml(categoryLabel(entry))}</span>
      <h3>${escapeHtml(entry.zh)}</h3>
      <p class="card-en" lang="en">${escapeHtml(entry.en)}</p>
      <div class="card-actions">
        <button class="card-action copy" data-action="copy-en" title="复制${escapeHtml(entry.zh)}的英文提示词">${icon('copy')}复制英文</button>
        <button class="card-action" data-action="replace" title="替换${escapeHtml(entry.zh)}的示例图">${icon('image')}换图</button>
      </div>
    </div>
  </article>`;
}

const normalize = (text) => text.normalize('NFKC').toLowerCase().replace(/[’']/g, '').replace(/[-_/]/g, ' ');
const searchIndex = new Map(catalog.map((entry) => [
  entry.id, normalize([entry.zh, entry.en, entry.promptZh, entry.promptEn, entry.aliases, categoryLabel(entry)].join(' ')),
]));

function renderPagination(totalPages) {
  get('pagination').hidden = totalPages < 2;
  if (totalPages < 2) return;
  if (elements.pageSelect.options.length !== totalPages) {
    elements.pageSelect.replaceChildren(...Array.from({ length: totalPages }, (_, index) => {
      const page = index + 1;
      return new Option(`第 ${page} 页`, page);
    }));
  }
  elements.pageSelect.value = String(state.page);
  get('page-count').textContent = `共 ${totalPages} 页`;
  get('previous-page').disabled = state.page === 1;
  get('next-page').disabled = state.page === totalPages;
}

function renderGallery() {
  const category = categoryById.get(state.category);
  const child = category?.children?.find(({ id }) => id === state.subcategory);
  get('hero').hidden = state.category !== 'all';
  get('gallery-title').textContent = child ? `${category.title} · ${child.title}` : (category?.title || titles[state.category]);

  const children = category?.children;
  elements.subcategories.hidden = !children;
  if (children) {
    elements.subcategories.innerHTML = [{ id: '', title: `全部${category.title}` }, ...children].map(({ id, title }) => {
      const active = state.subcategory === id;
      return `<button class="chip${active ? ' active' : ''}" data-category="${category.id}" data-subcategory="${id}" aria-pressed="${active}">${escapeHtml(title)}</button>`;
    }).join('');
  }

  const tokens = normalize(state.query).trim().split(/\s+/).filter(Boolean);
  const filtered = catalog.filter((entry) => {
    const matchesGroup = state.category === 'all'
      || (state.category === 'favorites' ? favorites.has(entry.id) : entry.category === state.category);
    return matchesGroup && (!state.subcategory || entry.subcategory === state.subcategory)
      && tokens.every((token) => searchIndex.get(entry.id).includes(token));
  });
  const totalPages = Math.ceil(filtered.length / pageSize);
  state.page = Math.max(1, Math.min(state.page, totalPages));
  const start = (state.page - 1) * pageSize;
  const pageEntries = filtered.slice(start, start + pageSize);
  get('results-count').textContent = `共 ${filtered.length} 个词条`;
  elements.cards.innerHTML = pageEntries.map(renderCard).join('');
  visibleImageIds = new Set(pageEntries.map(({ id }) => id));
  loadVisibleImages();
  renderPagination(totalPages);
  elements.empty.hidden = filtered.length > 0;
  if (filtered.length === 0) {
    const searching = tokens.length > 0;
    elements.empty.innerHTML = searching
      ? `<span class="empty-icon">${icon('search')}</span><strong>没有找到匹配的词条</strong><p>试试更短的关键词，或切回全部提示词。</p><button class="chip" data-action="clear">清空搜索</button>`
      : `<span class="empty-icon">${icon('heart')}</span><strong>还没有收藏</strong><p>点击卡片右上角的爱心，把常用的词存到这里。</p><button class="chip" data-category="all">去浏览提示词</button>`;
  }
}

function changePage(page) {
  if (page === state.page) return;
  state.page = page;
  renderGallery();
  const heading = get('gallery-title');
  heading.focus({ preventScroll: true });
  heading.scrollIntoView({ block: 'start' });
}

function setMenu(open) {
  elements.sidebar.classList.toggle('open', open);
  elements.menu.setAttribute('aria-expanded', String(open));
  elements.menu.setAttribute('aria-label', open ? '关闭分类' : '展开分类');
  elements.scrim.hidden = !open;
}

function navigate(button) {
  const { category, subcategory = '' } = button.dataset;
  const area = button.closest('.subcategories, .sidebar');
  state.category = category;
  state.subcategory = subcategory;
  state.page = 1;
  if (categoryById.get(category)?.children) state.expanded.add(category);
  if (category === 'favorites' || button.classList.contains('brand')) {
    elements.search.value = '';
    state.query = '';
    updateSearchControls();
  }
  const mobileMenuOpen = elements.sidebar.classList.contains('open');
  setMenu(false);
  renderNavigation();
  renderGallery();
  if (mobileMenuOpen) elements.menu.focus();
  else if (area) area.querySelector(`[data-category="${category}"][data-subcategory="${subcategory}"]`)?.focus();
  window.scrollTo(0, 0);
}

function toggleFavorite(entry, button) {
  const saved = !favorites.has(entry.id);
  if (saved) favorites.add(entry.id);
  else favorites.delete(entry.id);
  let persisted = true;
  try { localStorage.setItem(favoriteKey, JSON.stringify([...favorites])); }
  catch { persisted = false; }
  renderNavigation();
  if (state.category === 'favorites' && !saved) {
    renderGallery();
    (elements.cards.querySelector('.heart-button') || elements.empty.querySelector('button'))?.focus();
  } else {
    button.setAttribute('aria-pressed', String(saved));
    button.setAttribute('aria-label', `${saved ? '取消收藏' : '收藏'}${entry.zh}`);
    button.title = saved ? '取消收藏' : '收藏';
  }
  toast(persisted ? (saved ? '已加入收藏' : '已取消收藏') : '收藏已更新，当前浏览器无法保存');
}

function openDetail(entry) {
  activeDetail = entry.id;
  elements.detail.dataset.entry = entry.id;
  elements.detail.innerHTML = `
    <div class="detail-head">
      <div><span class="card-meta tone-${entry.category}">${escapeHtml(categoryLabel(entry))}</span>
        <h2 id="detail-title">${escapeHtml(entry.zh)}</h2><p lang="en">${escapeHtml(entry.en)}</p></div>
      <button class="detail-close icon-button" data-action="close" aria-label="关闭详情" autofocus>${icon('x')}</button>
    </div>
    <div class="detail-content">
      <div>
        <img class="detail-image" src="${escapeHtml(imageFor(entry, true))}" data-entry-image="${entry.id}" alt="${escapeHtml(entry.zh)}示例" decoding="async">
        <div class="detail-actions">
          <button class="card-action" data-action="replace">${icon('image')}替换示例图</button>
          <button class="card-action" data-action="reset" ${imageUrls.get(entry.id) ? '' : 'hidden'}>${icon('reset')}恢复原图</button>
        </div>
      </div>
      <div>
        <section class="detail-panel"><header><strong>中文提示词</strong><button class="card-action copy" data-action="copy-zh" aria-label="复制中文提示词">${icon('copy')}复制</button></header><p>${escapeHtml(entry.promptZh)}</p></section>
        <section class="detail-panel"><header><strong>英文提示词</strong><button class="card-action copy" data-action="copy-en" aria-label="复制英文提示词">${icon('copy')}复制</button></header><p lang="en">${escapeHtml(entry.promptEn)}</p></section>
        <p class="detail-note"><strong>用法</strong>${escapeHtml(entry.note)}</p>
      </div>
    </div>`;
  elements.detail.showModal();
}

async function copyPrompt(prompt, language) {
  try {
    if (!navigator.clipboard?.writeText) throw new Error('Clipboard unavailable');
    await navigator.clipboard.writeText(prompt);
  } catch {
    const active = document.activeElement;
    const field = document.createElement('textarea');
    field.value = prompt;
    field.setAttribute('aria-label', '待复制的提示词');
    field.style.cssText = 'position:fixed;left:-9999px;top:0';
    (elements.detail.open ? elements.detail : document.body).append(field);
    field.select();
    let copied = false;
    try { copied = document.execCommand('copy'); } catch { /* Clipboard access may be blocked. */ }
    field.remove();
    active?.focus();
    if (!copied) { toast('浏览器阻止了复制，可在词条详情中选中文字'); return; }
  }
  toast(`已复制${language}提示词`);
}

let imageDatabase;
function openImageDatabase() {
  if (!imageDatabase) {
    imageDatabase = new Promise((resolve, reject) => {
      const request = indexedDB.open('huayu-prompt-atlas', 1);
      request.onupgradeneeded = () => request.result.createObjectStore('images');
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    }).catch((error) => {
      imageDatabase = undefined;
      throw error;
    });
  }
  return imageDatabase;
}

async function updateImageStorage(id, blob) {
  const db = await openImageDatabase();
  await new Promise((resolve, reject) => {
    const transaction = db.transaction('images', 'readwrite');
    const store = transaction.objectStore('images');
    if (blob) store.put(blob, id);
    else store.delete(id);
    transaction.oncomplete = resolve;
    transaction.onabort = () => reject(transaction.error);
    transaction.onerror = () => reject(transaction.error);
  });
}

function setEntryImage(id, blob) {
  const previous = imageUrls.get(id);
  if (visibleImageIds.has(id)) {
    imageUrls.set(id, blob ? URL.createObjectURL(blob) : null);
    const entry = entries.get(id);
    const selector = `[data-entry-image="${id}"]`;
    document.querySelectorAll(`#cards ${selector}, dialog[open] ${selector}`).forEach((image) => {
      image.src = imageFor(entry, image.classList.contains('detail-image'));
    });
  }
  if (previous) URL.revokeObjectURL(previous);
  if (elements.detail.open && activeDetail === id) elements.detail.querySelector('[data-action="reset"]').hidden = !blob;
}

async function loadVisibleImages() {
  const version = ++imageLoadVersion;
  for (const [id, url] of imageUrls) {
    if (visibleImageIds.has(id)) continue;
    if (url) URL.revokeObjectURL(url);
    imageUrls.delete(id);
  }
  const missing = [...visibleImageIds].filter((id) => !imageUrls.has(id) && !updatingImages.has(id));
  if (!missing.length) return;
  try {
    const db = await openImageDatabase();
    if (version !== imageLoadVersion) return;
    const store = db.transaction('images', 'readonly').objectStore('images');
    for (const id of missing) {
      const request = store.get(id);
      request.onsuccess = () => {
        if (version !== imageLoadVersion || updatingImages.has(id) || imageUrls.has(id)) return;
        if (request.result instanceof Blob) setEntryImage(id, request.result);
        else imageUrls.set(id, null);
      };
    }
  } catch { /* The original examples remain available when storage is blocked. */ }
}

async function prepareImage(file) {
  if (file.size > 32 * 1024 * 1024) throw new Error('请选择小于 32 MB 的图片');
  let bitmap;
  try { bitmap = await createImageBitmap(file); }
  catch { throw new Error('无法打开这张图，请试试 PNG、JPEG 或 WebP'); }
  try {
    const ratio = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(bitmap.width * ratio));
    canvas.height = Math.max(1, Math.round(bitmap.height * ratio));
    canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    return await new Promise((resolve, reject) => {
      canvas.toBlob((blob) => {
        if (blob) resolve(blob);
        else reject(new Error('无法处理这张图片'));
      }, 'image/webp', .89);
    });
  } finally { bitmap.close(); }
}

async function replaceImage(id, file, trigger) {
  if (updatingImages.has(id)) return;
  updatingImages.add(id);
  if (trigger) trigger.disabled = true;
  try {
    const blob = file ? await prepareImage(file) : null;
    try { await updateImageStorage(id, blob); }
    catch { toast('图片保存失败，请检查浏览器存储空间后重试'); return; }
    if (!blob && activeDetail === id) elements.detail.querySelector('[data-action="replace"]').focus();
    setEntryImage(id, blob);
    toast(blob ? '已替换示例图' : '已恢复原图');
  } catch (error) {
    toast(error.message || '无法处理这张图片');
  } finally {
    updatingImages.delete(id);
    if (trigger) trigger.disabled = false;
    if (visibleImageIds.has(id) && !imageUrls.has(id)) loadVisibleImages();
  }
}

function updateSearchControls() {
  get('clear-search').hidden = !elements.search.value;
  get('search-shortcut').hidden = Boolean(elements.search.value);
}

function search() {
  state.query = elements.search.value.trim();
  state.page = 1;
  updateSearchControls();
  renderGallery();
}

let imageTrigger;
document.addEventListener('click', (event) => {
  const button = event.target.closest('button');
  if (!button) return;
  if (button.dataset.category) { navigate(button); return; }
  const action = button.dataset.action;
  if (action === 'expand') {
    const { group } = button.dataset;
    if (state.expanded.has(group)) state.expanded.delete(group);
    else state.expanded.add(group);
    renderNavigation();
    get(`expand-${group}`).focus();
  }
  if (action === 'clear') get('clear-search').click();
  if (action === 'close') elements.detail.close();
  const entry = entries.get(button.closest('[data-entry]')?.dataset.entry);
  if (!entry) return;
  switch (action) {
    case 'open': openDetail(entry); break;
    case 'favorite': toggleFavorite(entry, button); break;
    case 'copy-en': copyPrompt(entry.promptEn, '英文'); break;
    case 'copy-zh': copyPrompt(entry.promptZh, '中文'); break;
    case 'replace':
      if (updatingImages.has(entry.id)) return;
      pendingImageId = entry.id;
      imageTrigger = button;
      elements.file.click();
      break;
    case 'reset': replaceImage(entry.id, null, button); break;
  }
});

elements.file.addEventListener('change', () => {
  if (pendingImageId && elements.file.files[0]) replaceImage(pendingImageId, elements.file.files[0], imageTrigger);
  elements.file.value = '';
  pendingImageId = null;
  imageTrigger = null;
});
elements.file.addEventListener('cancel', () => { pendingImageId = null; imageTrigger = null; });
elements.detail.addEventListener('click', (event) => {
  if (event.target === elements.detail) elements.detail.close();
});
elements.detail.addEventListener('close', () => {
  activeDetail = null;
  elements.detail.replaceChildren();
});
elements.menu.addEventListener('click', () => setMenu(!elements.sidebar.classList.contains('open')));
elements.scrim.addEventListener('click', () => { setMenu(false); elements.menu.focus(); });
matchMedia('(max-width: 700px)').addEventListener('change', () => setMenu(false));
elements.search.addEventListener('input', search);
get('search-form').addEventListener('submit', (event) => event.preventDefault());
get('clear-search').addEventListener('click', () => {
  elements.search.value = '';
  search();
  elements.search.focus();
});
get('previous-page').addEventListener('click', () => changePage(state.page - 1));
get('next-page').addEventListener('click', () => changePage(state.page + 1));
elements.pageSelect.addEventListener('change', () => changePage(Number(elements.pageSelect.value)));
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && elements.sidebar.classList.contains('open')) {
    setMenu(false);
    elements.menu.focus();
  }
  if (event.key === '/' && !event.ctrlKey && !event.metaKey && !event.altKey && !event.isComposing
    && !elements.detail.open && !event.target.closest('input, textarea, [contenteditable]')) {
    event.preventDefault();
    elements.search.focus();
  }
});

renderNavigation();
renderGallery();
