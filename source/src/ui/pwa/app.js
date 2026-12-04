// ui.pwa — Ring 3 (ui). Hash-routed single page app. Renders the declarative page specs from
// pages.js and the view models returned by the application service. No clinical logic here.
import { service } from './composition-root.js';
import { buildPages } from './pages.js';

export const APP_VERSION = '2.3.1';
const catalog = service.catalog();
const PAGES = buildPages(catalog);
const BY_ROUTE = Object.fromEntries(PAGES.map((p) => [p.route, p]));
const lastViews = {}; // session-only (never persisted): feeds the encounter summary and report
const assessmentDrafts = new Map(); // raw form state, keyed by section for this tab only
const reportValues = {}; // session-only report form (patient data): never persisted, cleared on demand
// Illustration registry (title, alt, prompt, status). Missing/unreadable registry → placeholders only.
const IMAGES = await fetch(new URL('./images/images.json', import.meta.url)).then((r) => (r.ok ? r.json() : { images: [] })).catch(() => ({ images: [] }));
const IMAGE_BY_ID = new Map((IMAGES.images || []).map((i) => [i.id, i]));
const SIGNS = service.signs();
const SIGN_BY_ID = new Map(SIGNS.map((x) => [x.id, x]));
let sboStartedAt = null;
let sboInterval;
let sboMilestone = 0;
const SBO_TIMES = [0, 20, 40, 60];

// ---------- tiny DOM helper (textContent only, no innerHTML with data) ----------
function h(tag, attrs = {}, ...children) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v == null || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k === 'dataset') Object.assign(el.dataset, v);
    else el.setAttribute(k, v === true ? '' : v);
  }
  for (const c of children.flat()) if (c != null && c !== false) el.append(c instanceof Node ? c : document.createTextNode(String(c)));
  return el;
}

// ---------- theme ----------
function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', theme === 'dark' ? '#0b1220' : '#f6f8fb');
}
applyTheme(service.getPreference('theme', 'dark'));

// ---------- result card ----------
function list(title, items, cls, heading = 'h4') {
  if (!items || !items.length) return null;
  return h('div', { class: `block ${cls || ''}` }, h(heading, {}, title), h('ul', {}, items.map((i) => h('li', {}, i))));
}

function guidanceText(g) {
  if (!g) return [];
  return [`Próximos pasos — ${g.title}`,
    ...g.differentials.map((d) => `  Diferencial: ${d.name}${d.clue ? ` (${d.clue})` : ''}`),
    ...g.exams.map((e) => `  Examen/medición: ${e.name}${e.routine ? '' : ' — NO de rutina'}${e.when ? ` (${e.when})` : ''}`),
    ...g.treatment.map((t) => `  Tratamiento/soporte: ${t.text}`),
    ...g.avoid.map((a) => `  No recomendado: ${a.text}`)];
}

function viewText(v) {
  return [`[${v.badge.label}] ${v.headline}`, ...v.details, ...v.actions.map((a) => `→ ${a}`), ...guidanceText(v.guidance)].join('\n');
}

function guidanceBlock(g) {
  if (!g) return null;
  const srcs = (ids) => h('span', { class: 'src' }, ` [${ids.join(', ')}]`);
  return h('details', { class: 'guidance', open: true },
    h('summary', {}, `Próximos pasos: ${g.title}`),
    g.differentials.length ? h('div', { class: 'block' }, h('h4', {}, 'Diagnósticos diferenciales a considerar'),
      h('ul', {}, g.differentials.map((d) => h('li', {}, h('strong', {}, d.name), d.clue ? ` — ${d.clue}` : '', srcs(d.sources))))) : null,
    h('div', { class: 'block' }, h('h4', {}, 'Exámenes y mediciones'),
      h('ul', {}, g.exams.map((e) => h('li', {}, h('span', { class: `tag ${e.routine ? 'yes' : 'no'}` }, e.routine ? 'Sí' : 'No de rutina'), ' ', h('strong', {}, e.name), e.when ? ` — ${e.when}` : '', srcs(e.sources))))),
    g.monitoring.length ? h('div', { class: 'block' }, h('h4', {}, 'Reevaluación'), h('ul', {}, g.monitoring.map((m) => h('li', {}, m.text, srcs(m.sources))))) : null,
    h('div', { class: 'block actions' }, h('h4', {}, 'Tratamiento y soporte'),
      h('ul', {}, g.treatment.map((t) => h('li', {}, t.text, t.route ? [' ', h('a', { href: `#/${t.route}` }, 'abrir')] : null, srcs(t.sources))))),
    g.avoid.length ? h('div', { class: 'block cautions' }, h('h4', {}, 'No recomendado'), h('ul', {}, g.avoid.map((a) => h('li', {}, a.text, srcs(a.sources))))) : null,
    g.cautions.length ? list('Atención', g.cautions, 'cautions') : null,
    h('p', { class: 'small muted' }, `Fuentes: ${g.citations.map((c) => c.id).join(' · ')} · afirmaciones ${g.claims.map((c) => c.id).join(', ')} (revisión clínica pendiente)`));
}

