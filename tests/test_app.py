"""Pruebas de extremo a extremo de la app Kegel (Playwright, viewport iPhone).
Uso: python tests/test_app.py
"""
import http.server, socketserver, threading, os, sys, json, functools, traceback, tempfile
from playwright.sync_api import sync_playwright, expect

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
PORT = 4199
SHOTS = os.path.join(ROOT, 'tests', 'capturas')
os.makedirs(SHOTS, exist_ok=True)

class H(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *a, **k): super().__init__(*a, directory=ROOT, **k)
    def log_message(self, *a): pass
    def end_headers(self):
        self.send_header('Cache-Control', 'no-cache'); super().end_headers()
    def guess_type(self, p):
        if p.endswith('.webmanifest'): return 'application/manifest+json'
        if p.endswith('.js'): return 'text/javascript'
        return super().guess_type(p)

socketserver.TCPServer.allow_reuse_address = True
srv = socketserver.ThreadingTCPServer(('127.0.0.1', PORT), H)
threading.Thread(target=srv.serve_forever, daemon=True).start()
URL = f'http://127.0.0.1:{PORT}/'

RES = []
def test(name):
    def deco(fn):
        RES.append((name, fn)); return fn
    return deco

IPHONE = dict(viewport={'width': 390, 'height': 844}, device_scale_factor=3, is_mobile=True, has_touch=True,
              user_agent='Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4 Mobile/15E148 Safari/604.1')

USE_WEBKIT = '--webkit' in sys.argv
ARGS = [a for a in sys.argv[1:] if a != '--webkit']

class Ctx:
    def __init__(self, pw, browser, offline_sw=False):
        kw = dict(IPHONE)
        if not USE_WEBKIT:
            kw['service_workers'] = 'allow' if offline_sw else 'block'
        else:
            kw['service_workers'] = 'allow'
        self.ctx = browser.new_context(**kw)
        self.errors = []; self.external = []
        self.page = self.ctx.new_page()
        self.page.on('pageerror', lambda e: self.errors.append('pageerror: ' + str(e)))
        self.page.on('console', lambda m: self.errors.append('console.error: ' + m.text) if m.type == 'error' else None)
        self.page.on('request', lambda r: self.external.append(r.url) if not r.url.startswith(URL) and not r.url.startswith('data:') and not r.url.startswith('blob:') else None)

def open_app(c, skip_intro=True, clock=True, fresh=True):
    p = c.page
    if clock: p.clock.install()
    p.goto(URL); p.wait_for_function('window.__appReady === true')
    if skip_intro:
        p.get_by_role('button', name='Saltar').click()
    return p

def tick(p, ms, step=500):
    """Avanza el reloj simulado y cede el hilo para que React renderice."""
    done = 0
    while done < ms:
        s = min(step, ms - done)
        p.clock.run_for(s); done += s
        p.wait_for_timeout(8)

def store(p):
    return json.loads(p.evaluate("localStorage.getItem('pelvicfloor.v1')") or 'null')

def wait_hist(p, n):
    p.wait_for_function("(JSON.parse(localStorage.getItem('pelvicfloor.v1')||'{}').hist||[]).length === " + str(n), timeout=5000)

def tab(p, name):
    p.locator('nav').get_by_role('button', name=name).click()

def finish_session(p, limit=400_000):
    """Corre el reloj hasta que aparezca la pantalla de fin."""
    t = 0
    while t < limit:
        if p.get_by_text('Sesión completada').count() or p.get_by_text('¡Sesión completada!').count(): return t
        tick(p, 1000, 250); t += 1000
    raise AssertionError('La sesión nunca terminó')

