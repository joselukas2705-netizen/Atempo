// Página del catálogo, categoría, modelo, nombre, precio, descripción, características, video y duración.
const products = [
  [3,1,'MD-6011','Mini masajeador de fascia',120,'Doble cabezal y diseño compacto para llevar en el bolso.',
   ['6 cabezales de silicona intercambiables','3 velocidades y motor sin escobillas','2 baterías de 600 mAh','Carga USB-C'],4,'0:42'],
  [4,1,'MD-826','Mini pistola de percusión',130,'Masaje muscular portátil con cuatro cabezales intercambiables.',
   ['4 velocidades','Batería de 2400 mAh','Carga USB-C en 2 horas','Autonomía de 2 a 3 horas']],
  [5,1,'MD-XY18','Masajeador de mango largo',95,'Mango ergonómico para alcanzar la espalda y los hombros.',
   ['Función de calor de 55 °C (±5 °C)','6 intensidades y 6 cabezales intercambiables','2 baterías de 1800 mAh','Carga USB-C']],
  [6,1,'MD-XY-10','Masajeador de tres secciones',99,'Mango articulado con compresión fría y caliente.',
   ['6 intensidades y 6 cabezales intercambiables','Potencia de 10 W','2 baterías de 1800 mAh','Hasta 6 horas de autonomía','Carga USB-C en 4,5 horas']],
  [7,1,'MD-XY-20','Masajeador de rodillos',110,'Rodillos con 24 nodos para cuello, hombros, espalda y piernas.',
   ['3 velocidades y motor sin escobillas','2 baterías de 1800 mAh','Carga USB-C en 1,5 horas','Hasta 43 minutos de autonomía con la luz encendida']],
  [9,2,'MD-LR02','Masajeador de ojos',215,'Antifaz con frío, calor y música por Bluetooth.',
   ['12 modos de masaje','Vibración multifrecuencia','Temporizador inteligente','Batería de 1500 mAh y carga USB-C'],1,'0:38'],
  [10,2,'MD-J19-H','Masajeador térmico',90,'Vibración y calor para abdomen, piernas, brazos y espalda.',
   ['5 niveles de vibración y 3 de calor','Potencia de 30 W','Batería de 1800 mAh','150 minutos de autonomía','Tiempo de carga de 4 horas'],3,'0:39'],
  [11,2,'MD-9860','Masajeador de rodilla',155,'Compresa caliente con vibración y compresión inteligente.',
   ['Batería de 4000 mAh','Potencia de 12 W y voltaje de 3,7 V','Carga de 5 V y 1,5 A','Peso de 510 g'],2,'0:57'],
  [13,3,'MD-CMY-108','Aspiradora de ácaros',99,'Aspiradora recargable para colchones, almohadas y sofás.',
   ['Succión y luz ultravioleta','Filtro HEPA para partículas finas de polvo','Batería recargable']],
  [14,3,'MD-F19-03','Robot limpiavidrios',550,'Limpieza de ventanas, mamparas, espejos y cerámicos.',
   ['Succión de 2600 Pa','Batería de 650 mAh','Tanque de agua de 100 ml','Control remoto y aplicación móvil']]
].map(([page,category,model,name,price,description,specs,clip,time]) =>
  ({page,category,model,name,price,description,specs,clip,time}));


const WHATSAPP = '51946345026'
const groups = {
 musculares:{icon:'01',name:'Masajeadores musculares',text:'Percusión, rodillos y cabezales intercambiables.'},
 personal:{icon:'02',name:'Cuidado personal',text:'Masajeadores para ojos, cuerpo y rodillas.'},
 hogar:{icon:'03',name:'Tecnología para el hogar',text:'Limpieza de textiles y superficies.'}
}
const titles = {1:'Catálogo Atempo 2026',2:'Masajeadores musculares',8:'Cuidado personal',12:'Tecnología para el hogar',15:'Contacto'}
const pages = Array.from({length:15}, (_,i)=>{
 const n=i+1
 const p=products.find(item=>item.page===n)
 return p ? {...p,n,group:Object.keys(groups)[p.category-1],code:p.model,detail:p.description,video:p.clip && p.clip+'.mp4'} :
 {n,name:titles[n],group:'catalogo'}
})
const itemsForSale = pages.filter(page => page.group !== 'catalogo')
const money = new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'PEN' })
const picture = n => 'pagina-' + n + '.jpg'
const normalize = value => value.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
const $ = selector => document.querySelector(selector)
const $$ = selector => [...document.querySelectorAll(selector)]
const waLink = text => 'https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent(text)

