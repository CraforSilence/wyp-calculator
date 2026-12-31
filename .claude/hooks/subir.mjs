// Toda tarea terminada y probada se sube enseguida a la rama de pruebas (dev) de GitHub. Este archivo es igual en todos los repos;
// lo propio de cada uno (cuenta, pruebas, ramas de producción) está en .claude/subir.json.
//
//   node .claude/hooks/subir.mjs probar                     corre las pruebas y anota el resultado
//   node .claude/hooks/subir.mjs terminar -m "mensaje"      prueba, hace el commit y sube a dev
//        (desde otra rama, la une con dev y sube las dos; si chocan, no sube)
//        --probado "qué se probó a mano"   obligatorio donde las pruebas automáticas son básicas
//        --sin-probar                      sube sin pruebas: el hook le pide permiso al usuario
//        --confirmado                      sube un cambio delicado: también pide permiso
//        --incluir-previos                 incluye cambios que ya estaban antes de la sesión
//
// Modos que llama Claude Code (.claude/settings.json): inicio, antes, stop.
import { spawn, spawnSync } from 'node:child_process';
import { copyFileSync, existsSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const WIN = process.platform === 'win32';
const LIMITE_MS = 9 * 60_000;

// Archivos que nunca se suben solos, y textos que parecen claves
const ARCHIVO_SECRETO = /(^|\/)(\.env(\.(?!example$|template$|sample$)[^/]*)?|local\.properties|google-services\.json|\.credentials\.json|id_(rsa|ed25519)|[^/]*\.(pem|jks|keystore|p12|pfx|mv\.db))$/i;
const TEXTO_SECRETO = /gh[pousr]_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{30,}|AKIA[0-9A-Z]{16}|sk-(ant-|proj-)?[A-Za-z0-9_-]{32,}|AIza[0-9A-Za-z_-]{35}|-----BEGIN [A-Z ]*PRIVATE KEY-----/;

export class Repo {
  constructor(raiz) {
    this.raiz = raiz;
    this.config = JSON.parse(readFileSync(join(raiz, '.claude', 'subir.json'), 'utf8'));
    this.gitDir = this.git('rev-parse', '--absolute-git-dir');
    this.archivoEstado = join(this.gitDir, 'subir-estado.json');
  }

  correrGit(args, env) {
    return spawnSync('git', args, { cwd: this.raiz, encoding: 'utf8', maxBuffer: 1 << 28, windowsHide: true, env: { ...process.env, ...env } });
  }
  git(...args) {
    const r = this.correrGit(args);
    if (r.status !== 0) throw new Error(`git ${args.join(' ')}: ${(r.stderr || '').trim()}`);
    return r.stdout.trimEnd();
  }

  get estado() { try { return JSON.parse(readFileSync(this.archivoEstado, 'utf8')); } catch { return {}; } }
  anotar(cambios) { writeFileSync(this.archivoEstado, JSON.stringify({ ...this.estado, ...cambios }, null, 2)); }

  rama() { return this.git('branch', '--show-current'); }
  esProduccion(rama = this.rama()) { return (this.config.ramasProduccion ?? []).includes(rama); }

  /** Archivos con cambios sin commit, incluidos los nuevos. */
  sucios() {
    const partes = this.git('status', '--porcelain', '-z', '-uall').split('\0');
    const archivos = [];
    for (let i = 0; i < partes.length; i++) {
      if (!partes[i]) continue;
      archivos.push(partes[i].slice(3));
      if (/^[RC]/.test(partes[i])) archivos.push(partes[++i]); // el nombre anterior viene aparte
    }
    return archivos;
  }

  existeRef(ref) { return this.correrGit(['rev-parse', '-q', '--verify', ref]).status === 0; }

  /** Lo que ya llegó: está en dev o en producción de GitHub. Otra rama subida no cuenta. */
  yaSubido() {
    const pruebas = `refs/remotes/origin/${this.config.ramaPruebas}`;
    if (!this.existeRef(pruebas)) return ['--not', '--remotes=origin'];
    const produccion = (this.config.ramasProduccion ?? []).map(r => `refs/remotes/origin/${r}`).filter(r => this.existeRef(r));
    return ['--not', pruebas, ...produccion];
  }
  /** Commits que todavía no están en dev de GitHub. */
  sinSubir() { return Number(this.git('rev-list', '--count', 'HEAD', ...this.yaSubido())); }

  /** Huella del contenido actual, con lo que no tiene commit. No toca el índice real. */
  huella() {
    if (!this.sucios().length) return this.git('rev-parse', 'HEAD^{tree}');
    const indice = join(this.gitDir, `subir-indice-${process.pid}`);
    const real = join(this.gitDir, 'index');
    try {
      if (existsSync(real)) copyFileSync(real, indice);
      const env = { GIT_INDEX_FILE: indice };
      const r = this.correrGit(['add', '-A'], env);
      if (r.status !== 0) throw new Error(r.stderr);
      return this.correrGit(['write-tree'], env).stdout.trim();
    } finally { rmSync(indice, { force: true }); }
  }
  probado(huella = this.huella()) { return this.estado.probado?.huella === huella; }

  /** Entorno para git push, con la cuenta de GitHub que corresponde a este repo. */
  entornoPush() {
    const r = spawnSync('gh', ['auth', 'token', '--user', this.config.cuenta], { encoding: 'utf8', windowsHide: true });
    const token = r.status === 0 ? r.stdout.trim() : '';
    return { GIT_TERMINAL_PROMPT: '0', ...(token && { GH_TOKEN: token }) };
  }
  /** Sube a dev. Desde otra rama, sube esa rama y dev juntas: o entran las dos, o ninguna. */
  push() {
    const pruebas = this.config.ramaPruebas;
    const otra = this.rama() !== pruebas;
    const r = this.correrGit(['push', '-u', ...(otra ? ['--atomic'] : []), 'origin', 'HEAD', ...(otra ? [`HEAD:refs/heads/${pruebas}`] : [])], this.entornoPush());
    // Pone al día la dev local, si no tiene nada propio
    if (r.status === 0 && otra) this.correrGit(['fetch', '-q', 'origin', `${pruebas}:${pruebas}`], this.entornoPush());
    return { ok: r.status === 0, salida: (r.stderr || r.stdout || '').trim() };
  }

  /** Trae a esta rama lo nuevo de dev, para que lo que se prueba sea lo que queda en dev. */
  unirConPruebas() {
    const pruebas = this.config.ramaPruebas, remota = `refs/remotes/origin/${pruebas}`;
    const traer = this.correrGit(['fetch', '-q', 'origin'], this.entornoPush());
    if (traer.status !== 0) return { problema: `No se pudo consultar GitHub:\n${traer.stderr}` };
    if (!this.existeRef(remota) || this.correrGit(['merge-base', '--is-ancestor', remota, 'HEAD']).status === 0) return { unida: false };
    const union = this.correrGit(['merge', '--no-edit', '-m', `Une ${pruebas} en ${this.rama()}`, remota]);
    if (union.status === 0) return { unida: true };
    const choques = this.correrGit(['diff', '--name-only', '--diff-filter=U']).stdout.trim();
    this.correrGit(['merge', '--abort']);
    return { problema: `${this.rama()} choca con ${pruebas}. El commit quedó hecho, sin subir. Unir con git merge origin/${pruebas}, resolver y repetir:\n${choques || union.stderr}` };
  }

  /** Corre los pasos de subir.json. resultado: 'bien' | 'mal' | 'no-se-pudo' */
  async probar(decir = console.log) {
    const entorno = { ...process.env, CI: '1' };
    delete entorno.NoDefaultCurrentDirectoryInExePath;
    const faltan = [];
    for (const paso of this.config.pasos) {
      for (const que of paso.requiere ?? []) {
        const falta = requisito(que, join(this.raiz, paso.dir ?? '.'), entorno);
        if (falta) faltan.push(`${paso.nombre}: ${falta}`);
      }
    }
    if (faltan.length) {
      decir(`NO SE PUDO PROBAR en este equipo:\n- ${faltan.join('\n- ')}`);
      return 'no-se-pudo';
    }
    const correr = async (paso) => {
      const inicio = Date.now();
      const { codigo, salida } = await ejecutar(paso.cmd, join(this.raiz, paso.dir ?? '.'), entorno);
      decir(`${codigo === 0 ? 'BIEN' : 'MAL '}  ${paso.nombre} (${Math.round((Date.now() - inicio) / 1000)} s)`);
      if (codigo !== 0) decir(salida.trim().split('\n').slice(-60).join('\n'));
      return codigo === 0;
    };
    // Los pasos corren a la vez; los marcados con "despues", de a uno al final
    const juntos = await Promise.all(this.config.pasos.filter(p => !p.despues).map(correr));
    let bien = juntos.every(Boolean);
    for (const paso of this.config.pasos.filter(p => p.despues)) if (bien) bien = await correr(paso);
    this.anotar({ probado: bien ? { huella: this.huella(), fecha: new Date().toISOString() } : null });
    return bien ? 'bien' : 'mal';
  }

  /** De producción a la rama de pruebas, con los cambios a cuestas. Devuelve el problema, o ''. */
  pasarAPruebas() {
    const prod = this.rama(), pruebas = this.config.ramaPruebas;
    const existe = this.existeRef(pruebas) || this.existeRef(`origin/${pruebas}`);
    const cambio = this.correrGit(existe ? ['switch', pruebas] : ['switch', '-c', pruebas]);
    if (cambio.status !== 0) return `No se sube directo a ${prod}, que es producción, y no se pudo pasar a ${pruebas}:\n${cambio.stderr}`;
    if (Number(this.git('rev-list', '--count', prod, '--not', '--remotes=origin'))) {
      const union = this.correrGit(['merge', '--ff-only', prod]);
      if (union.status !== 0) return `Hay commits hechos en ${prod} que no entran directo en ${pruebas}. Resolverlo con el usuario:\n${union.stderr}`;
    }
    console.log(`${prod} es producción: se sube a ${pruebas}.`);
    return '';
  }

  secretos() {
    const archivos = this.sucios().filter(a => existsSync(join(this.raiz, a)));
    return archivos.filter(a => {
      if (ARCHIVO_SECRETO.test(a)) return true;
      const ruta = join(this.raiz, a);
      const info = statSync(ruta);
      return info.isFile() && info.size < 2_000_000 && TEXTO_SECRETO.test(readFileSync(ruta, 'utf8'));
    });
  }

  async terminar(args) {
    const { mensajes, opciones, evidencia } = leerArgumentos(args);
    const sucios = this.sucios();
    if (!sucios.length && !this.sinSubir()) return salir(0, 'No hay nada para subir.');
    if (!this.rama()) return salir(1, 'No hay una rama activa (HEAD suelto). Pasar a una rama antes de terminar.');
    if (sucios.length && !mensajes.length) return salir(1, 'Falta el mensaje del commit: -m "qué se hizo".');

    const previos = sucios.filter(a => this.estado.inicio?.sucios?.includes(a));
    if (previos.length && !opciones.has('--incluir-previos'))
      return salir(1, `Estos cambios ya estaban antes de empezar la sesión. Preguntarle al usuario si van en este commit y, si van, sumar --incluir-previos:\n- ${previos.join('\n- ')}`);

    const secretos = this.secretos();
    if (secretos.length)
      return salir(1, `No se sube: parecen claves o datos privados. Sacarlos o agregarlos a .gitignore:\n- ${secretos.join('\n- ')}`);

    const tocados = new Set([...sucios, ...(this.sinSubir() ? this.git('log', '--name-only', '--format=', 'HEAD', ...this.yaSubido()).split('\n') : [])]);
    const delicados = [...tocados].filter(a => a && (this.config.pedirSiCambia ?? []).some(p => a.startsWith(p)));
    if (delicados.length && !opciones.has('--confirmado'))
      return salir(1, `Cambio delicado (${this.config.motivoPedir ?? 'necesita permiso'}). Explicárselo al usuario y repetir con --confirmado:\n- ${delicados.join('\n- ')}`);

    if (!opciones.has('--sin-probar')) {
      if (this.config.basicas && !evidencia)
        return salir(1, 'Las pruebas automáticas de este repo son básicas. Probar el cambio de verdad y contarlo con --probado "qué se probó y qué dio".');
      if (this.probado()) console.log('Las pruebas ya pasaron con este mismo contenido.');
      else {
        const resultado = await this.probar();
        if (resultado === 'mal') return salir(1, 'No se subió: las pruebas fallan. Arreglar y repetir.');
        if (resultado === 'no-se-pudo') return salir(3, 'No se subió: falta algo para probar. Resolverlo, o repetir con --sin-probar (le pide permiso al usuario).');
      }
    }

    if (this.esProduccion()) {
      const problema = this.pasarAPruebas();
      if (problema) return salir(1, problema);
    }
    if (sucios.length) {
      this.git('add', '-A');
      const nota = opciones.has('--sin-probar') ? 'Sin probar: subido con permiso del usuario.' : evidencia && `Probado: ${evidencia}`;
      const [titulo, ...resto] = mensajes;
      const partes = [titulo, nota, ...resto].filter(Boolean).flatMap(t => ['-m', t]);
      const r = this.correrGit(['commit', '-q', ...partes]);
      if (r.status !== 0) return salir(1, `Falló el commit:\n${r.stderr || r.stdout}`);
      console.log(this.git('show', '--stat', '--format=%h %s', 'HEAD'));
    }
    const rama = this.rama(), pruebas = this.config.ramaPruebas;
    if (rama !== pruebas) {
      const { problema, unida } = this.unirConPruebas();
      if (problema) return salir(1, problema);
      if (unida) {
        console.log(`${pruebas} tenía cambios nuevos: se unieron a ${rama}.`);
        if (!opciones.has('--sin-probar') && await this.probar() !== 'bien')
          return salir(1, `No se subió: unida con ${pruebas}, las pruebas no pasan. Arreglar y repetir.`);
      }
    }
    const { ok, salida } = this.push();
    if (!ok) return salir(1, `El commit quedó hecho, pero falló el push:\n${salida}\nSi GitHub tiene commits nuevos: git pull --rebase, y repetir. Nunca forzar.`);
    return salir(0, `SUBIDO a ${this.config.repo}, rama ${pruebas}${rama === pruebas ? '' : ` (y ${rama})`}.`);
  }

  /** Al empezar: qué cambios ya estaban, para no mezclarlos con la tarea. */
  inicio() { this.anotar({ inicio: { sucios: this.sucios(), huella: this.huella() }, avisado: null }); }

  /** Al terminar un turno. Devuelve { bloquear } | { aviso } | null */
  stop(insistir) {
    const sucios = this.sucios();
    const commits = this.sinSubir();
    if (!sucios.length && !commits) return null;
    const huella = this.huella();
    const { inicio, avisado } = this.estado;
    if (inicio?.huella === huella && !commits) return null; // no se tocó nada en esta sesión

    if (!sucios.length && this.probado(huella) && this.rama() === this.config.ramaPruebas) {
      const { ok, salida } = this.push();
      if (ok) return { aviso: `${this.config.repo}: ${commits} commit(s) probados, subidos a GitHub.` };
      return { aviso: `${this.config.repo}: falló el push. ${salida.slice(0, 300)}` };
    }
    const resumen = [sucios.length && `${sucios.length} archivo(s) sin commit`, commits && `${commits} commit(s) que no están en ${this.config.ramaPruebas} de GitHub`].filter(Boolean).join(' y ');
    if (insistir || avisado === huella) return { aviso: `${this.config.repo}: quedan ${resumen}.` };
    this.anotar({ avisado: huella });
    return { bloquear: `${this.config.repo} (${this.raiz}): ${resumen}. ` +
      `Si la tarea está terminada, probarla y subirla ahora a ${this.config.ramaPruebas}, sin pedir permiso: node .claude/hooks/subir.mjs terminar -m "..." (skill terminar). ` +
      `Si no se pudo probar, repetir con --sin-probar, que le pide permiso al usuario. ` +
      `Si la tarea sigue a medias o espera una respuesta del usuario, no subir nada: decir en una línea qué falta y terminar el turno.` };
  }

  /** Antes de un comando. Devuelve ['allow' | 'ask', motivo] o null (permisos de siempre). */
  antes(comando) {
    const { terminar, push } = queHace(comando);
    if (!terminar && !push) return null;
    if (terminar) {
      if (/--sin-probar\b/.test(comando)) return ['ask', `Subir a ${this.config.repo} SIN haber probado.`];
      if (/--confirmado\b/.test(comando)) return ['ask', `Subir a ${this.config.repo} un cambio delicado: ${this.config.motivoPedir ?? 'revisarlo antes'}.`];
      return esSimple(comando) ? ['allow', 'Prueba antes de subir: si algo falla, no sube.'] : null;
    }
    if (/\s(-f|--force\S*|--delete|-d|--mirror|--prune)(\s|$)|\s\+\S+/.test(push)) return ['ask', `Push que reescribe o borra en ${this.config.repo}.`];
    const destino = (this.config.ramasProduccion ?? []).find(r => new RegExp(`(^|[\\s:/])${r}(\\s|$)`).test(push));
    if (destino || (this.esProduccion() && !/\sorigin\s+(?!HEAD\b)\S/.test(push))) return ['ask', `Este push publica ${this.config.repo} en producción.`];
    if (this.probado(this.git('rev-parse', 'HEAD^{tree}'))) return esSimple(comando) ? ['allow', 'Lo que se sube ya pasó las pruebas.'] : null;
    return ['ask', `Los commits de ${this.config.repo} no tienen pruebas registradas.`];
  }
}

/** Saca las comillas para que un mensaje de commit no se confunda con un comando. */
const sinTextos = c => c.replace(/"(?:[^"\\`$]|\\.)*"|'[^']*'/g, '""');

export function queHace(comando) {
  const terminar = /subir\.mjs["']?\s+terminar\b/.test(comando);
  const push = sinTextos(comando).match(/\bgit(\.exe)?\b[^|;&\n]*?\spush\b[^|;&\n]*/)?.[0];
  return { terminar, push: push && !/\bstash\s+push\b/.test(push) ? push : null };
}
/** Un solo comando, a lo sumo con un cd adelante: es lo único que se aprueba solo. */
function esSimple(comando) {
  const c = sinTextos(comando).replace(/^\s*cd\s+[^\s;&|]+\s*&&\s*/, '');
  return /^\s*(node|git)\s/.test(c) && !/[;&|`$<>\n]/.test(c.trim());
}