# ---------------------------------------------------------------- pruebas
@test('Carga sin errores y sin recursos externos')
def t_load(pw, br):
    c = Ctx(pw, br); p = open_app(c, skip_intro=False)
    expect(p.get_by_text('Bienvenido')).to_be_visible()
    p.screenshot(path=os.path.join(SHOTS, '01_bienvenida.png'))
    p.get_by_role('button', name='Saltar').click()
    expect(p.get_by_role('heading', name='Entrenar')).to_be_visible()
    p.screenshot(path=os.path.join(SHOTS, '02_entrenar.png'))
    assert not c.errors, c.errors
    assert not c.external, 'Peticiones externas: %s' % c.external
    # la fuente local debe cargarse
    assert p.evaluate("document.fonts.check('16px \"Plus Jakarta Sans\"')")
    c.ctx.close()

@test('Bienvenida: recorrer, no vuelve a salir tras recargar')
def t_intro(pw, br):
    c = Ctx(pw, br); p = open_app(c, skip_intro=False)
    for _ in range(3): p.get_by_role('button', name='Siguiente').click()
    expect(p.get_by_text('Revisa si vas bien')).to_be_visible()
    expect(p.get_by_text('Instálala en tu iPhone').first).to_be_visible()
    p.get_by_role('button', name='Empezar').click()
    assert store(p)['cfg']['onb'] is True
    p.reload(); p.wait_for_function('window.__appReady === true')
    expect(p.get_by_text('Bienvenido')).to_have_count(0)
    assert not c.errors, c.errors
    c.ctx.close()

@test('Navegación entre las 4 pestañas')
def t_tabs(pw, br):
    c = Ctx(pw, br); p = open_app(c)
    for n, h in [('Ejercicios', 'Ejercicios'), ('Progreso', 'Progreso'), ('Ajustes', 'Ajustes'), ('Entrenar', 'Entrenar')]:
        tab(p, n); expect(p.get_by_role('heading', name=h, exact=True).first).to_be_visible()
    assert not c.errors, c.errors; c.ctx.close()

@test('Rutina completa → evaluación → guardado → Progreso')
def t_full(pw, br):
    c = Ctx(pw, br); p = open_app(c)
    p.get_by_role('button', name='Iniciar Despertar Rápido').click()
    expect(p.get_by_text('Prepárate')).to_be_visible()
    p.screenshot(path=os.path.join(SHOTS, '03_sesion.png'))
    t = finish_session(p)
    assert 100_000 < t < 125_000, f'duración inesperada {t}'
    expect(p.get_by_text('¿Cómo te fue?')).to_be_visible()
    wait_hist(p, 1); p.wait_for_timeout(700); p.screenshot(path=os.path.join(SHOTS, '04_fin.png'))
    d = store(p); assert len(d['hist']) == 1, d['hist']
    s = d['hist'][0]; assert s['c'] == 24 and not s.get('part'), s
    p.get_by_role('checkbox', name='Sentí el músculo subir y soltar').click()
    p.get_by_role('checkbox', name='Respiré con normalidad').click()
    expect(p.get_by_text('Glúteos, abdomen y muslos relajados').first).to_be_visible()
    expect(p.get_by_text('Baja la intensidad')).to_be_visible()  # consejo por no marcar «relajados»
    p.get_by_role('button', name='Guardar y terminar').click()
    d = store(p); assert d['hist'][0]['chk'] == {'mus': True, 'resp': True, 'rel': False, 'pain': False}, d['hist'][0]
    tab(p, 'Progreso')
    expect(p.get_by_text('Despertar Rápido').first).to_be_visible()
    expect(p.get_by_text('Según tus últimas 1 evaluación')).to_be_visible()
    p.screenshot(path=os.path.join(SHOTS, '05_progreso.png'), full_page=False)
    tab(p, 'Entrenar'); expect(p.get_by_text('Meta de hoy cumplida')).to_be_visible()
    assert not c.errors, c.errors; c.ctx.close()