// ---------- illustrations and sign help ----------
function figure(imageId) {
  const img = IMAGE_BY_ID.get(imageId);
  if (img?.status !== 'ready') return null;
  const media = h('img', { src: `./${img.path}`, alt: img.alt, loading: 'lazy', width: 1536, height: 1024 });
  const caption = h('figcaption', {}, img.title,
    img.clinicalReview === 'approved' ? null : h('span', { class: 'art-review' }, 'Ilustración para revisión clínica'),
    img.panelLabels ? h('ol', { class: 'art-legend', start: 0 }, img.panelLabels.map((label) => h('li', {}, label))) : null,
    img.reference ? h('a', { href: img.reference, target: '_blank', rel: 'noopener' }, 'Fuente: MINSAL 2024, tabla 2') : null);
  const panels = img.panelLabels ? h('div', { class: 'art-panels', 'aria-hidden': 'true' },
    img.panelLabels.map((_, i) => h('span', {}, i))) : null;
  media.addEventListener('error', () => {
    media.replaceWith(h('p', { class: 'small muted' }, img.alt));
    panels?.remove();
  }, { once: true });
  return h('figure', { class: 'fig' }, h('div', { class: 'art', dataset: { kind: img.kind } }, media, panels), caption);
}

function signCard(sg, { open = false, inline = false, named = false } = {}) {
  const figures = sg.images.map(figure).filter(Boolean);
  return h('details', { class: inline ? 'sign field-guide' : 'sign', open, id: inline ? null : `sg-${sg.id}` },
    inline ? h('summary', {}, 'Cómo evaluar y qué observar', named ? ` · ${sg.name}` : null)
      : h('summary', {}, sg.name, h('span', { class: 'small muted' }, ` · ${sg.groupLabel}`)),
    h('dl', {}, h('dt', {}, 'Cómo evaluar'), h('dd', {}, sg.technique), h('dt', {}, 'Normal'), h('dd', {}, sg.normal), h('dt', {}, 'Alterado'), h('dd', {}, sg.abnormal)),
    figures.length ? h('div', { class: 'figs' }, figures) : null,
    h('p', { class: 'small muted' }, `Afirmaciones ${[sg.claim, ...(sg.relatedClaims || [])].join(', ')}`,
      inline ? null : ` · se usa en: ${sg.usedIn.map((r) => (BY_ROUTE[r] ? BY_ROUTE[r].short : r)).join(', ')}`));
}

function signsBlock(page) {
  const inlineIds = new Set(page.sections.flatMap((section) => section.fields.flatMap((field) => field.signs || [])));
  const ids = service.signsForRoute(page.route).filter((id) => !inlineIds.has(id));
  if (!ids.length) return null;
  return h('details', { class: 'card signs' }, h('summary', {}, 'Otros signos y pruebas'),
    ids.map((id) => signCard(SIGN_BY_ID.get(id))));
}

async function copy(text, btn) {
  try { await navigator.clipboard.writeText(text); btn.textContent = 'Copiado ✓'; } catch { btn.textContent = 'No se pudo copiar'; }
  setTimeout(() => { btn.textContent = 'Copiar'; }, 1500);
}

function resultCard(v) {
  const cites = h('details', { class: 'evidence' },
    h('summary', {}, `Evidencia (${v.citations.length})`),
    h('ol', {}, v.citations.map((c) => h('li', {},
      h('span', { class: 'etype' }, c.typeLabel), ' ', c.citation, ' ',
      c.link ? h('a', { href: c.link, target: '_blank', rel: 'noopener' }, 'Abrir fuente') : null))));
  const REVIEW = {
    documentary: 'respaldo documental directo', professional: 'revisión profesional registrada',
    'design-decision': 'decisión documentada de la aplicación', 'needs-review': 'respaldo o revisión pendiente',
    discrepancy: 'discrepancia abierta', 'changes-requested': 'cambios solicitados'
  };
  const claims = (v.claims || []).length ? h('details', { class: 'evidence' },
    h('summary', {}, `Afirmaciones y vigencia (${v.claims.length})`),
    h('ul', {}, v.claims.map((c) => h('li', {}, h('strong', {}, c.id), ` ${c.section} · revisado ${c.lastReviewed} · próxima ${c.nextDue} (${c.stability}) · ${REVIEW[c.releaseReview] || c.releaseReview}`)))) : null;
  const btn = h('button', { class: 'ghost small', type: 'button' }, 'Copiar');
  btn.addEventListener('click', () => copy(viewText(v), btn));
  return h('article', { class: `result level-${v.badge.level}`, 'aria-live': 'polite' },
    h('div', { class: 'result-head' }, h('span', { class: `badge ${v.badge.level}` }, v.badge.label), btn),
    h('h3', {}, v.headline),
    list('Detalle', v.details),
    list('Acciones', v.actions, 'actions'),
    list('Precauciones', v.cautions, 'cautions'),
    guidanceBlock(v.guidance),
    cites,
    claims);
}

