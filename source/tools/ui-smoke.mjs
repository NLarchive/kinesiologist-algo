#!/usr/bin/env node
// UI smoke test for ui.pwa (no browser needed for the core checks).
// Optional: if `playwright` + chromium are installed, also renders every route headless and
// fails on console errors (set UI_SMOKE_BROWSER=1 to require it).
import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { join, resolve, dirname, normalize } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';
import vm from 'node:vm';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const PWA = join(ROOT, 'src/ui/pwa');
const results = [];
const check = (name, fn) => { try { const extra = fn(); results.push({ name, ok: true, extra }); } catch (e) { results.push({ name, ok: false, error: e.message }); } };
const assert = (c, m) => { if (!c) throw new Error(m); };

const html = readFileSync(join(PWA, 'index.html'), 'utf8');
check('index.html: referencias existen', () => {
  const refs = [...html.matchAll(/(?:href|src)="\.\/([^"]+)"/g)].map((m) => m[1]);
  for (const r of refs) assert(existsSync(join(PWA, r)), `falta ${r}`);
  assert(html.includes('lang="es-CL"') && html.includes('name="viewport"'), 'falta lang/viewport');
  return `${refs.length} refs`;
});

const schema = JSON.parse(readFileSync(join(PWA, 'schema.json'), 'utf8'));
const { buildPages } = await import(pathToFileURL(join(PWA, 'pages.js')).href);
const { createAssessmentService } = await import(pathToFileURL(join(ROOT, 'src/application/services/assessment-service/main.js')).href);
const svc = createAssessmentService();
const pages = buildPages(svc.catalog());

check('rutas de algoritmos tienen página', () => {
  const routes = pages.map((p) => p.route);
  for (const r of schema.routes.algorithms) assert(routes.includes(r), `sin página para ${r}`);
  assert(new Set(routes).size === routes.length, 'rutas duplicadas');
  return routes.join(', ');
});

for (const p of pages) {
  p.sections.forEach((s, i) => check(`muestra ${p.route}#${i} (${s.title}) calcula vía servicio`, () => {
    for (const f of s.fields) assert(f.id && f.label && ['number', 'select', 'toggle', 'multi'].includes(f.type), `campo inválido en ${p.route}`);
    const r = s.compute(s.sample, svc);
    assert(r.ok, `error: ${r.error && r.error.message}`);
    assert(r.view.citations.length > 0, 'sin citas');
    return `${r.view.badge.level}: ${r.view.headline}`;
  }));
}

const swCode = readFileSync(join(PWA, 'sw.js'), 'utf8');
check('service worker precachea todos los módulos del navegador', () => {
  const precache = vm.runInNewContext(`${swCode};PRECACHE`, {});
  const abs = precache.map((p) => normalize(join(PWA, p)));
  for (const a of abs) assert(existsSync(a), `precache apunta a archivo inexistente: ${a}`);
  const walk = (d) => readdirSync(d).flatMap((n) => { const x = join(d, n); return statSync(x).isDirectory() ? (n === 'tests' ? [] : walk(x)) : [x]; });
  const modules = [
    ...walk(join(ROOT, 'src/core/domain')), ...walk(join(ROOT, 'src/application/services')),
    ...walk(join(ROOT, 'src/infrastructure/adapters'))
  ].filter((f) => f.endsWith('.js'));
  for (const m of modules) assert(abs.includes(normalize(m)), `módulo no precacheado (offline roto): ${m}`);
  // Illustrations (images/<group>/*.webp) are cached by the SW from images/images.json (checked below).
  const imgDir = normalize(join(PWA, 'images'));
  const pwaFiles = walk(PWA).filter((f) => !/(manifest|schema)\.json$/.test(f) && !f.endsWith('sw.js') && !f.endsWith('node.tasks.json'))
    .filter((f) => !normalize(f).startsWith(imgDir) || f.endsWith('images.json'));
  for (const f of pwaFiles) assert(abs.includes(normalize(f)), `archivo de la PWA no precacheado: ${f}`);
  return `${precache.length} entradas`;
});