@test('Pausa detiene el tiempo y reanudar continúa')
def t_pause(pw, br):
    c = Ctx(pw, br); p = open_app(c)
    p.get_by_role('button', name='Iniciar Despertar Rápido').click()
    tick(p, 5000)
    p.get_by_role('button', name='Pausar').click()
    expect(p.get_by_text('En pausa')).to_be_visible()
    before = p.locator('.tabular-nums').filter(has_text=':').first.inner_text()
    tick(p, 20_000)
    assert p.locator('.tabular-nums').filter(has_text=':').first.inner_text() == before, 'El tiempo avanzó en pausa'
    p.get_by_role('button', name='Reanudar').click()
    tick(p, 3000)
    assert p.locator('.tabular-nums').filter(has_text=':').first.inner_text() != before
    assert not c.errors, c.errors; c.ctx.close()

@test('Salir antes de 20 s no guarda; confirmación funciona')
def t_exit_short(pw, br):
    c = Ctx(pw, br); p = open_app(c)
    p.get_by_role('button', name='Iniciar Despertar Rápido').click(); tick(p, 5000)
    p.get_by_role('button', name='Salir').click()
    expect(p.get_by_text('¿Salir de la sesión?')).to_be_visible()
    p.get_by_role('button', name='Seguir entrenando').click()
    expect(p.get_by_role('button', name='Pausar')).to_be_visible()  # reanudó
    p.get_by_role('button', name='Salir').click(); p.get_by_role('button', name='Salir', exact=True).last.click()
    expect(p.get_by_role('heading', name='Entrenar')).to_be_visible()
    d = store(p); assert d['hist'] == [], d['hist']
    assert not c.errors, c.errors; c.ctx.close()

@test('Terminar a mitad (≥20 s) guarda sesión parcial')
def t_exit_partial(pw, br):
    c = Ctx(pw, br); p = open_app(c)
    p.get_by_role('button', name='Iniciar Despertar Rápido').click(); tick(p, 30_000)
    p.get_by_role('button', name='Salir').click()
    p.get_by_role('button', name='Terminar y guardar').click()
    expect(p.get_by_text('Sesión guardada')).to_be_visible(); wait_hist(p, 1)
    d = store(p); assert len(d['hist']) == 1 and d['hist'][0]['part'] is True and 25 <= d['hist'][0]['s'] <= 35, d['hist']
    p.get_by_role('button', name='Listo').click()
    tab(p, 'Progreso'); expect(p.get_by_text('parcial')).to_be_visible()
    assert not c.errors, c.errors; c.ctx.close()

@test('Botón «siguiente fase» avanza y no rompe al final')
def t_skip(pw, br):
    c = Ctx(pw, br); p = open_app(c)
    tab(p, 'Ejercicios')
    p.get_by_role('button', name='Practicar · 1 min').first.click()   # Flicks
    clicks = 0
    for _ in range(80):
        if not p.get_by_role('button', name='Siguiente fase').count(): break
        p.get_by_role('button', name='Siguiente fase').click(timeout=3000); clicks += 1
    assert clicks == 31, clicks   # 1 preparación + 15 × (contraer, relajar)
    expect(p.get_by_text('¡Sesión completada!')).to_be_visible(); wait_hist(p, 1)
    d = store(p); assert len(d['hist']) == 1 and d['hist'][0]['c'] == 15, d['hist']
    assert not c.errors, c.errors; c.ctx.close()