function leerArgumentos(args) {
  const mensajes = [], opciones = new Set();
  let evidencia = '';
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '-m') mensajes.push(args[++i] ?? '');
    else if (args[i] === '--probado') evidencia = args[++i] ?? '';
    else opciones.add(args[i]);
  }
  return { mensajes: mensajes.filter(Boolean), opciones, evidencia: evidencia.trim() };
}

function salir(codigo, texto) { (codigo ? console.error : console.log)(texto); return codigo; }

function ejecutar(cmd, cwd, env) {
  const orden = WIN ? cmd.replace(/^\.\/(\w+)/, '.\\$1') : cmd; // ./mvnw -> .\mvnw (toma el .cmd o .bat)
  return new Promise(listo => {
    let salida = '';
    const hijo = spawn(orden, { cwd, env, shell: true, windowsHide: true });
    const reloj = setTimeout(() => {
      salida += `\nCortado: pasó los ${LIMITE_MS / 60_000} minutos.`;
      if (WIN) spawnSync('taskkill', ['/pid', String(hijo.pid), '/t', '/f']); else hijo.kill('SIGKILL');
    }, LIMITE_MS);
    for (const s of [hijo.stdout, hijo.stderr]) s.on('data', d => { salida = (salida + d).slice(-200_000); });
    hijo.on('error', e => { clearTimeout(reloj); listo({ codigo: 1, salida: String(e) }); });
    hijo.on('close', codigo => { clearTimeout(reloj); listo({ codigo: codigo ?? 1, salida }); });
  });
}