// ---------- forms ----------
function readValues(form, section) {
  const v = {};
  for (const f of section.fields) {
    if (f.type === 'multi') {
      v[f.id] = [...form.querySelectorAll(`input[name="${f.id}"]:checked`)].map((i) => i.value);
    } else if (f.type === 'toggle') {
      const el = form.querySelector(`[name="${f.id}"]`);
      v[f.id] = el ? el.checked : false;
    } else {
      const el = form.querySelector(`[name="${f.id}"]`);
      if (!el) continue;
      const raw = el.value.trim();
      if (raw === '') continue;
      v[f.id] = f.type === 'number' || f.int ? Number(raw.replace(',', '.')) : raw;
    }
  }
  return v;
}

function fieldEl(f, onChange) {
  const id = `f-${f.id}-${Math.random().toString(36).slice(2, 7)}`;
  const hint = f.hint ? h('small', { class: 'hint' }, f.hint) : null;
  if (f.type === 'toggle') {
    return h('label', { class: 'toggle' },
      h('input', { type: 'checkbox', name: f.id, onchange: onChange }), h('span', { class: 'switch', 'aria-hidden': 'true' }), h('span', {}, f.label, hint ? h('br') : null, hint));
  }
  if (f.type === 'multi') {
    return h('fieldset', { class: 'multi' }, h('legend', {}, f.label),
      f.choices.map(([val, label]) => h('label', { class: 'chip' }, h('input', { type: 'checkbox', name: f.id, value: val, onchange: onChange }), h('span', {}, label))));
  }
  const label = h('label', { for: id }, f.label, f.unit ? h('span', { class: 'unit' }, ` (${f.unit})`) : null, f.required ? h('span', { class: 'req', title: 'requerido' }, ' *') : null);
  let input;
  if (f.type === 'select') {
    input = h('select', { id, name: f.id, onchange: onChange },
      f.default ? null : h('option', { value: '' }, '— seleccionar —'),
      f.choices.map(([val, l]) => h('option', { value: val, selected: f.default === val }, l)));
  } else {
    input = h('input', { id, name: f.id, type: 'number', inputmode: 'decimal', min: f.min, max: f.max, step: f.step || 'any', oninput: onChange });
  }
  return h('div', { class: 'field' }, label, input, hint);
}

function refreshTabStates() {
  for (const link of document.querySelectorAll('.algorithm-tab')) {
    const page = BY_ROUTE[link.dataset.route];
    const hasResult = page.sections.some((section) => assessmentDrafts.get(section)?.kind);
    link.querySelector('.tab-status').hidden = !hasResult;
    link.setAttribute('aria-label', hasResult ? `${page.short}, con resultado` : page.short);
  }
}

function sectionEl(page, section, idx) {
  const out = h('div', { class: 'out' }, h('p', { class: 'muted' }, 'Complete los campos para ver la recomendación.'));
  const form = h('form', { class: 'card form', onsubmit: (e) => e.preventDefault(), novalidate: true,
    onreset: () => {
      delete lastViews[assessmentDrafts.get(section)?.kind];
      assessmentDrafts.delete(section);
      refreshTabStates();
      setTimeout(() => { if (form.isConnected) update(); }, 0);
    }
  });
  const update = (record = false) => {
    const v = readValues(form, section);
    for (const f of section.fields) {
      const wrap = form.querySelector(`[data-field="${f.id}"]`);
      wrap.hidden = f.showIf ? !f.showIf(v) : false;
      if (wrap.hidden) delete v[f.id];
    }
    let draft;
    if (record) {
      delete lastViews[assessmentDrafts.get(section)?.kind];
      draft = { values: controls.map((el) => el.type === 'checkbox' ? el.checked : el.value) };
      assessmentDrafts.set(section, draft);
    }
    const missing = section.fields.filter((f) => f.required && (!f.showIf || f.showIf(v)) && v[f.id] === undefined);
    out.replaceChildren();
    const r = missing.length ? null : section.compute(v, service);
    recordBtn.hidden = !r?.ok || assessmentDrafts.has(section);
    if (draft && r?.ok) {
      draft.kind = r.view.kind;
      lastViews[r.view.kind] = r.view;
    }
    if (record) refreshTabStates();
    if (missing.length) {
      out.append(h('p', { class: 'muted' }, `Falta: ${missing.map((f) => f.label).join(', ')}`));
      return;
    }
    if (!r.ok) {
      out.append(h('p', { class: 'error', role: 'alert' }, `Revise los datos: ${r.error.message}`));
      return;
    }
    out.append(resultCard(r.view));
  };
  const recordBtn = h('button', { type: 'button', hidden: true, onclick: () => update(true) }, 'Registrar evaluación');
  form.append(h('h2', {}, section.title), ...section.fields.map((f) => h('div', { dataset: { field: f.id } },
    fieldEl(f, () => update(true)),
    (f.signs || []).map((id) => signCard(SIGN_BY_ID.get(id), { inline: true, named: f.signs.length > 1 })))),
    h('div', { class: 'row' }, recordBtn, h('button', { type: 'reset', class: 'ghost' }, 'Limpiar')));
  const controls = [...form.querySelectorAll('input, select')];
  const saved = assessmentDrafts.get(section)?.values;
  if (saved) controls.forEach((el, i) => { el[el.type === 'checkbox' ? 'checked' : 'value'] = saved[i]; });
  queueMicrotask(update);
  return h('section', { class: 'section', id: `${page.route}-${idx}` }, form, out);
}