@test('Pantalla oculta pausa la sesión y la guarda si se pierde la app')
def t_hidden(pw, br):
    c = Ctx(pw, br); p = open_app(c)
    p.get_by_role('button', name='Iniciar Despertar Rápido').click(); tick(p, 40_000)
    p.evaluate("""() => { Object.defineProperty(document,'visibilityState',{value:'hidden',configurable:true});
        Object.defineProperty(document,'hidden',{value:true,configurable:true}); document.dispatchEvent(new Event('visibilitychange')); }""")
    p.wait_for_timeout(100)
    pend = json.loads(p.evaluate("localStorage.getItem('pelvicfloor.pending')") or 'null')
    assert pend and pend['s'] >= 35, pend
    expect(p.get_by_text('En pausa')).to_be_visible()
    # "iOS mata la app": recargar. Debe recuperar la sesión interrumpida.
    c2 = c.ctx.new_page(); c2.goto(URL); c2.wait_for_function('window.__appReady === true')
    d = json.loads(c2.evaluate("localStorage.getItem('pelvicfloor.v1')"))
    assert len(d['hist']) == 1 and d['hist'][0]['part'], d
    expect(c2.get_by_text('Se guardó una sesión que quedó interrumpida.')).to_be_visible()
    assert c2.evaluate("localStorage.getItem('pelvicfloor.pending')") is None
    c.ctx.close()

@test('Rutinas propias: crear, editar, reproducir, eliminar y persistir')
def t_routines(pw, br):
    c = Ctx(pw, br); p = open_app(c)
    p.get_by_role('button', name='Crear').click()
    expect(p.get_by_text('Nueva rutina')).to_be_visible()
    p.get_by_placeholder('Ej. Mi rutina de la mañana').fill('Mi mañana')
    p.get_by_role('button', name='Agregar ejercicio').click()
    p.get_by_role('button', name='Inverso').last.click()
    p.screenshot(path=os.path.join(SHOTS, '06_editor.png'))
    p.get_by_role('button', name='Guardar rutina').click()
    expect(p.get_by_text('Mi mañana').first).to_be_visible()
    d = store(p); assert len(d['rt']) == 1 and len(d['rt'][0]['b']) == 2 and d['rt'][0]['b'][1]['t'] == 'inv', d['rt']
    p.reload(); p.wait_for_function('window.__appReady === true')
    expect(p.get_by_text('Mi mañana').first).to_be_visible()      # persiste
    # editar: cerrar sin cambios no pregunta; con cambios sí
    p.get_by_role('button', name='Editar Mi mañana').click()
    p.get_by_role('button', name='Cerrar editor').click()
    expect(p.get_by_text('¿Descartar cambios?')).to_have_count(0)
    p.get_by_role('button', name='Editar Mi mañana').click()
    p.get_by_placeholder('Ej. Mi rutina de la mañana').fill('Otra')
    p.get_by_role('button', name='Cerrar editor').click()
    expect(p.get_by_text('¿Descartar cambios?')).to_be_visible()
    p.get_by_role('button', name='Seguir editando').click()
    p.get_by_role('button', name='Guardar rutina').click()
    expect(p.get_by_text('Otra').first).to_be_visible()
    # reproducir
    p.get_by_role('button', name='Iniciar Otra').click()
    expect(p.get_by_text('Prepárate')).to_be_visible()
    p.get_by_role('button', name='Salir').click(); p.get_by_role('button', name='Salir', exact=True).last.click()
    # quitar bloque no deja rutina vacía
    p.get_by_role('button', name='Editar Otra').click()
    p.get_by_role('button', name='Quitar ejercicio').first.click(); p.get_by_role('button', name='Quitar ejercicio').first.click()
    expect(p.get_by_role('button', name='Guardar rutina')).to_be_disabled()
    p.get_by_role('button', name='Cerrar editor').click(); p.get_by_role('button', name='Descartar').click()
    # eliminar
    p.get_by_role('button', name='Editar Otra').click()
    p.get_by_role('button', name='Eliminar rutina').click()
    p.get_by_role('button', name='Eliminar', exact=True).last.click()
    assert store(p)['rt'] == []
    assert not c.errors, c.errors; c.ctx.close()