// ---- v2.1: per-state guidance, sign catalog with illustrations, encounter report ----
const IMAGES = JSON.parse(readFileSync(join(PWA, 'images/images.json'), 'utf8'));
check('registro de imágenes: todo signo tiene imagen de prueba y de resultado con título, alt y prompt', () => {
  const byId = new Map(IMAGES.images.map((i) => [i.id, i]));
  assert(byId.size === IMAGES.images.length, 'ids de imagen duplicados');
  const wanted = svc.signs().flatMap((x) => x.images);
  for (const id of wanted) assert(byId.has(id), `falta imagen ${id} en images.json`);
  for (const i of IMAGES.images) {
    assert(wanted.includes(i.id), `imagen huérfana (sin signo): ${i.id}`);
    for (const k of ['title', 'alt', 'prompt', 'path']) assert(typeof i[k] === 'string' && i[k].trim().length > 5, `${i.id}: falta ${k}`);
    assert(i.prompt.length >= 200, `${i.id}: prompt demasiado corto`);
    assert(['pending', 'ready'].includes(i.status), `${i.id}: status inválido`);
    assert(/^images\/[a-z]+\/[a-z_]+-(test|result)\.(webp|png|jpg)$/.test(i.path), `${i.id}: ruta inválida ${i.path}`);
    if (i.status === 'ready') {
      const asset = join(PWA, i.path);
      assert(existsSync(asset), `${i.id}: marcada ready pero no existe ${i.path}`);
      assert(statSync(asset).size <= 200_000, `${i.id}: supera 200 KB`);
    }
  }
  const files = existsSync(join(PWA, 'images')) ? readdirSync(join(PWA, 'images'), { recursive: true }).filter((f) => /\.(webp|png|jpg)$/.test(f)) : [];
  for (const f of files) assert(IMAGES.images.some((i) => normalize(join(PWA, i.path)) === normalize(join(PWA, 'images', f))), `archivo de imagen no registrado: images/${f}`);
  const ready = IMAGES.images.filter((i) => i.status === 'ready').length;
  return `${IMAGES.images.length} imágenes (${ready} listas, ${IMAGES.images.length - ready} pendientes)`;
});

check('cada página de algoritmo enlaza los signos que identifican su estado', () => {
  for (const p of pages) assert(svc.signsForRoute(p.route).length > 0, `${p.route} sin signos`);
  return pages.map((p) => `${p.route}:${svc.signsForRoute(p.route).length}`).join(' ');
});

check('guías en campos: referencias válidas y cuatro paneles para retracciones del Tal', () => {
  for (const page of pages) for (const section of page.sections) for (const field of section.fields) {
    for (const id of field.signs) assert(svc.signsForRoute(page.route).includes(id), `${page.route}:${field.id} no usa ${id}`);
  }
  const tal = pages.find((p) => p.route === 'tal').sections[0].fields.find((f) => f.id === 'retractions');
  const visual = IMAGES.images.find((i) => i.id === 'retraccion-result');
  assert(tal.signs.includes('retraccion') && visual.status === 'ready', 'falta la guía en el campo Tal');
  assert(visual.panelLabels.length === tal.choices.length, 'el número de paneles no coincide con las opciones de Tal');
});

check('guía por estado: los 6 estados calculan vía servicio con fuentes', () => {
  const states = svc.guidanceStates();
  for (const st of states) {
    const r = svc.guidance(st.id);
    assert(r.ok, `${st.id}: ${r.error && r.error.message}`);
    assert(r.view.citations.length && r.view.differentials.length && r.view.exams.length && r.view.treatment.length, `${st.id} incompleto`);
  }
  return states.map((x) => x.id).join(', ');
});

check('informe: muestra con datos de sesión calcula, prellena y lista faltantes', () => {
  const views = {};
  for (const p of pages) for (const sec of p.sections) { const r = sec.compute(sec.sample, svc); if (r.ok) views[r.view.kind] = r.view; }
  const empty = svc.report({ views });
  assert(empty.ok, empty.error && empty.error.message);
  assert(!empty.view.complete && empty.view.missing.length > 0, 'debería listar faltantes');
  assert(empty.view.findings.length === Object.keys(views).length, 'faltan hallazgos de la sesión');
  assert(empty.view.guidance.length > 0, 'sin guía por estado');
  return `${empty.view.findings.length} hallazgos, ${empty.view.guidance.length} estados, ${empty.view.missing.length} faltantes`;
});