// ---------- special blocks ----------
function vitalsTable() {
  return h('details', { class: 'card' }, h('summary', {}, 'Tabla de referencia (p1 · p10 · p50 · p90 · p99)'),
    h('div', { class: 'table-wrap' }, h('table', {},
      h('thead', {}, h('tr', {}, h('th', {}, 'Edad'), h('th', {}, 'FR (rpm)'), h('th', {}, 'FC (lpm)'))),
      h('tbody', {}, catalog.vitalBands.map((b) => h('tr', {}, h('td', {}, b.id),
        h('td', {}, `${b.rr.p1} · ${b.rr.p10} · ${b.rr.p50} · ${b.rr.p90} · ${b.rr.p99}`),
        h('td', {}, `${b.hr.p1} · ${b.hr.p10} · ${b.hr.p50} · ${b.hr.p90} · ${b.hr.p99}`)))))),
    h('p', { class: 'muted small' }, 'Fleming S, et al. Lancet 2011 (apéndice web, Web Tables 4-5). Todos los valores verificados contra el apéndice de la autora.'));
}

function sboTimer() {
  const box = h('div', { class: 'card timer' }, h('h2', {}, 'Temporizador de 1 hora con avisos cada 20 minutos'));
  const listEl = h('ol', { class: 'doses' });
  const status = h('p', { class: 'muted sbo-countdown' }, 'Use los avisos según el plan indicado por el equipo tratante.');
  const start = h('button', { type: 'button' }, sboStartedAt === null ? 'Iniciar hora' : 'Reiniciar hora');
  start.addEventListener('click', () => {
    sboStartedAt = Date.now();
    sboMilestone = 0;
    start.textContent = 'Reiniciar hora';
    clearInterval(sboInterval);
    sboInterval = setInterval(updateSboTimer, 1000);
    updateSboTimer();
  });
  box.append(status, listEl, h('div', { class: 'row' }, start));
  return box;
}

function updateSboTimer() {
  if (sboStartedAt === null) return;
  const minutes = Math.max(0, Date.now() - sboStartedAt) / 60000;
  const current = SBO_TIMES.findLastIndex((time) => minutes >= time);
  const next = SBO_TIMES[current + 1];
  const notice = document.querySelector('.sbo-timer-notice');
  const event = current === 3 ? 'Hora completada: reevaluar y registrar.'
    : current === 0 ? 'SBO: temporizador en curso.' : `SBO: hito programado del minuto ${SBO_TIMES[current]}.`;
  if (notice && notice.textContent !== event) notice.textContent = event;
  const countdown = document.querySelector('.sbo-countdown');
  if (countdown) {
    countdown.textContent = next == null ? event : `Próximo evento en ${Math.ceil((next - minutes) * 60)} s`;
    document.querySelector('.timer .doses').replaceChildren(...SBO_TIMES.map((time, i) =>
      h('li', { class: i === current ? 'now' : i < current ? 'done' : 'next' },
        i < 3 ? `Aviso · min ${time}` : 'Fin · min 60')));
  }
  if (current > sboMilestone) {
    sboMilestone = current;
    navigator.vibrate?.(300);
  }
  if (next == null) clearInterval(sboInterval);
}