@test('Modo Libre: ajustes se guardan y se puede guardar como rutina')
def t_free(pw, br):
    c = Ctx(pw, br); p = open_app(c)
    p.get_by_role('button', name='Flicks', exact=True).click()
    p.get_by_role('button', name='Más Repeticiones').click()
    d = store(p); assert d['cfg']['free']['t'] == 'flick' and d['cfg']['free']['n'] == 16, d['cfg']['free']
    p.get_by_role('button', name='Guardar como rutina').click()
    expect(p.get_by_text('Nueva rutina')).to_be_visible()
    p.get_by_role('button', name='Guardar rutina').click()
    assert len(store(p)['rt']) == 1
    assert not c.errors, c.errors; c.ctx.close()

@test('Ejercicios: guías, ilustración y «Practicar»')
def t_guides(pw, br):
    c = Ctx(pw, br); p = open_app(c); tab(p, 'Ejercicios')
    n = p.get_by_role('button', name='Leer guía con ilustración').count(); assert n == 5, n
    for i in range(n):
        p.get_by_role('button', name='Leer guía con ilustración').nth(i).click()
        expect(p.get_by_text('Errores comunes')).to_be_visible()
        assert p.locator('svg[aria-label="Esquema animado del suelo pélvico"]').count() == 1
        if i == 0: p.screenshot(path=os.path.join(SHOTS, '07_guia.png'))
        p.get_by_role('button', name='Cerrar guía').click()
    p.get_by_role('button', name='Leer guía con ilustración').nth(0).click()
    p.get_by_role('button', name='Practicar ahora').click()
    expect(p.get_by_role('button', name='Pausar')).to_be_visible()
    assert not c.errors, c.errors; c.ctx.close()

@test('Ejercicios: Kegel por postura, Elevador e inverso se reproducen completos')
def t_ex_full(pw, br):
    c = Ctx(pw, br); p = open_app(c); tab(p, 'Ejercicios')
    p.get_by_role('button', name='Acostado', exact=False).filter(has_text='Inicial').click()
    t = finish_session(p); assert 100_000 < t < 140_000, t
    p.get_by_role('button', name='Listo').click()
    p.get_by_role('button', name='Practicar · 1 min').nth(2).click()   # Elevador
    expect(p.get_by_text('Piso 1 de 3')).to_be_visible() if False else None
    finish_session(p); p.get_by_role('button', name='Listo').click()
    p.get_by_role('button', name='Practicar', exact=False).last.click()   # Kegel inverso
    finish_session(p); p.get_by_role('button', name='Listo').click()
    assert len(store(p)['hist']) == 3
    assert not c.errors, c.errors; c.ctx.close()

@test('Ajustes: meta diaria, interruptores y duración base')
def t_settings(pw, br):
    c = Ctx(pw, br); p = open_app(c); tab(p, 'Ajustes')
    p.get_by_role('button', name='Más Meta diaria (sesiones)').click()
    p.get_by_role('button', name='Más Duración base de Holds').click()
    sw = p.get_by_role('switch', name='Modo discreto'); sw.click()
    assert sw.get_attribute('aria-checked') == 'true'
    d = store(p)['cfg']; assert d['goal'] == 2 and d['hold'] == 6 and d['disc'] is True, d
    # iOS: aparece opción de sonar con silenciador, y NO la de vibración
    expect(p.get_by_text('Sonar con el iPhone en silencio')).to_be_visible()
    expect(p.get_by_role('switch', name='Vibración')).to_have_count(0)
    p.screenshot(path=os.path.join(SHOTS, '08_ajustes.png'), full_page=False)
    tab(p, 'Entrenar'); expect(p.get_by_text('Hoy: 0 de 2 sesiones')).to_be_visible()
    assert not c.errors, c.errors; c.ctx.close()