/** Devuelve qué falta (texto) o '' si está. Completa el entorno cuando lo encuentra. */
function requisito(que, dir, entorno) {
  if (que === 'node_modules') return existsSync(join(dir, 'node_modules')) ? '' : `faltan las dependencias (npm ci en ${dir})`;
  if (que === 'java') {
    const java = casa => casa && existsSync(join(casa, 'bin', WIN ? 'javac.exe' : 'javac'));
    if (java(entorno.JAVA_HOME)) return '';
    const jdks = join(homedir(), '.jdks');
    const casa = existsSync(jdks) && readdirSync(jdks).map(d => join(jdks, d)).find(java);
    if (casa) { entorno.JAVA_HOME = casa; return ''; }
    return spawnSync('javac', ['-version'], { shell: WIN }).status === 0 ? '' : 'falta un JDK 17 (JAVA_HOME o ~/.jdks)';
  }
  if (que === 'android') {
    if (existsSync(join(dir, 'local.properties')) && /^sdk\.dir=/m.test(readFileSync(join(dir, 'local.properties'), 'utf8'))) return '';
    const casa = [entorno.ANDROID_HOME, entorno.LOCALAPPDATA && join(entorno.LOCALAPPDATA, 'Android', 'Sdk')].find(c => c && existsSync(c));
    if (casa) { entorno.ANDROID_HOME = casa; return ''; }
    return 'falta el SDK de Android (instalar Android Studio)';
  }
  if (que === 'chrome') {
    if (entorno.CHROME_BIN && existsSync(entorno.CHROME_BIN)) return '';
    const casa = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
      '/usr/bin/google-chrome', '/usr/bin/chromium', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find(existsSync);
    if (casa) { entorno.CHROME_BIN = casa; return ''; }
    return 'falta Chrome o Edge';
  }
  return `requisito desconocido: ${que}`;
}