// ---------- pages ----------
function algorithmNav(route) {
  return h('nav', { class: 'algorithm-nav', 'aria-label': 'Algoritmos' },
    h('ul', {}, PAGES.map((page) => h('li', {},
      h('a', { class: 'algorithm-tab', href: `#/${page.route}`, dataset: { route: page.route },
        'aria-current': page.route === route ? 'page' : null, title: page.mobileLabel ? page.short : null },
      page.mobileLabel ? [
        h('span', { class: 'tab-label' }, page.short),
        h('span', { class: 'tab-label-mobile' }, page.mobileLabel)
      ] : page.short,
      h('span', { class: 'tab-status', hidden: true, 'aria-hidden': 'true' }, '✓'))))));
}

function header(title, back = true, algorithmRoute = null) {
  return h('header', { class: algorithmRoute === null ? 'top' : 'top has-algorithm-nav' },
    h('div', { class: 'top-bar' },
      back ? h('a', { href: '#/', class: 'back', 'aria-label': 'Volver al inicio' }, '←') : h('span', { class: 'logo', 'aria-hidden': 'true' }, '✚'),
      h('h1', { tabindex: '-1' }, title),
      h('span', { class: `net ${navigator.onLine ? 'on' : 'off'}`, title: navigator.onLine ? 'En línea' : 'Sin conexión (modo offline)' }, navigator.onLine ? '●' : '○')),
    algorithmRoute === null ? null : algorithmNav(algorithmRoute),
    h('div', { class: 'sbo-timer-notice', role: 'status' }));
}

function disclaimer() {
  return h('p', { class: 'disclaimer' }, service.disclaimer);
}

function home() {
  return [header('Kine Urgencia Lactantes', false, ''),
    h('main', {}, disclaimer(),
      h('nav', { class: 'grid small-grid', 'aria-label': 'Recursos' },
        h('a', { class: 'tile alt', href: '#/cuidadores' }, h('span', { class: 'ico' }, '👪'), h('span', { class: 'name' }, 'Hoja cuidadores')),
        h('a', { class: 'tile alt', href: '#/resumen' }, h('span', { class: 'ico' }, '📝'), h('span', { class: 'name' }, 'Resumen encuentro')),
        h('a', { class: 'tile alt', href: '#/informe' }, h('span', { class: 'ico' }, '🧾'), h('span', { class: 'name' }, 'Informe de atención')),
        h('a', { class: 'tile alt', href: '#/guia-signos' }, h('span', { class: 'ico' }, '🔎'), h('span', { class: 'name' }, 'Guía de signos')),
        h('a', { class: 'tile alt', href: '#/bibliografia' }, h('span', { class: 'ico' }, '📚'), h('span', { class: 'name' }, 'Bibliografía')),
        h('a', { class: 'tile alt', href: '#/acerca' }, h('span', { class: 'ico' }, 'ℹ️'), h('span', { class: 'name' }, 'Acerca / ajustes'))),
      h('p', { class: 'small muted' }, 'Un proyecto de ', h('a', { href: 'https://nlarchive.cl/' }, 'NLarchive SpA')))];
}

function algorithmPage(p) {
  const extra = [];
  if (p.table === 'vitals') extra.push(vitalsTable());
  if (p.timer) extra.push(sboTimer());
  return [header(p.title, true, p.route), h('main', {},
    h('p', { class: 'intro' }, p.intro),
    p.sections.map((s, i) => sectionEl(p, s, i)),
    signsBlock(p),
    h('p', { class: 'small' }, h('a', { href: '#/guia-signos' }, 'Ver la guía completa de signos')),
    extra,
    (p.links || []).map(([href, label]) => h('p', {}, h('a', { href, class: 'button-link' }, label))),
    disclaimer())];
}

function caregivers() {
  return [header('Hoja para cuidadores'), h('main', { class: 'handout' },
    h('div', { class: 'card printable' },
      h('h2', {}, 'Cuidados en casa de su bebé con infección respiratoria'),
      h('h3', {}, 'Vuelva a consultar de inmediato si:'),
      h('ul', { class: 'alarm' }, catalog.caregiverRedFlags.map((f) => h('li', {}, f))),
      h('h3', {}, 'Cuidados'),
      h('ul', {},
        h('li', {}, 'Si los mocos le dificultan respirar o alimentarse, limpie la nariz con suero fisiológico y aspire suavemente solo la entrada de la nariz.'),
        h('li', {}, 'Ofrezca alimentación más seguida y en menor cantidad.'),
        h('li', {}, 'Mantenga a su bebé en un ambiente sin humo de tabaco.'),
        h('li', {}, 'Asista al control acordado con el equipo de salud.'),
        h('li', {}, 'Use solo los medicamentos indicados por el equipo de salud.')),
      h('p', { class: 'small muted' }, 'Basado en: NICE NG9 (signos de alarma) y guía australasiana PREDICT 2025. Material de apoyo; siga las indicaciones de su equipo de salud.')),
    h('div', { class: 'row no-print' }, h('button', { type: 'button', onclick: () => window.print() }, 'Imprimir / guardar PDF')))];
}