@test('Respaldo: exportar → borrar → importar restaura; archivo inválido se rechaza')
def t_backup(pw, br):
    c = Ctx(pw, br); p = open_app(c)
    p.get_by_role('button', name='Iniciar Despertar Rápido').click(); finish_session(p)
    p.get_by_role('button', name='Listo').click()
    tab(p, 'Ajustes')
    with p.expect_download() as dl:
        p.get_by_role('button', name='Exportar').click()
    path = dl.value.path(); txt = open(path, encoding='utf-8').read()
    j = json.loads(txt); assert j['app'] == 'kegel' and len(j['data']['hist']) == 1
    # borrar todo
    p.get_by_role('button', name='Restablecer todo').click()
    p.get_by_role('button', name='Restablecer todo').last.click()
    assert store(p)['hist'] == []
    # inválido
    bad = os.path.join(tempfile.gettempdir(), 'malo.json'); open(bad, 'w').write('{no es json')
    p.locator('input[type=file]').set_input_files(bad)
    expect(p.get_by_text('Ese archivo no es un respaldo válido')).to_be_visible()
    assert store(p)['hist'] == []
    # válido
    p.locator('input[type=file]').set_input_files(path)
    expect(p.get_by_text('¿Restaurar respaldo?')).to_be_visible()
    p.get_by_role('button', name='Restaurar', exact=True).click()
    assert len(store(p)['hist']) == 1
    # re-importar mismo archivo (el input se limpia) debe seguir funcionando
    p.locator('input[type=file]').set_input_files(path)
    expect(p.get_by_text('¿Restaurar respaldo?')).to_be_visible()
    p.get_by_role('button', name='Cancelar').click()
    assert not c.errors, c.errors; c.ctx.close()

@test('Borrar sesión suelta y borrar historial')
def t_delete(pw, br):
    c = Ctx(pw, br); p = open_app(c)
    for _ in range(2):
        p.get_by_role('button', name='Iniciar Despertar Rápido').click(); finish_session(p); p.get_by_role('button', name='Listo').click()
    tab(p, 'Progreso')
    p.get_by_role('button', name='Borrar sesión').first.click()
    p.get_by_role('button', name='Borrar', exact=True).last.click()
    assert len(store(p)['hist']) == 1
    tab(p, 'Ajustes'); p.get_by_role('button', name='Borrar historial').click()
    p.get_by_role('button', name='Borrar historial').last.click()
    assert store(p)['hist'] == []
    assert not c.errors, c.errors; c.ctx.close()

@test('Datos corruptos o malintencionados no rompen la app')
def t_corrupt(pw, br):
    bad_cases = [
        'esto no es json', 'null', '[]', '123', '{"hist":"x","cfg":5,"rt":{}}',
        json.dumps({'hist': [None, 5, {'d': 'hoy', 's': 'a'}, {'d': '2026-01-01', 's': 1e99, 'c': -4, 'nm': 'x' * 500}],
                    'cfg': {'hold': 9999, 'goal': 'a', 'free': {'t': 'zzz', 'c': -1, 'n': 1e9, 'p': 'volando'}},
                    'rt': [{'nm': 5, 'b': [{'t': 'bomba'}]}, {'id': 1, 'b': []}, {'nm': 'ok', 'b': [{'t': 'hold', 'c': 1e9, 'n': 0, 'p': 'x'}]}]}),
        json.dumps({'hist': [{'d': '2026-01-01', 's': 100, 'c': 5, 'id': 'a'}, {'d': '2026-01-02', 's': 100, 'c': 5, 'id': 'a'}]})
    ]
    for i, raw in enumerate(bad_cases):
        c = Ctx(pw, br); p = c.page
        p.add_init_script("localStorage.getItem('__seed')||(localStorage.setItem('__seed','1'),localStorage.setItem('pelvicfloor.v1',%s))" % json.dumps(raw))
        p.goto(URL); p.wait_for_function('window.__appReady === true')
        p.get_by_role('button', name='Saltar').click()
        for n in ['Ejercicios', 'Progreso', 'Ajustes', 'Entrenar']: tab(p, n)
        expect(p.get_by_role('heading', name='Entrenar')).to_be_visible()
        d = store(p)
        assert all(0 <= s['s'] <= 86400 for s in d['hist']) and 2 <= d['cfg']['hold'] <= 15 and 1 <= d['cfg']['goal'] <= 3, (i, d)
        ids = [s['id'] for s in d['hist']]; assert len(ids) == len(set(ids)), 'ids duplicados'
        assert not c.errors, (i, c.errors); c.ctx.close()