/* ---------- Pedido (se guarda en el navegador) ---------- */
let order = {}
try { order = JSON.parse(localStorage.getItem('atempo-pedido')) || {} } catch { order = {} }
const saveOrder = () => { try { localStorage.setItem('atempo-pedido', JSON.stringify(order)) } catch {} }
const orderItems = () => Object.entries(order)
  .map(([n, qty]) => ({ page: pages[n - 1], qty }))
  .filter(item => item.page && item.qty > 0)
  .sort((a, b) => a.page.n - b.page.n)
const orderUnits = () => orderItems().reduce((sum, item) => sum + item.qty, 0)
const orderTotal = () => orderItems().reduce((sum, item) => sum + item.qty * (item.page.price || 0), 0)

function actionHTML(n) {
  const qty = order[n] || 0
  if (!qty) {
    return '<button type="button" class="button add" data-add="' + n + '"><span aria-hidden="true">＋</span> Agregar</button>'
  }
  const name = pages[n - 1].name
  return '<div class="stepper" role="group" aria-label="Cantidad de ' + name + '">' +
    '<button type="button" data-dec="' + n + '" aria-label="Quitar uno">−</button>' +
    '<span aria-live="polite">' + qty + '</span>' +
    '<button type="button" data-inc="' + n + '" aria-label="Agregar uno">+</button></div>'
}

function setQty(n, qty) {
  const before = order[n] || 0
  if (qty > 0) order[n] = Math.min(qty, 999)
  else delete order[n]
  saveOrder()

  // Mantiene el foco en el mismo control después de actualizar.
  const focused = document.activeElement
  const kind = focused && ['add', 'inc', 'dec'].find(key => focused.dataset?.[key] == n)
  const scope = focused?.closest('#order-list, #viewer, #products')
  $$('[data-action-for="' + n + '"]').forEach(el => { el.innerHTML = actionHTML(n) })
  updateOrderUI()
  if (kind && scope) {
    const box = scope.querySelector('[data-action-for="' + n + '"]')
    const target = box && (box.querySelector('[data-' + kind + ']') || box.querySelector('button'))
    if (target) target.focus()
    else if (scope.id === 'order-list') $('#order-close').focus()
  }

  if (qty > before) toast('✓ ' + pages[n - 1].name + ' agregado (' + qty + ')')
}

function updateOrderUI() {
  const units = orderUnits()
  $$('[data-order-count]').forEach(el => { el.textContent = units })
  const summary = units + (units === 1 ? ' unidad' : ' unidades') + ' · ' + money.format(orderTotal())
  $$('[data-order-summary]').forEach(el => { el.textContent = summary })
  $('.order-fab').hidden = units === 0
  $('.whatsapp-fab').hidden = units > 0
  if (orderDialog.open) renderOrder()
}

let toastTimer
function toast(text) {
  const el = $('#toast')
  el.textContent = text
  el.classList.add('show')
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => el.classList.remove('show'), 2200)
}

/* ---------- Tarjetas ---------- */
function thumbnail(page, eager = false) {
  return '<span class="thumbnail"><img src="mdhl-' + page.n + '.jpg" loading="' + (eager ? 'eager' : 'lazy') + '" alt=""></span>'
}

function productCard(page, index) {
  const group = groups[page.group]
  return '<article class="product-card" data-group="' + page.group + '">' +
    '<button class="product-image" type="button" data-page="' + page.n + '" aria-label="Ver ficha: ' + page.name + '">' +
    thumbnail(page, index < 4) +
    '<span class="badge">' + group.icon + ' ' + group.name + '</span>' +
    '<span class="image-open"><span aria-hidden="true">🔍</span> Ver ficha</span></button>' +
    '<div class="product-info">' +
    '<h3><button type="button" data-page="' + page.n + '">' + page.name + '</button></h3>' +
    (page.detail ? '<p class="product-detail">' + page.detail + '</p>' : '') +
    '<p class="code">Código: <strong>' + page.code + '</strong></p>' +
    '<div class="product-buy">' +
    '<strong class="price">' + money.format(page.price) + '</strong>' +
    '<div class="card-action" data-action-for="' + page.n + '">' + actionHTML(page.n) + '</div>' +
    '</div>' +
    (page.video ? '<button type="button" class="product-video" data-page="' + page.n + '" data-video>▷ Ver video</button>' : '') +
    '</div></article>'
}