function bibliographyPage() {
  const refs = service.bibliography();
  const groups = [...new Set(refs.flatMap((r) => r.usedBy))];
  const listEl = h('ol', { class: 'biblio' });
  const draw = (filter) => listEl.replaceChildren(...refs.filter((r) => !filter || r.usedBy.includes(filter)).map((r) => h('li', { value: r.n },
    h('span', { class: 'etype' }, r.typeLabel), ' ', r.citation, ' ',
    r.link ? h('a', { href: r.link, target: '_blank', rel: 'noopener' }, 'Abrir') : null,
    r.note ? h('div', { class: 'small muted' }, r.note) : null,
    r.usedBy.length ? h('div', { class: 'small' }, `Usado en: ${r.usedBy.join(', ')}`) : null)));
  const chips = h('div', { class: 'chips' }, h('button', { type: 'button', class: 'chip-btn', onclick: () => draw(null) }, 'Todas'),
    groups.map((g) => h('button', { type: 'button', class: 'chip-btn', onclick: () => draw(g) }, g)));
  draw(null);
  return [header('Bibliografía (Vancouver)'), h('main', {}, h('p', { class: 'intro' }, `${refs.length} fuentes: guías nacionales e internacionales, revisiones Cochrane, ensayos aleatorizados y estudios de validación.`), chips, listEl)];
}

function summaryPage() {
  const r = service.summary(lastViews);
  const text = r.ok ? r.view : 'Sin datos';
  const pre = h('pre', { class: 'card summary' }, Object.keys(lastViews).length ? text : 'Aún no hay evaluaciones en esta sesión. Use los algoritmos y vuelva aquí.');
  const btn = h('button', { type: 'button' }, 'Copiar');
  btn.addEventListener('click', () => copy(pre.textContent, btn));
  const clear = h('button', { type: 'button', class: 'ghost', onclick: () => {
    assessmentDrafts.clear();
    for (const k of Object.keys(lastViews)) delete lastViews[k];
    for (const k of Object.keys(reportValues)) delete reportValues[k];
    sboStartedAt = null;
    clearInterval(sboInterval);
    render();
  } }, 'Borrar sesión');
  return [header('Resumen del encuentro'), h('main', {}, h('p', { class: 'intro' }, 'Resumen para registro clínico. No se guarda en el dispositivo: se borra al cerrar la aplicación.'), pre, h('div', { class: 'row' }, btn, clear))];
}