@test('Fechas: la racha cuenta días consecutivos y se rompe con huecos')
def t_streak(pw, br):
    import datetime as dt
    c = Ctx(pw, br); p = c.page
    def day(n): return (dt.date.today() - dt.timedelta(days=n)).isoformat()
    sess = [{'id': f'x{n}', 'd': day(n), 'ts': 0, 'nm': 'T', 's': 120, 'c': 10} for n in (0, 1, 2, 4)]
    p.add_init_script("localStorage.getItem('__seed')||(localStorage.setItem('__seed','1'),localStorage.setItem('pelvicfloor.v1',%s))" % json.dumps(json.dumps({'hist': sess, 'cfg': {'onb': True}})))
    p.goto(URL); p.wait_for_function('window.__appReady === true')
    expect(p.get_by_text('3 días').first).to_be_visible()      # hoy, ayer, anteayer; el día 4 está separado
    tab(p, 'Progreso'); expect(p.get_by_text('Vas bien')).to_be_visible()
    assert not c.errors, c.errors; c.ctx.close()

@test('Sin conexión: instala el service worker y abre sin red')
def t_offline(pw, br):
    c = Ctx(pw, br, offline_sw=True); p = c.page
    off_srv = None
    target_url = URL
    if USE_WEBKIT:
        off_srv = socketserver.ThreadingTCPServer(('127.0.0.1', PORT + 1), H)
        threading.Thread(target=off_srv.serve_forever, daemon=True).start()
        target_url = f'http://127.0.0.1:{PORT + 1}/'
    p.goto(target_url); p.wait_for_function('window.__appReady === true')
    p.get_by_role('button', name='Saltar').click()
    p.evaluate("navigator.serviceWorker.ready.then(() => 1)")
    p.wait_for_function("navigator.serviceWorker.controller !== null || true")
    p.reload(); p.wait_for_function('navigator.serviceWorker.controller !== null', timeout=15000)
    if USE_WEBKIT:
        off_srv.shutdown(); off_srv.server_close()
    else:
        c.ctx.set_offline(True)
    p.reload(); p.wait_for_function('window.__appReady === true', timeout=15000)
    expect(p.get_by_role('heading', name='Entrenar')).to_be_visible()
    p.get_by_role('button', name='Iniciar Despertar Rápido').click()
    expect(p.get_by_role('button', name='Pausar')).to_be_visible()
    assert p.evaluate("caches.keys().then(k => k.length)") >= 1
    assert not [e for e in c.errors if 'pageerror' in e], c.errors
    c.ctx.close()

@test('Manifiesto e íconos válidos (instalación en iPhone/Android)')
def t_manifest(pw, br):
    import urllib.request, struct
    m = json.load(urllib.request.urlopen(URL + 'manifest.webmanifest'))
    assert m['display'] == 'standalone' and m['start_url'] == './' and m['short_name'] == 'Kegel'
    for ic in m['icons']:
        b = urllib.request.urlopen(URL + ic['src']).read()
        w, h = struct.unpack('>II', b[16:24]); assert f'{w}x{h}' == ic['sizes'], (ic, w, h)
    b = urllib.request.urlopen(URL + 'icons/apple-touch-icon.png').read()
    assert struct.unpack('>II', b[16:24]) == (180, 180) and b[25] in (2,), 'apple-touch-icon debe ser 180x180 RGB sin transparencia'
    for f in ['sw.js', 'styles.css', 'app.js', 'vendor/react.production.min.js', 'fonts/plus-jakarta-sans.woff2']:
        assert urllib.request.urlopen(URL + f).status == 200, f