/* ---------- Categorías ---------- */
function renderCategories() {
  $('#stat-products').textContent = itemsForSale.length
  $('#category-cards').innerHTML = Object.entries(groups)
    .filter(([key]) => key !== 'catalogo')
    .map(([key, group]) => {
      const items = itemsForSale.filter(page => page.group === key)
      const cover = items[0]
      const min = Math.min(...items.map(page => page.price))
      return '<button type="button" class="category-card" data-group="' + key + '" data-category="' + key + '">' +
        '<span class="category-photo">' + thumbnail(cover) + '</span>' +
        '<span class="category-body">' +
        '<span class="category-icon" aria-hidden="true">' + group.icon + '</span>' +
        '<strong>' + group.name + '</strong>' +
        '<span class="category-text">' + group.text + '</span>' +
        '<span class="category-meta"><span>' + items.length + ' productos</span><span>Desde ' + money.format(min) + '</span></span>' +
        '<span class="category-go">Ver ' + group.name.toLowerCase() + ' →</span>' +
        '</span></button>'
    }).join('')
}

/* ---------- Catálogo ---------- */
const search = $('#search')
const sort = $('#sort')
const chips = $$('[data-filter]')
const grid = $('#products')
const empty = $('#empty')
const resultCount = $('#result-count')
let category = 'all'

function renderCatalog() {
  const query = search.value.trim()
  const terms = normalize(query).split(/\s+/).filter(Boolean)
  const rows = itemsForSale.filter(page => {
    const searchable = normalize([
      page.name, page.code, page.detail, ...page.specs, groups[page.group].name,
      String(page.price), page.price.toFixed(2), money.format(page.price),
    ].join(' '))
    return (category === 'all' || page.group === category || (category === 'convideo' && page.video)) &&
      terms.every(term => searchable.includes(term.replace(/(?<=\d),(?=\d)/g, '.')))
  })

  if (sort.value === 'asc') rows.sort((a, b) => a.price - b.price || a.n - b.n)
  if (sort.value === 'desc') rows.sort((a, b) => b.price - a.price || a.n - b.n)

  const label = rows.length + (rows.length === 1 ? ' producto' : ' productos')
  resultCount.innerHTML = query
    ? '<strong>' + label + '</strong> para “' + escapeHTML(query) + '”'
    : category === 'all'
      ? 'Mostrando <strong>' + label + '</strong>'
      : 'Mostrando <strong>' + label + '</strong>' + (category === 'convideo' ? ' con video' : ' en ' + groups[category].name)

  // Sin búsqueda: se muestran agrupados por categoría con su título.
  if (!terms.length && rows.length && category !== 'convideo' && sort.value === 'page') {
    const keys = category === 'all' ? Object.keys(groups).filter(key => key !== 'catalogo') : [category]
    let index = 0
    grid.innerHTML = keys.map(key => {
      const items = rows.filter(page => page.group === key)
      if (!items.length) return ''
      const group = groups[key]
      return '<section class="group-block" data-group="' + key + '" aria-label="' + group.name + '">' +
        '<header class="group-heading"><span class="group-icon" aria-hidden="true">' + group.icon + '</span>' +
        '<div><h3>' + group.name + ' <small>' + items.length + '</small></h3><p>' + group.text + '</p></div></header>' +
        '<div class="product-grid">' + items.map(page => productCard(page, index++)).join('') + '</div></section>'
    }).join('')
  } else {
    grid.innerHTML = rows.length ? '<div class="product-grid">' + rows.map(productCard).join('') + '</div>' : ''
  }
  empty.hidden = rows.length > 0
}

function escapeHTML(text) {
  return text.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c])
}

function chooseCategory(value) {
  category = value
  chips.forEach(button => button.setAttribute('aria-pressed', button.dataset.filter === value))
  renderCatalog()
}

/* ---------- Videos ---------- */
function presentationContent(page) {
  return '<video controls playsinline preload="none" poster="' + page.clip + '.jpg" aria-label="Presentación de ' +
    page.name + '"><source src="' + page.video + '" type="video/mp4">' +
    'Tu navegador no admite video integrado. <a href="' + page.video + '">Abrir el video</a>.</video>'
}