function aboutPage() {
  const theme = document.documentElement.dataset.theme;
  const toggle = h('button', { type: 'button', onclick: () => { const t = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'; applyTheme(t); service.setPreference('theme', t); render(); } }, theme === 'dark' ? 'Usar tema claro' : 'Usar tema oscuro');
  return [header('Acerca y ajustes'), h('main', {},
    h('div', { class: 'card' }, h('h2', {}, 'Ajustes'), h('div', { class: 'row' }, toggle)),
    h('div', { class: 'card' }, h('h2', {}, 'Propósito y límites'),
      h('ul', {},
        h('li', {}, service.disclaimer),
        h('li', {}, 'Reglas basadas en guías internacionales (NICE, PREDICT 2025, AAP, GINA 2026, Cochrane); MINSAL/GES se muestran solo como comparador local.'),
        h('li', {}, 'Cada afirmación clínica está registrada en claims.json con sus fuentes y fecha de próxima revisión.'),
        h('li', {}, 'La escala de Tal modificada tiene baja confiabilidad interobservador en población chilena: reevaluar con el mismo evaluador.'),
        h('li', {}, 'Privacidad: no se almacenan datos de pacientes; solo la preferencia de tema.'),
        h('li', {}, 'Funciona sin conexión una vez instalada (agregar a pantalla de inicio).'))),
    h('section', { class: 'card' }, h('h2', {}, 'Autoría y licencia'),
      h('p', {}, 'Autor: Nicolás Iván Larenas Bustamante.'),
      h('p', {}, 'Copyright 2026 ', h('a', { href: 'https://nlarchive.cl/' }, 'NLarchive SpA'), '.'),
      h('p', {}, h('a', { href: 'https://github.com/NLarchive/kinesiologist-algo/blob/main/LICENSE' }, 'Apache License 2.0'),
        ' · ', h('a', { href: 'https://github.com/NLarchive/kinesiologist-algo' }, 'Código en GitHub'))),
    h('p', { class: 'small muted' }, `Versión ${APP_VERSION}`))];
}

function signsGuidePage() {
  const groups = [...new Set(SIGNS.map((x) => x.groupLabel))];
  const pending = (IMAGES.images || []).filter((i) => i.status !== 'ready').length;
  return [header('Guía de signos y pruebas'), h('main', {},
    h('p', { class: 'intro' }, 'Cómo evaluar cada signo que usan los algoritmos para establecer el estado del lactante: técnica, hallazgo normal y alterado, con ilustraciones.'),
    pending ? h('p', { class: 'small muted' }, `${pending} ilustraciones pendientes de generación y revisión clínica: se muestra su descripción.`) : null,
    groups.map((g) => h('section', { class: 'card' }, h('h2', {}, g), SIGNS.filter((x) => x.groupLabel === g).map((sg) => signCard(sg)))),
    disclaimer())];
}

// ---------- encounter report (official variables; memory only) ----------
function nowLocal() {
  const d = new Date();
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
}

function reportField(f, value, onChange) {
  const id = `r-${f.id}`;
  const label = h('label', { for: id }, f.label, f.unit ? h('span', { class: 'unit' }, ` (${f.unit})`) : null, f.required ? h('span', { class: 'req', title: 'obligatorio' }, ' *') : null);
  if (f.type === 'multi') {
    const cur = Array.isArray(value) ? value : [];
    return h('fieldset', { class: 'multi' }, h('legend', {}, f.label, f.required ? ' *' : ''),
      Object.entries(f.choices).map(([val, l]) => h('label', { class: 'chip' }, h('input', { type: 'checkbox', name: f.id, value: val, checked: cur.includes(val), onchange: onChange }), h('span', {}, l))));
  }
  let input;
  if (f.type === 'select') {
    input = h('select', { id, name: f.id, onchange: onChange }, h('option', { value: '' }, '— seleccionar —'),
      Object.entries(f.choices).map(([val, l]) => h('option', { value: val, selected: value === val }, f.id === 'diagnostico' && val !== 'otro' ? `${val} · ${l}` : l)));
  } else if (f.type === 'textarea') {
    input = h('textarea', { id, name: f.id, rows: 2, oninput: onChange }, value ?? '');
  } else {
    const type = { number: 'number', date: 'date', datetime: 'datetime-local' }[f.type] || 'text';
    input = h('input', { id, name: f.id, type, value: value ?? '', min: f.min, max: f.max, step: f.type === 'number' ? 'any' : null, inputmode: f.type === 'number' ? 'decimal' : null, autocomplete: 'off', oninput: onChange, onchange: onChange });
  }
  return h('div', { class: 'field' }, label, input);
}

function reportPreview(r) {
  return h('article', { class: 'card report printable' },
    h('h2', {}, r.title),
    h('p', { class: 'small muted' }, `Generado: ${r.generatedAt ? r.generatedAt.replace('T', ' ') : '—'} · completitud de variables obligatorias ${r.completeness.filled}/${r.completeness.required} (${r.completeness.percent}%)`),
    r.missing.length ? list(`Datos obligatorios faltantes (${r.missing.length})`, r.missing.map((m) => `${m.section}: ${m.label}`), 'cautions no-print', 'h3') : h('p', { class: 'ok no-print' }, '✓ Todas las variables obligatorias completas'),
    list('Advertencias', r.warnings, 'cautions', 'h3'),
    r.sections.map((s) => h('section', {}, h('h3', {}, s.title, h('span', { class: 'small muted' }, ` · ${s.basis}`)),
      h('table', { class: 'kv' }, h('tbody', {}, s.rows.filter((x) => x.required || x.value != null).map((x) => h('tr', { class: x.missing ? 'missing' : '' }, h('th', {}, x.label), h('td', {}, x.missing ? 'FALTA' : x.display))))))),
    r.findings.length ? h('section', {}, h('h3', {}, 'Evaluaciones de la sesión'), h('ul', {}, r.findings.map((x) => h('li', {}, h('span', { class: `badge ${x.level}` }, x.badge), ` ${x.title}: ${x.headline}`, x.details.length ? h('div', { class: 'small muted' }, x.details.join(' · ')) : null)))) : null,
    r.guidance.length ? h('section', {}, h('h3', {}, 'Próximos pasos por estado'), r.guidance.map((g) => h('div', { class: 'small' }, h('strong', {}, g.title),
      h('div', {}, `Diferenciales: ${g.differentials.map((d) => d.name).join('; ')}`),
      h('div', {}, `Exámenes/mediciones: ${g.exams.map((e) => `${e.name}${e.routine ? '' : ' (no de rutina)'}`).join('; ')}`),
      h('div', {}, `Tratamiento/soporte: ${g.treatment.map((t) => t.text).join('; ')}`)))) : null,
    h('section', { class: 'small muted' }, r.legal.map((l) => h('p', {}, l)), h('p', {}, r.disclaimer)),
    h('p', { class: 'signature' }, 'Firma y timbre del profesional: ______________________________'));
}

function reportPage() {
  const template = service.reportTemplate();
  if (!reportValues.fechaHora) reportValues.fechaHora = nowLocal();
  const initial = service.report({ values: reportValues, views: lastViews, generatedAt: nowLocal() });
  const current = initial.ok ? Object.fromEntries(initial.view.sections.flatMap((s) => s.rows).map((x) => [x.id, x.value])) : {};
  const out = h('div', { class: 'out' });
  const form = h('form', { class: 'card form no-print', onsubmit: (e) => e.preventDefault(), novalidate: true });
  const showPreview = (r) => {
    out.replaceChildren(r.ok ? reportPreview(r.view) : h('p', { class: 'error', role: 'alert' }, `Revise los datos: ${r.error.message}`));
    out.dataset.text = r.ok ? r.view.text : '';
  };
  const editField = (f, input) => {
    if (f.type === 'multi') {
      reportValues[f.id] = [...form.querySelectorAll(`input[name="${f.id}"]:checked`)].map((i) => i.value);
    } else {
      const raw = input.value.trim();
      reportValues[f.id] = raw !== '' && f.type === 'number' ? Number(raw.replace(',', '.')) : raw;
    }
    showPreview(service.report({ values: reportValues, views: lastViews, generatedAt: nowLocal() }));
  };
  form.append(h('p', { class: 'small muted' }, 'Los datos del paciente quedan solo en la memoria de esta pestaña: no se guardan en el dispositivo y se borran al cerrar la aplicación o con «Borrar datos».'),
    ...template.map((sec) => h('fieldset', { class: 'report-sec' }, h('legend', {}, `${sec.title} · ${sec.basis}`), sec.fields.map((f) =>
      reportField(f, current[f.id] ?? reportValues[f.id], (event) => editField(f, event.target))))));
  const copyBtn = h('button', { type: 'button' }, 'Copiar');
  copyBtn.addEventListener('click', () => copy(out.dataset.text || '', copyBtn));
  const clear = h('button', { type: 'button', class: 'ghost', onclick: () => { for (const k of Object.keys(reportValues)) delete reportValues[k]; render(); } }, 'Borrar datos');
  showPreview(initial);
  return [header('Informe de atención'), h('main', {},
    h('p', { class: 'intro no-print' }, 'Las mediciones de la sesión se prellenan. Registre el diagnóstico, los procedimientos realizados y el destino efectivo. Las evaluaciones y recomendaciones aparecen en el resumen del informe.'),
    form, out,
    h('div', { class: 'row no-print' }, h('button', { type: 'button', onclick: () => window.print() }, 'Imprimir / guardar PDF'), copyBtn, clear))];
}

// ---------- router ----------
export function render() {
  const route = (location.hash.replace(/^#\/?/, '') || '').split('?')[0];
  const root = document.getElementById('app');
  let content;
  if (!route) content = home();
  else if (BY_ROUTE[route]) content = algorithmPage(BY_ROUTE[route]);
  else if (route === 'cuidadores') content = caregivers();
  else if (route === 'bibliografia') content = bibliographyPage();
  else if (route === 'resumen') content = summaryPage();
  else if (route === 'acerca') content = aboutPage();
  else if (route === 'informe') content = reportPage();
  else if (route === 'guia-signos') content = signsGuidePage();
  else content = [header('No encontrado'), h('main', {}, h('p', {}, 'Página no encontrada. '), h('a', { href: '#/' }, 'Ir al inicio'))];
  root.replaceChildren(...content.flat());
  updateSboTimer();
  refreshTabStates();
  window.scrollTo(0, 0);
  const heading = root.querySelector('h1');
  document.title = `${heading?.textContent || 'Kine'} · Kine Urgencia`;
  const currentTab = root.querySelector('.algorithm-tab[aria-current="page"]');
  if (currentTab) currentTab.scrollIntoView({ block: 'nearest', inline: 'nearest' });
}

window.addEventListener('hashchange', () => {
  render();
  document.querySelector('.top h1')?.focus({ preventScroll: true });
});
function updateConnection() {
  const indicator = document.querySelector('.net');
  indicator.classList.toggle('on', navigator.onLine);
  indicator.classList.toggle('off', !navigator.onLine);
  indicator.title = navigator.onLine ? 'En línea' : 'Sin conexión (modo offline)';
  indicator.textContent = navigator.onLine ? '●' : '○';
}
window.addEventListener('online', updateConnection);
window.addEventListener('offline', updateConnection);
render();

if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  navigator.serviceWorker.register('./sw.js').catch(() => { /* offline cache unavailable: app still works online */ });
}