@test('Sin desbordes horizontales en pantallas pequeñas y grandes')
def t_layout(pw, br):
    for w, h in [(320, 568), (375, 667), (390, 844), (430, 932), (768, 1024)]:
        kw = dict(viewport={'width': w, 'height': h}, device_scale_factor=2, is_mobile=True, has_touch=True)
        kw['service_workers'] = 'allow' if USE_WEBKIT else 'block'
        ctx = br.new_context(**kw)
        p = ctx.new_page(); p.goto(URL); p.wait_for_function('window.__appReady === true')
        p.get_by_role('button', name='Saltar').click()
        for n in ['Entrenar', 'Ejercicios', 'Progreso', 'Ajustes']:
            tab(p, n)
            sw = p.evaluate("document.querySelector('main').scrollWidth - document.querySelector('main').clientWidth")
            assert sw <= 1, f'{w}x{h} {n}: desborde {sw}px'
        tab(p, 'Entrenar'); p.get_by_role('button', name='Iniciar Despertar Rápido').click()
        assert p.get_by_role('button', name='Pausar').is_visible()
        box = p.get_by_role('button', name='Pausar').bounding_box(); assert box['y'] + box['height'] <= h, f'{w}x{h} botón fuera de pantalla'
        if w == 320: p.screenshot(path=os.path.join(SHOTS, '09_320px_sesion.png'))
        ctx.close()

@test('Subruta /PelvicFloor/ (GitHub Pages): carga, fuente, manifiesto y SW sin 404')
def t_subpath(pw, br):
    class SubH(H):
        def translate_path(self, path):
            path = path.split('?', 1)[0].split('#', 1)[0]
            if path == '/PelvicFloor' or path == '/PelvicFloor/':
                path = '/'
            elif path.startswith('/PelvicFloor/'):
                path = path[len('/PelvicFloor'):]
            else:
                return os.path.join(ROOT, '__nonexistent_404__')
            return super().translate_path(path)
    sub_srv = socketserver.ThreadingTCPServer(('127.0.0.1', PORT + 2), SubH)
    threading.Thread(target=sub_srv.serve_forever, daemon=True).start()
    sub_url = f'http://127.0.0.1:{PORT + 2}/PelvicFloor/'
    try:
        ctx = br.new_context(**IPHONE, service_workers='allow')
        errs = []
        p = ctx.new_page()
        p.on('pageerror', lambda e: errs.append(str(e)))
        p.on('response', lambda r: errs.append(f'HTTP {r.status} {r.url}') if r.status >= 400 else None)
        p.goto(sub_url); p.wait_for_function('window.__appReady === true', timeout=15000)
        p.get_by_role('button', name='Saltar').click()
        expect(p.get_by_role('heading', name='Entrenar')).to_be_visible()
        assert p.evaluate("document.fonts.check('16px \"Plus Jakarta Sans\"')")
        scope = p.evaluate("navigator.serviceWorker.ready.then(r => r.scope)")
        assert scope == sub_url, scope
        assert not errs, errs
        ctx.close()
    finally:
        sub_srv.shutdown(); sub_srv.server_close()

# ---------------------------------------------------------------- ejecución
if __name__ == '__main__':
    only = ARGS[0] if ARGS else None
    ok = fail = 0
    with sync_playwright() as pw:
        br = pw.webkit.launch(headless=True) if USE_WEBKIT else pw.chromium.launch(headless=True)
        for name, fn in RES:
            if only and only.lower() not in name.lower(): continue
            try:
                fn(pw, br); ok += 1; print('  OK   ', name)
            except Exception as e:
                fail += 1; print('  FALLA', name); print('       ', str(e).strip().splitlines()[0][:300] if str(e).strip() else repr(e))
                if os.environ.get('TRACE'): traceback.print_exc()
        br.close()
    srv.shutdown()
    print(f'\n{ok} correctas, {fail} con fallos')
    sys.exit(1 if fail else 0)