function renderPresentations() {
  const rows = pages.filter(page => page.video)
  $('#videos').hidden = rows.length === 0
  $('#nav-videos').hidden = rows.length === 0
  $('#presentation-list').innerHTML = rows.map(page =>
    '<article class="presentation-card">' + presentationContent(page) +
    '<div class="presentation-info"><h3>' + page.name + '</h3><button type="button" class="text-link" data-page="' + page.n +
    '">Ver ficha →</button></div></article>'
  ).join('')
}

/* ---------- Visor ---------- */
const viewer = $('#viewer')
const viewerBody = $('.viewer-body')
const fullImage = $('#full-image')
const title = $('#viewer-title')
const position = $('#viewer-position')
const prev = $('#prev')
const next = $('#next')
const save = $('#save')
const localFile = location.protocol === 'file:'
const zoom = $('#zoom')
const sheet = $('#sheet')
const viewerPresentation = $('#viewer-presentation')
const toggle = $('#toggle-video')
function switchMedia(show) {
  const movie = viewerPresentation.querySelector('video')
  sheet.hidden = show
  viewerPresentation.hidden = !show
  zoom.hidden = show
  save.hidden = show
  toggle.textContent = show ? '← Volver a la ficha' : '▶ Ver video'
  viewerBody.scrollTop = 0
  if(show) movie.play().catch(()=>{})
  else movie?.pause()
}
toggle.onclick = () => switchMedia(viewerPresentation.hidden)
document.addEventListener('play', e => {
  $$('video').forEach(v=>{if(v!==e.target)v.pause()})
},true)
const viewerProduct = $('#viewer-product')
const viewerAction = $('#viewer-action')
let activePage = 1

function resetZoom() {
  sheet.classList.remove('zoomed')
  zoom.setAttribute('aria-pressed', 'false')
  zoom.textContent = '🔍 Ampliar'
  sheet.scrollTo(0, 0)
}

function showPage(n, showPresentation = false) {
  const page = pages[n - 1]
  if (!page) return
  activePage = n
  title.textContent = page.name
  position.textContent = (page.group === 'catalogo' ? 'Catálogo' : groups[page.group].icon + ' ' + groups[page.group].name) +
    ' · Pág. ' + n + ' de ' + pages.length
  fullImage.src = picture(n)
  fullImage.alt = [page.name, page.detail, ...(page.specs || [])].filter(Boolean).join('. ')
  save.href = picture(n)
  if (localFile) {
    save.removeAttribute('download')
    save.target = '_blank'
    save.rel = 'noopener'
    save.textContent = 'Abrir imagen'
  } else {
    save.download = 'Atempo-pagina-' + n + '.jpg'
  }
  prev.disabled = n === 1
  next.disabled = n === pages.length

  const isProduct = page.group !== 'catalogo'
  viewerProduct.hidden = !isProduct
  if (isProduct) {
    $('#viewer-code').textContent = 'Código: ' + page.code
    $('#viewer-price').textContent = money.format(page.price)
    $('#viewer-ask').href = waLink('Hola Atempo 👋, quiero información sobre: ' + page.name + ' (Cód. ' + page.code + ').')
    viewerAction.dataset.actionFor = n
    viewerAction.innerHTML = actionHTML(n)
  } else {
    delete viewerAction.dataset.actionFor
  }

  resetZoom()
  toggle.hidden = !page.video
  viewerPresentation.hidden = !page.video
  viewerPresentation.innerHTML = page.video ? presentationContent(page) : ''
  if (!viewer.open) viewer.showModal()
  document.body.classList.add('dialog-open')
  viewerBody.scrollTop = 0
  switchMedia(Boolean(showPresentation && page.video))
}

/* ---------- Panel de pedido ---------- */
const orderDialog = $('#order')

function renderOrder() {
  const items = orderItems()

  $('#order-empty').hidden = items.length > 0
  $('#order-footer').hidden = items.length === 0

  $('#order-list').innerHTML = items.map(({ page, qty }) =>
    '<li class="order-item">' + thumbnail(page) +
    '<div class="order-item-info"><strong>' + page.name + '</strong>' +
    '<small>Cód. ' + page.code + ' · ' + money.format(page.price) + ' c/u</small>' +
    '<div class="order-item-row"><div class="card-action" data-action-for="' + page.n + '">' + actionHTML(page.n) + '</div>' +
    '<strong class="price">' + money.format(page.price * qty) + '</strong></div></div>' +
    '<button type="button" class="icon-button small" data-remove="' + page.n + '" aria-label="Quitar ' + page.name + '">🗑</button>' +
    '</li>'
  ).join('')

  $('#order-total').textContent = money.format(orderTotal())
  $('#order-send').href = waLink(orderMessage())
}