check('privacidad: la UI solo persiste la preferencia de tema', () => {
  const code = readFileSync(join(PWA, 'app.js'), 'utf8');
  const calls = [...code.matchAll(/setPreference\(\s*([^,)]+)/g)].map((m) => m[1].trim());
  assert(calls.length > 0 && calls.every((c) => c === "'theme'"), `setPreference con: ${calls.join(', ')}`);
  assert(!/localStorage|sessionStorage|indexedDB/.test(code), 'app.js accede directamente al almacenamiento');
});

check('manifest web válido', () => {
  const m = JSON.parse(readFileSync(join(PWA, 'manifest.webmanifest'), 'utf8'));
  assert(m.name && m.short_name && m.start_url && m.display === 'standalone', 'campos obligatorios');
  const sizes = m.icons.map((i) => `${i.sizes}${i.purpose ? ':' + i.purpose : ''}`);
  for (const s of ['192x192', '512x512', '512x512:maskable']) assert(sizes.includes(s), `falta icono ${s}`);
  for (const i of m.icons) assert(existsSync(join(PWA, i.src)), `icono inexistente ${i.src}`);
  return sizes.join(', ');
});

check('sin innerHTML/eval en código UI', () => {
  for (const f of ['app.js', 'pages.js', 'composition-root.js']) {
    const c = readFileSync(join(PWA, f), 'utf8');
    assert(!/\.innerHTML\s*=|\beval\(|new Function\(/.test(c), `${f} usa innerHTML/eval`);
  }
});

check('solo composition-root importa adaptadores', () => {
  for (const f of ['app.js', 'pages.js']) assert(!readFileSync(join(PWA, f), 'utf8').includes('infrastructure/'), `${f} importa infraestructura`);
});

// Optional headless browser pass
let browserNote = 'omitido (playwright no disponible)';
let browser;
let server;
try {
  const { chromium } = createRequire(import.meta.url)('playwright');
  const { startServer } = await import(pathToFileURL(join(ROOT, 'tools/serve.mjs')).href);
  const testDist = process.env.UI_SMOKE_DIST === '1';
  server = await startServer({ port: 0, quiet: true, ...(testDist ? { dir: join(ROOT, 'dist') } : {}) });
  browser = await chromium.launch({ executablePath: process.env.UI_SMOKE_CHROMIUM_PATH });
  const page = await browser.newPage({ viewport: { width: 320, height: 844 } });
  const errors = [];
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', (e) => errors.push(e.message));
  const base = `http://127.0.0.1:${server.port}/src/ui/pwa/`;
  await page.goto(new URL('./manifest.webmanifest', base).href);
  const fixtures = await page.evaluate(async (scope) => {
    const outdated = `kine-urgencia|${scope}|old`;
    const staging = `kine-urgencia|${new URL('/staging/', scope)}|keep`;
    const other = 'unrelated-app-v1';
    const missing = new URL('missing-offline.txt', scope).href;
    await caches.open(outdated);
    await caches.open(staging);
    await (await caches.open(other)).put(missing, new Response('other app'));
    return { outdated, staging, other, missing };
  }, base);
  for (const r of [...schema.routes.static, ...schema.routes.algorithms]) {
    await page.goto(`${base}#/${r}`);
    await page.waitForSelector('h1');
  }
  // fill the Tal form and expect a result card
  await page.goto(`${base}#/tal`);
  await page.fill('input[name=ageMonths]', '4');
  await page.fill('input[name=rr]', '58');
  await page.selectOption('select[name=wheeze]', '2');
  await page.fill('input[name=spo2]', '93');
  await page.selectOption('select[name=retractions]', '1');
  const headline = await page.textContent('.result h3');
  const tab = (route) => page.locator(`.algorithm-tab[href="#/${route}"]`);
  const switchTo = async (route) => {
    await tab(route).click();
    await page.locator(`.algorithm-tab[href="#/${route}"][aria-current="page"]`).waitFor();
  };
  const age = page.locator('input[name=ageMonths]');
  const rr = page.locator('input[name=rr]');
  const narrow = await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth);
  for (const width of [320, 390, 600, 601, 760, 1024, 1440]) {
    await page.setViewportSize({ width, height: 844 });
    const layout = await page.evaluate(() => {
      const nav = document.querySelector('.algorithm-nav');
      const back = document.querySelector('.top-bar .back').getBoundingClientRect();
      const tabs = [...nav.querySelectorAll('a')].map((link) => link.getBoundingClientRect());
      return {
        rows: new Set(tabs.map((tab) => tab.top)).size,
        alongside: nav.getBoundingClientRect().left >= back.right,
        fits: nav.scrollWidth <= nav.clientWidth,
        tapTargets: [back, ...tabs].every((control) => control.width >= 48 && control.height >= 48)
      };
    });
    check(`navegador: navegación en dos filas con acceso de inicio a ${width} px`, () => {
      assert(layout.rows === 2 && layout.alongside && layout.fits && layout.tapTargets, JSON.stringify({ width, ...layout }));
    });
  }
  await page.setViewportSize({ width: 320, height: 844 });
  await switchTo('oxigeno');
  await age.fill('7');
  await switchTo('tal');
  const restored = await rr.inputValue();
  const restoredResult = await page.textContent('.result h3');
  const current = await tab('tal').getAttribute('aria-current');
  const status = await tab('tal').locator('.tab-status').isVisible();
  await rr.fill('');
  const clearedStatus = !(await tab('tal').locator('.tab-status').isVisible());
  await switchTo('oxigeno');
  const restoredDraft = await age.inputValue();
  await page.getByRole('button', { name: 'Limpiar', exact: true }).first().click();
  await switchTo('tal');
  await switchTo('oxigeno');
  const reset = await age.inputValue();

  await switchTo('triage');
  await page.getByRole('button', { name: 'Registrar evaluación' }).click();
  const normalRecorded = await tab('triage').locator('.tab-status').isVisible();
  await page.goto(`${base}#/resumen`);
  const summary = await page.textContent('pre.summary');
  await page.getByRole('button', { name: 'Borrar sesión' }).click();
  const clearedSummary = await page.textContent('pre.summary');

  await page.goto(`${base}#/signos`);
  await age.fill('4');
  await rr.fill('58');
  await page.goto(`${base}#/informe`);
  const reportRr = page.locator('input[name=fr]');
  const initialRr = await reportRr.inputValue();
  await page.locator('input[name=fc]').fill('150');
  await page.goto(`${base}#/signos`);
  await rr.fill('64');
  await page.goto(`${base}#/informe`);
  const latestRr = await reportRr.inputValue();
  const manualFc = await page.locator('input[name=fc]').inputValue();
  await page.goto(`${base}#/signos`);
  await rr.fill('');
  await page.goto(`${base}#/informe`);
  const removedRr = await reportRr.inputValue();
  const reportHeading = await page.locator('.report .cautions').first().locator('h3').textContent();
  const fictionalName = 'Paciente ficticio de prueba de almacenamiento';
  const patientName = page.locator('input[name=nombre]');
  await patientName.fill(fictionalName);
  await page.goto(`${base}#/resumen`);
  await page.goto(`${base}#/informe`);
  const patientRetainedInSession = (await patientName.inputValue()) === fictionalName;
  const patientDataPersisted = await page.evaluate(async (sample) => {
    const stored = [JSON.stringify(localStorage), JSON.stringify(sessionStorage), document.cookie];
    const cacheNames = await caches.keys();
    const cachedUrls = await Promise.all(cacheNames.map(async (name) => {
      const cache = await caches.open(name);
      return (await cache.keys()).map((request) => decodeURIComponent(request.url));
    }));
    const databases = await indexedDB.databases();
    return [...stored, ...cachedUrls.flat()].some((entry) => entry.includes(sample)) || databases.length !== 0;
  }, fictionalName);
  await page.goto(`${base}#/resumen`);
  await page.getByRole('button', { name: 'Borrar sesión' }).click();
  await page.goto(`${base}#/informe`);
  const patientCleared = (await patientName.inputValue()) === '';
  await patientName.fill(fictionalName);
  await page.reload();
  const patientClearedByReload = (await patientName.inputValue()) === '';
  await page.goto(`${base}#/bibliografia`);
  await page.locator('.biblio').waitFor();
  const bibliographyFits = await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth);
  await page.goto(`${base}#/triage`);
  const triage = page.locator('#triage-0');
  await triage.locator('[name=conditionContext]').selectOption('bronchiolitis_ng9_primary');
  await triage.locator('[name=roomAirSpo2]').fill('91');
  const referralBronchiolitis = await triage.locator('.result').textContent();
  await triage.locator('[name=conditionContext]').selectOption('wheeze_gina_2026');
  const referralWheeze = await triage.locator('.result').textContent();

  await page.goto(`${base}#/oxigeno`);
  const oxygen = page.locator('#oxigeno-0');
  await oxygen.locator('[name=ageMonths]').fill('4');
  await oxygen.locator('[name=spo2]').fill('96');
  const suspected = oxygen.locator('[name=suspectedRespiratoryFailure]');
  await suspected.press('Space');
  const gasInBronchiolitis = await oxygen.getByText('Considerar gas capilar (NICE NG9 1.4.10)').isVisible();
  await oxygen.locator('[name=condition]').selectOption('sibilancias');
  const hiddenGasInput = !(await suspected.isVisible());
  const gasInWheeze = await oxygen.getByText('Considerar gas capilar (NICE NG9 1.4.10)').count();
  await oxygen.locator('[name=spo2]').fill('91');
  await oxygen.locator('[name=sleeping]').press('Space');
  const awakeHeadline = await oxygen.locator('.result h3').textContent();

  await page.goto(`${base}#/sbo`);
  await page.clock.install();
  await page.getByRole('button', { name: 'Iniciar hora' }).click();
  await switchTo('triage');
  await page.clock.fastForward(20 * 60000);
  const sboNotice = await page.locator('.sbo-timer-notice').textContent();
  await page.clock.fastForward(40 * 60000);
  const sboCompleted = await page.locator('.sbo-timer-notice').textContent();
  await page.goto(`${base}#/resumen`);
  await page.getByRole('button', { name: 'Borrar sesión' }).click();
  const sboCleared = await page.locator('.sbo-timer-notice').textContent();
  await page.goto(`${base}#/tal`);
  await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller));
  await page.context().setOffline(true);
  await page.reload();
  const guide = page.locator('[data-field="retractions"] .field-guide');
  await guide.locator('summary').click();
  const visuals = guide.locator('img');
  for (const visual of await visuals.all()) {
    await visual.scrollIntoViewIfNeeded();
    await visual.evaluate((img) => img.decode());
  }
  const artCount = await visuals.count();
  const panelCount = await guide.locator('.art-legend li').count();
  const erased = await age.inputValue();
  const artwork = IMAGES.images.filter((image) => image.status === 'ready').map((image) => image.path);
  const invalidArt = await page.evaluate(async (paths) => {
    const invalid = [];
    for (const path of paths) {
      try {
        const res = await fetch(`./${path}`);
        const image = await createImageBitmap(await res.blob());
        if (!res.ok || image.width !== 1536 || image.height !== 1024) invalid.push(path);
        image.close();
      } catch {
        invalid.push(path);
      }
    }
    return invalid;
  }, artwork);
  const browserErrors = errors.slice();
  const isolated = await page.evaluate(async ({ outdated, staging, other, missing }) => {
    const keys = await caches.keys();
    const missingStatus = await fetch(missing).then((response) => response.status, () => 0);
    return { otherKept: keys.includes(other), stagingKept: keys.includes(staging),
      obsoleteRemoved: !keys.includes(outdated), missingStatus };
  }, fixtures);
  check('navegador: todas las rutas renderizan sin errores de consola', () => { assert(browserErrors.length === 0, browserErrors.join(' | ')); });
  check('navegador: la caché PWA conserva cachés ajenas y no usa sus respuestas sin conexión', () => {
    assert(isolated.otherKept && isolated.stagingKept && isolated.obsoleteRemoved &&
      [0, 404].includes(isolated.missingStatus), JSON.stringify(isolated));
  });
  check('navegador: formulario Tal produce resultado', () => { assert(headline && headline.includes('6/12'), `titular: ${headline}`); return headline; });
  check('navegador: pestañas móviles conservan borradores y resultados, y restablecen sus indicadores', () => {
    assert(narrow && current === 'page' && status, 'pestañas fuera del ancho, sin ruta activa o sin indicador');
    assert(restored === '58' && restoredResult === headline && restoredDraft === '7', 'se perdieron datos al cambiar de pestaña');
    assert(clearedStatus, 'el resultado sigue marcado al borrar un dato requerido');
    assert(reset === '', `Limpiar dejó un valor previo en el borrador: ${reset}`);
    assert(normalRecorded && !summary.includes(headline) && clearedSummary.includes('Aún no hay evaluaciones') && erased === '', 'los resultados de la sesión quedaron desactualizados');
  });
  check('navegador: guía de Tal carga las dos imágenes y los cuatro paneles sin conexión', () => {
    assert(artCount === 2 && panelCount === 4, 'faltan las ilustraciones o los paneles');
  });
  check('navegador: ilustraciones publicadas se decodifican sin conexión', () => {
    assert(!invalidArt.length, `archivos ausentes o dimensiones incorrectas: ${invalidArt.join(', ')}`);
    return `${artwork.length} imágenes`;
  });
  check('navegador: datos ficticios del informe permanecen en memoria y se borran con sesión o recarga', () => {
    assert(patientRetainedInSession && !patientDataPersisted && patientCleared && patientClearedByReload, 'persistencia o limpieza de datos del informe incorrecta');
  });
  check('navegador: prellenado del informe sigue las mediciones y conserva ediciones manuales', () => {
    assert(initialRr === '58' && latestRr === '64' && removedRr === '' && manualFc === '150', 'el informe retuvo una medición obsoleta o perdió una edición');
  });
  check('navegador: bibliografía se ajusta al ancho y el informe conserva la jerarquía de encabezados', () => {
    assert(bibliographyFits && reportHeading.startsWith('Datos obligatorios faltantes'), 'desbordamiento de bibliografía o jerarquía incorrecta');
  });
  check('navegador: triage diferencia saturación persistente en bronquiolitis y sibilancias', () => {
    assert(referralBronchiolitis.includes('considerar derivación') && referralWheeze.includes('traslado inmediato desde atención primaria'), 'la saturación tiene la misma salida clínica en dos condiciones distintas');
  });
  check('navegador: oxígeno limita los campos de insuficiencia a bronquiolitis y reconoce medición durante sueño', () => {
    assert(gasInBronchiolitis && hiddenGasInput && gasInWheeze === 0 && awakeHeadline === 'Medir SpO2 despierto', 'campos o resultado fuera de contexto');
  });
  check('navegador: temporizador SBO sigue en otras rutas y se borra al cerrar la sesión', () => {
    assert(sboNotice.includes('minuto 20') && sboCompleted.includes('Hora completada') && sboCleared === '', 'hitos fuera de SBO o limpieza incorrecta');
  });
  browserNote = 'ejecutado';
} catch (e) {
  if (browser || process.env.UI_SMOKE_BROWSER === '1') results.push({ name: 'navegador requerido', ok: false, error: e.message });
  else browserNote = `omitido (${e.code === 'ERR_MODULE_NOT_FOUND' ? 'playwright no instalado' : e.message.split('\n')[0]})`;
} finally {
  await browser?.close();
  server?.close();
}

for (const r of results) console.log(`${r.ok ? '✓' : '✗'} ${r.name}${r.ok && r.extra ? ` — ${r.extra}` : ''}${r.ok ? '' : `\n    ${r.error}`}`);
console.log(`Prueba en navegador: ${browserNote}`);
const failed = results.filter((r) => !r.ok).length;
console.log(`\n${results.length - failed}/${results.length} verificaciones UI OK`);
process.exit(failed ? 1 : 0);