export const leerEntrada = () => { try { return JSON.parse(readFileSync(0, 'utf8')); } catch { return {}; } };

export function responderStop(resultados) {
  const bloqueos = resultados.map(r => r?.bloquear).filter(Boolean);
  const avisos = resultados.map(r => r?.aviso).filter(Boolean);
  const salida = {};
  if (bloqueos.length) Object.assign(salida, { decision: 'block', reason: bloqueos.join('\n\n') });
  if (avisos.length) salida.systemMessage = avisos.join('\n');
  if (Object.keys(salida).length) console.log(JSON.stringify(salida));
}
export function responderAntes(decision) {
  if (decision) console.log(JSON.stringify({ hookSpecificOutput: { hookEventName: 'PreToolUse', permissionDecision: decision[0], permissionDecisionReason: decision[1] } }));
}

if (process.argv[1] && resolve(process.argv[1]).toLowerCase() === fileURLToPath(import.meta.url).toLowerCase()) {
  const [modo, ...args] = process.argv.slice(2);
  const comando = modo === 'antes' ? leerEntrada().tool_input?.command ?? '' : '';
  if (modo === 'antes' && !Object.values(queHace(comando)).some(Boolean)) process.exit(0);
  const repo = new Repo(resolve(dirname(fileURLToPath(import.meta.url)), '..', '..'));
  if (modo === 'inicio') repo.inicio();
  else if (modo === 'antes') responderAntes(repo.antes(comando));
  else if (modo === 'stop') responderStop([repo.stop(leerEntrada().stop_hook_active)]);
  else if (modo === 'probar') process.exitCode = { bien: 0, mal: 1, 'no-se-pudo': 3 }[await repo.probar()];
  else if (modo === 'terminar') process.exitCode = await repo.terminar(args);
  else { console.error('Modos: probar, terminar, inicio, antes, stop'); process.exitCode = 1; }
}