function orderMessage() {
  const name = $('#order-name').value.trim()
  const lines = orderItems().map(({ page, qty }) =>
    '• ' + qty + ' x ' + page.name + ' (Cód. ' + page.code + ') – ' + money.format(page.price) + ' c/u')
  return 'Hola Atempo 👋, quiero hacer este pedido:\n\n' + lines.join('\n') +
    '\n\nTotal de unidades: ' + orderUnits() +
    '\nTotal referencial: ' + money.format(orderTotal()) +
    (name ? '\n\nMi nombre: ' + name : '') +
    '\n\n¿Me confirman stock y entrega? ¡Gracias!'
}

function openOrder() {
  renderOrder()
  if (viewer.open) viewer.close()
  if (!orderDialog.open) orderDialog.showModal()
  document.body.classList.add('dialog-open')
}

/* ---------- Eventos ---------- */
chips.forEach(button => button.addEventListener('click', () => chooseCategory(button.dataset.filter)))
search.addEventListener('input', renderCatalog)
sort.addEventListener('change', renderCatalog)
$('#reset').addEventListener('click', () => {
  search.value = ''
  sort.value = 'page'
  chooseCategory('all')
  search.focus()
})

document.addEventListener('click', event => {
  const target = event.target.closest('[data-page], [data-add], [data-inc], [data-dec], [data-remove], [data-category], [data-open-order]')
  if (!target) return
  const d = target.dataset
  if (d.add) setQty(Number(d.add), 1)
  else if (d.inc) setQty(Number(d.inc), (order[d.inc] || 0) + 1)
  else if (d.dec) setQty(Number(d.dec), (order[d.dec] || 0) - 1)
  else if (d.remove) setQty(Number(d.remove), 0)
  else if (d.category) {
    search.value = ''
    chooseCategory(d.category)
    $('#catalogo').scrollIntoView()
  }
  else if ('openOrder' in d) openOrder()
  else if (d.page) showPage(Number(d.page), 'video' in d)
})

$('#close').addEventListener('click', () => viewer.close())
viewer.addEventListener('close', () => {
  viewerPresentation.replaceChildren()
  if (!orderDialog.open) document.body.classList.remove('dialog-open')
})
viewer.addEventListener('click', event => { if (event.target === viewer) viewer.close() })
prev.addEventListener('click', () => showPage(activePage - 1))
next.addEventListener('click', () => showPage(activePage + 1))
zoom.addEventListener('click', () => {
  if (sheet.classList.contains('zoomed')) {
    resetZoom()
    return
  }
  sheet.classList.add('zoomed')
  zoom.setAttribute('aria-pressed', 'true')
  zoom.textContent = '↙ Ajustar'
  sheet.focus({ preventScroll: true })
})
viewer.addEventListener('keydown', event => {
  if (event.target.closest('video') || event.target === sheet && sheet.classList.contains('zoomed')) return
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    event.preventDefault()
    showPage(activePage + (event.key === 'ArrowLeft' ? -1 : 1))
  }
})

$('#order-close').addEventListener('click', () => orderDialog.close())
orderDialog.addEventListener('click', event => { if (event.target === orderDialog) orderDialog.close() })
orderDialog.addEventListener('close', () => {
  if (!viewer.open) document.body.classList.remove('dialog-open')
})
$('#order-name').addEventListener('input', () => { $('#order-send').href = waLink(orderMessage()) })
$('#order-browse').addEventListener('click', () => {
  orderDialog.close()
  $('#catalogo').scrollIntoView()
})
$('#order-clear').addEventListener('click', () => {
  if (!confirm('¿Vaciar todo el pedido?')) return
  order = {}
  saveOrder()
  $$('[data-action-for]').forEach(el => { el.innerHTML = actionHTML(Number(el.dataset.actionFor)) })
  updateOrderUI()
  renderOrder()
})

renderCategories()
renderCatalog()
renderPresentations()
updateOrderUI()

