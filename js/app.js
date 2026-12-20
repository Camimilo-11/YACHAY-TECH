/* Portal Académico – Demo. Navegación por hash, sin backend. */
(function () {
  "use strict";

  var D = window.DEMO;
  var main = document.getElementById("main");
  var tabsEl = document.getElementById("tabs");
  var userArea = document.getElementById("userArea");
  var toastEl = document.getElementById("toast");

  var state = {
    cart: [],
    checklist: "incompletas",
    range: D.checklistRanges[0],
    pageSize: D.pageSizes[0],
    ecStep: 1,
    period: D.periods[0],
    search: null
  };

  /* ---------- Utilidades ---------- */

  function esc(value) {
    return String(value == null ? "" : value).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function href(auth, sec, sub) {
    return "#/" + (auth ? "app" : "pub") + "/" + sec + (sub ? "/" + sub : "");
  }

  function initials(name) {
    return name.split(/\s+/).map(function (p) { return p.charAt(0); }).join("").slice(0, 2).toUpperCase();
  }

  var toastTimer = null;
  function toast(message) {
    toastEl.textContent = message;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove("show"); }, 3200);
  }

  function course(code) {
    return D.report.rows.filter(function (r) { return r.code === code; })[0];
  }

  var ICON = {
    stop: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8.2 2h7.6L22 8.2v7.6L15.8 22H8.2L2 15.8V8.2z" fill="currentColor"/><path d="M8 11h8v2H8z" fill="#fff"/></svg>',
    info: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="currentColor"/><path d="M11 10h2v7h-2zM11 7h2v2h-2z" fill="#fff"/></svg>',
    check: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9.5 16.2 5.3 12l-1.4 1.4 5.6 5.6L20.1 8.4 18.7 7z" fill="currentColor"/></svg>',
    cart: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 18a2 2 0 1 0 0 4 2 2 0 0 0 0-4zm10 0a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM5.2 4l.6 2H21l-2.6 8.2a2 2 0 0 1-1.9 1.4H8.4a2 2 0 0 1-1.9-1.5L3.7 4H2V2h3.1a1 1 0 0 1 1 .7z" fill="currentColor"/></svg>',
    inbox: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2zm0 12h-4a3 3 0 0 1-6 0H5V5h14z" fill="currentColor"/></svg>',
    arrow: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13.2 5.3 19.9 12l-6.7 6.7-1.4-1.4 4.3-4.3H4v-2h12.1l-4.3-4.3z" fill="currentColor"/></svg>',
    print: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3h10v4H7zM5 8h14a2 2 0 0 1 2 2v6h-4v4H7v-4H3v-6a2 2 0 0 1 2-2zm4 7v3h6v-3z" fill="currentColor"/></svg>'
  };

  /* ---------- Mapa del sitio ---------- */

  var SECTIONS = [
    { id: "inicio", label: "Inicio", pub: true, subs: [
      { id: "carrito", label: "Carrito", pub: true, desc: "Secciones que agregaste para inscribirte." },
      { id: "admision", label: "Solicitud de Admisión", pub: true, desc: "Envía una nueva solicitud de admisión." },
      { id: "estado", label: "Estatus de Solicitud de Admisión", desc: "Revisa el estado de tus solicitudes." },
      { id: "verificacion", label: "Lista de Verificación", desc: "Tareas asignadas a tu cuenta." }
    ] },
    { id: "inscripciones", label: "Inscripciones", pub: true, subs: [
      { id: "tradicionales", label: "Cursos Tradicionales", desc: "Inscripción en las secciones del periodo." },
      { id: "continua", label: "Educación Continua", desc: "Inscripción a cursos de educación continua." },
      { id: "plan", label: "Plan Académico", desc: "Tu nivel y programa de estudio." }
    ] },
    { id: "clases", label: "Clases", subs: [
      { id: "horario", label: "Horario", desc: "Secciones del periodo actual." },
      { id: "permisos", label: "Solicitud de Permisos", desc: "Pide autorización para una sección." }
    ] },
    { id: "finanzas", label: "Finanzas", subs: [
      { id: "saldo", label: "Saldo", desc: "Saldo y movimientos de tu cuenta." }
    ] },
    { id: "calificaciones", label: "Calificaciones", subs: [
      { id: "historial", label: "Historial Académico No Oficial", desc: "Calificaciones finales por periodo." },
      { id: "solicitar", label: "Solicitar Historial Académico", desc: "Cómo pedir tu récord académico oficial." },
      { id: "reporte", label: "Reporte de Calificaciones", desc: "Notas del periodo y promedio (PGA)." }
    ] },
    { id: "buscar", label: "Buscar", pub: true, subs: [
      { id: "secciones", label: "Búsqueda de Sección", pub: true, desc: "Busca cursos por código o nombre." }
    ] },
    { id: "perfil", label: "Mi Perfil", subs: [
      { id: "cuenta", label: "Datos de Cuenta", desc: "Usuario y tipo de acceso." },
      { id: "personales", label: "Datos Personales", desc: "Nombre, nivel y programa." },
      { id: "etnico", label: "Grupo y Subgrupo Étnico", desc: "Autoidentificación." },
      { id: "direcciones", label: "Direcciones", desc: "Direcciones registradas." },
      { id: "telefonos", label: "Teléfonos", desc: "Teléfonos registrados." },
      { id: "compartir", label: "Compartir Acceso", desc: "Permite que otra persona vea tu información." }
    ] }
  ];

  function findSection(id) {
    return SECTIONS.filter(function (s) { return s.id === id; })[0];
  }

  function parseRoute() {
    var parts = location.hash.replace(/^#\/?/, "").split("/").filter(Boolean);
    if (parts[0] === "app") return { auth: true, sec: parts[1] || "inicio", sub: parts[2] || "" };
    if (parts[0] === "pub") return { auth: false, sec: parts[1] || "inicio", sub: parts[2] || "" };
    return { auth: false, sec: "inicio", sub: "" };
  }

  /* ---------- Piezas reutilizables ---------- */

  function emptyState(message, extra) {
    return '<div class="empty">' + ICON.inbox + "<p>" + message + "</p>" + (extra || "") + "</div>";
  }

  function cardGrid(r, sec) {
    var subs = sec.subs.filter(function (x) { return r.auth || x.pub; });
    return '<ul class="card-grid">' + subs.map(function (x) {
      return '<li><a class="link-card" href="' + href(r.auth, sec.id, x.id) + '"><span class="link-card-title">' +
        esc(x.label) + "</span><span class=\"link-card-desc\">" + esc(x.desc || "") + "</span>" + ICON.arrow + "</a></li>";
    }).join("") + "</ul>";
  }

  function periodForm(label) {
    return '<form class="inline-form" data-form="period"><label>' + esc(label || "Periodo") +
      ' <select name="period">' + D.periods.map(function (p) {
        return "<option" + (p === state.period ? " selected" : "") + ">" + esc(p) + "</option>";
      }).join("") + '</select></label><button class="btn btn-secondary" type="submit">Enviar</button></form>';
  }

  function holdsAlert(compact) {
    var items = D.holds.map(function (h) {
      return '<li><time>' + esc(h.date) + "</time> – " + esc(h.name) + ' <span class="tag tag-danger">' + esc(h.effect) + "</span></li>";
    }).join("");
    return '<div class="alert alert-danger" role="alert">' + ICON.stop + "<div><strong>La cuenta está en Lista de Suspensión.</strong>" +
      (compact ? "" : '<ul class="holds">' + items + "</ul>") +
      "<p>Su cuenta está en la Lista de Suspensión. No podrá inscribirse hasta que se resuelva esta situación.</p></div></div>";
  }

  function linkList(r, links) {
    return '<ul class="link-list">' + links.map(function (l) {
      return '<li><a href="' + href(r.auth, l[0], l[1]) + '">' + ICON.arrow + esc(l[2]) + "</a></li>";
    }).join("") + "</ul>";
  }

  function cartTable(r) {
    var rows = state.cart.map(course).filter(Boolean);
    return '<div class="table-wrap"><table><caption class="sr-only">Secciones en el carrito</caption><thead><tr>' +
      "<th>Curso</th><th>Nombre</th><th>Sección</th><th class=\"num\">Créditos</th><th><span class=\"sr-only\">Acción</span></th></tr></thead><tbody>" +
      rows.map(function (c) {
        return "<tr><td>" + esc(c.code) + " " + esc(c.type) + "</td><td>" + esc(c.name) + "</td><td>" + esc(c.section) +
          '</td><td class="num">' + esc(c.credits) + '</td><td class="num"><button class="btn btn-ghost btn-sm" data-action="remove" data-code="' +
          esc(c.code) + '">Quitar</button></td></tr>';
      }).join("") + "</tbody></table></div>";
  }

  /* ---------- Páginas ---------- */

  var PAGES = {};

  PAGES["inicio/"] = function (r) {
    if (!r.auth) return { full: true, html: welcomePage() };
    var s = D.student, t = D.report.totals;
    var cartCount = state.cart.length;
    return { html:
      '<h1>Hola, ' + esc(s.user) + "</h1>" +
      '<p class="lead">Resumen de tu cuenta con los datos de ejemplo.</p>' +
      '<div class="alert alert-danger" role="alert">' + ICON.stop + "<div><strong>Tu cuenta está en la Lista de Suspensión.</strong><p>" +
        D.holds.length + " retenciones activas desde el " + esc(D.holds[0].date) + '. <a href="' + href(true, "inscripciones", "tradicionales") +
        '">Ver detalle</a></p></div></div>' +
      '<div class="stats">' +
        '<a class="stat" href="' + href(true, "calificaciones", "reporte") + '"><span class="stat-label">PGA del periodo</span><span class="stat-value">' + esc(t.gpaPeriod) + '</span><span class="stat-foot">' + esc(D.report.period) + "</span></a>" +
        '<a class="stat" href="' + href(true, "calificaciones", "historial") + '"><span class="stat-label">PGA total</span><span class="stat-value">' + esc(t.gpaTotal) + '</span><span class="stat-foot">Acumulado</span></a>' +
        '<a class="stat" href="' + href(true, "inscripciones", "plan") + '"><span class="stat-label">Plan académico</span><span class="stat-value stat-text">' + esc(s.level) + '</span><span class="stat-foot">' + esc(s.program) + "</span></a>" +
        '<a class="stat" href="' + href(true, "inicio", "carrito") + '"><span class="stat-label">Carrito</span><span class="stat-value">' + cartCount + '</span><span class="stat-foot">' + (cartCount === 1 ? "sección" : "secciones") + "</span></a>" +
      "</div>" +
      "<h2>Accesos rápidos</h2>" + cardGrid(r, findSection("inicio"))
    };
  };

  function welcomePage() {
    var s = D.student;
    return '<div class="welcome">' +
      '<section class="hero">' +
        '<p class="eyebrow">Portal estudiantil · demo</p>' +
        "<h1>Tu vida académica, en un solo lugar.</h1>" +
        '<p class="lead">Inscripciones, horario, calificaciones y perfil. Esta demo usa datos de ejemplo y no se conecta a ningún sistema.</p>' +
        '<div class="hero-links">' +
          '<a class="btn btn-secondary" href="' + href(false, "buscar") + '">Buscar Cursos</a>' +
          '<a class="btn btn-secondary" href="' + href(false, "inscripciones") + '">Inscripciones</a>' +
        "</div>" +
      "</section>" +
      '<section class="card login-card" aria-labelledby="accesoTitulo">' +
        '<h2 id="accesoTitulo">Acceso de demostración</h2>' +
        '<p class="muted">Entrarás con el usuario de ejemplo:</p>' +
        '<div class="demo-user"><span class="avatar avatar-lg" aria-hidden="true">' + esc(initials(s.name)) + "</span><div><strong>" + esc(s.user) +
          "</strong><span>" + esc(s.role) + " · " + esc(s.level) + "</span></div></div>" +
        '<a class="btn btn-primary btn-block" href="' + href(true, "inicio") + '">Entrar como demo</a>' +
        '<p class="fine">Sin contraseña. No se envía ni se guarda ningún dato.</p>' +
      "</section>" +
    "</div>" +
    '<section class="pub-panel" aria-labelledby="alumnosTitulo">' +
      '<h2 id="alumnosTitulo">Alumnos</h2>' +
      '<ul class="card-grid">' +
        pubCard(href(false, "buscar", "secciones"), "Buscar Cursos", "Consulta las secciones disponibles.") +
        pubCard(href(false, "inscripciones"), "Inscripciones", "Inscríbete en el periodo.") +
        pubCard(href(false, "inicio", "carrito"), "Carrito", "Secciones guardadas para inscribirte.") +
        pubCard(href(false, "inicio", "admision"), "Solicitud de Admisión", "Postula a un programa.") +
      "</ul>" +
    "</section>";
  }

  function pubCard(link, title, desc) {
    return '<li><a class="link-card" href="' + link + '"><span class="link-card-title">' + esc(title) +
      '</span><span class="link-card-desc">' + esc(desc) + "</span>" + ICON.arrow + "</a></li>";
  }

  PAGES["inicio/carrito"] = function (r) {
    var body = "<h1>Carrito</h1>";
    if (!state.cart.length) {
      body += emptyState("Su carrito está vacío.", '<p><a href="' + href(r.auth, "buscar", "secciones") + '">Buscar Cursos</a> para agregar al carrito.</p>');
    } else {
      body += cartTable(r);
      body += r.auth
        ? '<p class="muted">Para inscribirte ve a <a href="' + href(true, "inscripciones", "tradicionales") + '">Cursos Tradicionales</a>.</p>'
        : '<p class="muted">Para inscribirte <a href="' + href(true, "inicio", "carrito") + '">entra como demo</a>.</p>';
    }
    return { html: body };
  };

  PAGES["inicio/admision"] = function () {
    return { html: "<h1>Solicitud de Admisión</h1>" +
      '<div class="alert alert-info">' + ICON.info + "<div><p>En este momento, no estamos aceptando solicitudes de admisión. Intente más tarde.</p></div></div>" };
  };

  PAGES["inicio/estado"] = function () {
    return { html: "<h1>Estatus de Solicitud de Admisión</h1>" +
      '<p class="lead">Enseguida se muestran los últimos datos de sus solicitudes de admisión.</p>' +
      emptyState("No hay solicitudes para usted en el historial.") };
  };

  PAGES["inicio/verificacion"] = function () {
    var tabs = [["incompletas", "Incompletas"], ["completas", "Completas"], ["rechazadas", "Rechazadas"], ["anuladas", "Anuladas"]];
    var current = tabs.filter(function (t) { return t[0] === state.checklist; })[0];
    var opts = function (list, selected) {
      return list.map(function (o) { return "<option" + (o === selected ? " selected" : "") + ">" + esc(o) + "</option>"; }).join("");
    };
    return { html:
      "<h1>Lista de Verificación – Tareas " + esc(current[1]) + "</h1>" +
      '<div class="split">' +
        '<aside class="panel" aria-label="Filtros de tareas">' +
          '<h2 class="panel-title">Tareas</h2>' +
          '<ul class="seg-list">' + tabs.map(function (t) {
            return '<li><button type="button" data-action="checklist" data-tab="' + t[0] + '"' +
              (t[0] === state.checklist ? ' aria-pressed="true" class="active"' : ' aria-pressed="false"') + ">" + t[1] + "</button></li>";
          }).join("") + "</ul>" +
          '<h2 class="panel-title">Opciones</h2>' +
          '<form class="stack-form" data-form="range"><label>Desplegar Tareas de <select name="range">' + opts(D.checklistRanges, state.range) +
            '</select></label><button class="btn btn-secondary btn-sm" type="submit">Ver</button></form>' +
          '<form class="stack-form" data-form="size"><label>Resultados Por Página <select name="size">' + opts(D.pageSizes, state.pageSize) +
            '</select></label><button class="btn btn-secondary btn-sm" type="submit">Mostrar</button></form>' +
          '<h2 class="panel-title">Leyenda</h2>' +
          '<p class="legend"><span class="req-dot" aria-hidden="true"></span> Requerido</p>' +
        "</aside>" +
        "<div>" +
          '<div class="table-wrap"><table><caption class="sr-only">Tareas ' + esc(current[1].toLowerCase()) + "</caption><thead><tr>" +
            '<th><span class="req-dot" title="Requerido"></span><span class="sr-only">Requerido</span></th><th>Tarea</th><th>Asignada</th><th>Vence</th><th>Estado</th></tr></thead>' +
            '<tbody><tr><td colspan="5" class="empty-row">No hay tareas ' + esc(current[1].toLowerCase()) + " · " + esc(state.range) +
            " · " + esc(state.pageSize) + " por página</td></tr></tbody></table></div>" +
          '<details class="actions-preview"><summary>Formularios de acción sobre una tarea</summary>' +
            '<div class="form-grid">' +
              '<form class="card demo-form"><h3>Completar Acción</h3>' +
                '<label>Terminado Por<span class="input-group"><input type="text" name="by" value="' + esc(D.student.user) + '" autocomplete="off"><button class="btn btn-secondary btn-sm" type="button" data-action="noop">Buscar</button></span></label>' +
                '<div class="row-2"><label>Fecha de Término<input type="text" name="date" placeholder="dd/MM/yyyy" inputmode="numeric" pattern="\\d{2}/\\d{2}/\\d{4}"></label>' +
                '<label>Hora<input type="text" name="time" placeholder="H:mm" inputmode="numeric" pattern="\\d{1,2}:\\d{2}"></label></div>' +
                '<div class="btn-row"><button class="btn btn-primary" type="submit">Guardar</button><button class="btn btn-ghost" type="reset">Anular</button></div></form>' +
              '<form class="card demo-form"><h3>Anular Acción</h3>' +
                '<label>Razón<select name="reason"><option>Disposición de Autor</option></select></label>' +
                '<div class="btn-row"><button class="btn btn-primary" type="submit">Guardar</button><button class="btn btn-ghost" type="reset">Anular</button></div></form>' +
              '<form class="card demo-form"><h3>Rechazar Acción</h3>' +
                '<label>Razón<select name="reason"><option>Disposición de Autor</option></select></label>' +
                '<div class="btn-row"><button class="btn btn-primary" type="submit">Guardar</button><button class="btn btn-ghost" type="reset">Anular</button></div></form>' +
            "</div></details>" +
        "</div>" +
      "</div>" };
  };

  PAGES["inscripciones/"] = function (r) {
    var intro = '<h1>Inscripciones</h1><p class="lead">Inscríbete en cursos tradicionales o de educación continua y revisa tu plan académico.</p>';
    if (!r.auth) {
      return { html: intro + '<div class="card cta">' + ICON.info + '<div><p>Para inscribirte necesitas entrar a tu cuenta.</p>' +
        '<a class="btn btn-primary" href="' + href(true, "inscripciones") + '">Entrar como demo</a></div></div>' };
    }
    return { html: intro + cardGrid(r, findSection("inscripciones")) };
  };

  PAGES["inscripciones/tradicionales"] = function (r) {
    var n = state.cart.length;
    return { html: "<h1>Cursos Tradicionales</h1>" + holdsAlert(false) +
      '<div class="card cart-summary">' + ICON.cart + "<div><strong>" + n + (n === 1 ? " sección" : " secciones") + ' en el carrito</strong>' +
        '<p class="muted" id="bloqueo">La inscripción está bloqueada mientras la cuenta esté en Lista de Suspensión.</p></div>' +
        '<button class="btn btn-primary" type="button" disabled aria-describedby="bloqueo">Inscribirme</button></div>' +
      "<h2>Enlaces</h2>" + linkList(r, [["buscar", "secciones", "Búsqueda de Sección"], ["inscripciones", "plan", "Plan Académico"], ["clases", "horario", "Ver Horario"]]) };
  };

  PAGES["inscripciones/continua"] = function (r) {
    var steps = ["Identifíquese", "Revise Horario", "Terminado", "Completado"];
    var stepper = '<ol class="stepper">' + steps.map(function (s, i) {
      var cls = i < state.ecStep ? "done" : (i === state.ecStep ? "current" : "");
      return '<li class="' + cls + '"' + (i === state.ecStep ? ' aria-current="step"' : "") + '><span class="step-dot">' +
        (i < state.ecStep ? ICON.check : (i + 1)) + '</span><span class="step-label">' + esc(s) + "</span></li>";
    }).join("") + "</ol>";

    var body;
    if (state.ecStep === 1) {
      body = "<h2>Cursos por Agregar</h2>" + (state.cart.length ? cartTable(r) :
        emptyState("Su carrito está vacío.", '<p><a href="' + href(true, "buscar", "secciones") + '">Buscar Cursos</a> para agregar al carrito.</p>'));
    } else {
      body = "<h2>Terminado</h2>" + cartTable(r) + holdsAlert(true);
    }
    var nextDisabled = state.ecStep >= 2 ? " disabled" : "";
    return { html: "<h1>Educación Continua</h1>" + stepper + body +
      '<div class="btn-row btn-row-end">' +
        '<button class="btn btn-ghost" type="button" data-action="ec-prev"' + (state.ecStep <= 1 ? " disabled" : "") + ">Anterior</button>" +
        '<button class="btn btn-primary" type="button" data-action="ec-next"' + nextDisabled + ">Siguiente</button>" +
      "</div>" };
  };

  PAGES["inscripciones/plan"] = function (r) {
    var s = D.student;
    return { html: "<h1>Plan Académico</h1>" +
      '<div class="card plan-card"><p class="eyebrow">' + esc(s.level) + '</p><p class="plan-name">' + esc(s.program) + "</p></div>" +
      "<h2>Enlaces</h2>" + linkList(r, [["inscripciones", "tradicionales", "Inscripción"], ["buscar", "secciones", "Búsqueda de Sección"]]) };
  };

  PAGES["clases/"] = function (r) {
    return { html: '<h1>Clases</h1><p class="lead">Consulta tu horario y gestiona solicitudes de permiso para tus secciones.</p>' +
      cardGrid(r, findSection("clases")) };
  };

  PAGES["clases/horario"] = function () {
    var rows = D.report.rows;
    return { html: "<h1>Horario</h1>" + periodForm() +
      '<div class="table-wrap"><table><caption>Secciones · ' + esc(state.period) + "</caption><thead><tr>" +
      '<th>Sesión</th><th>Curso</th><th>Nombre</th><th>Sección</th><th class="num">Créditos</th></tr></thead><tbody>' +
      rows.map(function (c) {
        return "<tr><td>" + esc(c.session) + "</td><td>" + esc(c.code) + " " + esc(c.type) + "</td><td>" + esc(c.name) + "</td><td>" +
          esc(c.section) + '</td><td class="num">' + esc(c.credits) + "</td></tr>";
      }).join("") + "</tbody></table></div>" +
      '<p class="muted">Días, horas y aulas no forman parte de los datos de ejemplo.</p>' };
  };

  PAGES["clases/permisos"] = function () {
    return { html: "<h1>Solicitud de Permisos</h1>" +
      emptyState("No tiene solicitudes de permiso.") +
      '<form class="card demo-form narrow"><h2>Nueva solicitud</h2>' +
        '<label>Sección<select name="section">' + D.report.rows.map(function (c) {
          return "<option>" + esc(c.code) + " · " + esc(c.name) + " (" + esc(c.section) + ")</option>";
        }).join("") + "</select></label>" +
        '<label>Motivo<textarea name="reason" rows="3"></textarea></label>' +
        '<div class="btn-row"><button class="btn btn-primary" type="submit">Enviar solicitud</button><button class="btn btn-ghost" type="reset">Limpiar</button></div>' +
      "</form>" };
  };

  PAGES["finanzas/"] = function (r) {
    return { html: '<h1>Finanzas</h1><p class="lead">Puede consultar el saldo de su cuenta, detalles de ayuda financiera o su estado de cuenta de facturación.</p>' +
      cardGrid(r, findSection("finanzas")) };
  };

  PAGES["finanzas/saldo"] = function () {
    return { html: "<h1>Saldo</h1>" + periodForm("Ver por periodo") +
      emptyState("No hay movimientos de cuenta en los datos de ejemplo.") };
  };

  PAGES["calificaciones/"] = function (r) {
    return { html: '<h1>Calificaciones</h1><p class="lead">Consulte su historial académico no oficial, solicite el oficial o revise el reporte de calificaciones por periodo.</p>' +
      cardGrid(r, findSection("calificaciones")) };
  };

  PAGES["calificaciones/historial"] = function () {
    var s = D.student, rep = D.report;
    return { html: "<h1>Historial Académico No Oficial</h1>" +
      '<div class="alert alert-info">' + ICON.info + "<div><p>Documento informativo, sin validez oficial.</p></div></div>" +
      '<dl class="facts">' +
        "<div><dt>Alumno</dt><dd>" + esc(s.name) + " (" + esc(s.user) + ")</dd></div>" +
        "<div><dt>Nivel</dt><dd>" + esc(s.level) + "</dd></div>" +
        "<div><dt>Programa</dt><dd>" + esc(s.program) + "</dd></div>" +
      "</dl>" +
      "<h2>" + esc(rep.period) + "</h2>" +
      '<div class="table-wrap"><table><caption class="sr-only">Calificaciones finales ' + esc(rep.period) + "</caption><thead><tr>" +
        '<th>Curso</th><th>Nombre</th><th class="num">Créditos</th><th class="num">Final</th></tr></thead><tbody>' +
        rep.rows.map(function (c) {
          return "<tr><td>" + esc(c.code) + "</td><td>" + esc(c.name) + '</td><td class="num">' + esc(c.credits) + '</td><td class="num"><strong>' + esc(c.final) + "</strong></td></tr>";
        }).join("") + "</tbody></table></div>" +
      '<dl class="facts facts-row">' +
        "<div><dt>Créditos obtenidos</dt><dd>" + esc(rep.totals.earned) + "</dd></div>" +
        "<div><dt>PGA del periodo</dt><dd>" + esc(rep.totals.gpaPeriod) + "</dd></div>" +
        "<div><dt>PGA acumulado</dt><dd>" + esc(rep.totals.gpaTotal) + "</dd></div>" +
      "</dl>" };
  };

  PAGES["calificaciones/solicitar"] = function () {
    return { html: "<h1>Solicitar Historial Académico</h1>" +
      '<div class="alert alert-info">' + ICON.info + "<div><p>Para solicitar su récord académico oficial, escriba a la oficina de certificaciones de su universidad.</p></div></div>" };
  };

  PAGES["calificaciones/reporte"] = function () {
    var rep = D.report, t = rep.totals;
    var dash = function (v) { return v ? esc(v) : "—"; };
    return { html: "<h1>Reporte de Calificaciones</h1>" +
      '<div class="toolbar no-print">' + periodForm() +
        '<button class="btn btn-ghost" type="button" data-action="print">' + ICON.print + "Imprimir Reporte</button></div>" +
      '<article class="report card">' +
        "<h2>Reporte de Calificaciones - " + esc(state.period) + "</h2>" +
        '<p class="muted">' + esc(D.student.name) + " · " + esc(D.student.user) + " · Serie " + esc(rep.serie) + "</p>" +
        '<div class="table-wrap"><table class="grades"><caption class="sr-only">Calificaciones ' + esc(state.period) + "</caption><thead><tr>" +
          '<th>Sesión</th><th>Curso</th><th>Nombre</th><th>Sección</th><th class="num">Créditos</th><th class="num">Puntos</th><th class="num">Proyectada</th><th class="num">Final</th></tr></thead><tbody>' +
          rep.rows.map(function (c) {
            return '<tr><td data-label="Sesión">' + esc(c.session) + '</td><td data-label="Curso" class="nowrap"><span>' + esc(c.code) + ' <span class="sub">' + esc(c.type) +
              '</span></span></td><td data-label="Nombre">' + esc(c.name) + '</td><td data-label="Sección">' + esc(c.section) +
              '</td><td data-label="Créditos" class="num">' + esc(c.credits) + '</td><td data-label="Puntos" class="num">' + esc(c.points) +
              '</td><td data-label="Proyectada" class="num">' + esc(c.projected) +
              '</td><td data-label="Final" class="num"><strong>' + esc(c.final) + "</strong></td></tr>";
          }).join("") + "</tbody></table></div>" +
        '<dl class="facts facts-row totals-facts">' +
          "<div><dt>Créditos Intentados</dt><dd>" + esc(t.attempted) + "</dd></div>" +
          "<div><dt>Créditos Obtenidos</dt><dd>" + esc(t.earned) + "</dd></div>" +
          "<div><dt>PGA del Periodo</dt><dd>" + esc(t.gpaPeriod) + "</dd></div>" +
          "<div><dt>PGA Total</dt><dd>" + esc(t.gpaTotal) + "</dd></div>" +
          "<div><dt>Otorgamientos</dt><dd>" + dash(t.awardsPeriod) + "</dd></div>" +
        "</dl>" +
      "</article>" };
  };

  PAGES["buscar/"] = function (r) { return PAGES["buscar/secciones"](r); };

  PAGES["buscar/secciones"] = function (r) {
    var results = "";
    if (state.search !== null) {
      var q = state.search.trim().toLowerCase();
      var found = D.report.rows.filter(function (c) {
        return !q || (c.code + " " + c.name + " " + c.section).toLowerCase().indexOf(q) !== -1;
      });
      results = found.length
        ? '<p class="muted" role="status">' + found.length + (found.length === 1 ? " sección encontrada" : " secciones encontradas") + ".</p>" +
          '<div class="table-wrap"><table><caption class="sr-only">Resultados de búsqueda</caption><thead><tr>' +
          '<th>Curso</th><th>Nombre</th><th>Sección</th><th>Sesión</th><th class="num">Créditos</th><th><span class="sr-only">Acción</span></th></tr></thead><tbody>' +
          found.map(function (c) {
            var inCart = state.cart.indexOf(c.code) !== -1;
            return "<tr><td>" + esc(c.code) + " " + esc(c.type) + "</td><td>" + esc(c.name) + "</td><td>" + esc(c.section) + "</td><td>" + esc(c.session) +
              '</td><td class="num">' + esc(c.credits) + '</td><td class="num">' + (inCart
                ? '<span class="tag tag-ok">En el carrito</span>'
                : '<button class="btn btn-secondary btn-sm" type="button" data-action="add" data-code="' + esc(c.code) + '">Agregar al carrito</button>') + "</td></tr>";
          }).join("") + "</tbody></table></div>"
        : emptyState("No se encontraron secciones para «" + esc(state.search) + "».");
    }
    return { html: "<h1>Búsqueda de Sección</h1>" +
      '<form class="card search-form" data-form="search" role="search">' +
        '<label>Palabra clave<input type="search" name="q" placeholder="Código o nombre, p. ej. ECMC1020 o redes" value="' + esc(state.search || "") + '"></label>' +
        '<label>Periodo<select name="period">' + D.periods.map(function (p) { return "<option>" + esc(p) + "</option>"; }).join("") + "</select></label>" +
        '<label>Sesión<select name="session"><option>ÚNICA</option></select></label>' +
        '<div class="btn-row"><button class="btn btn-primary" type="submit">Buscar</button><button class="btn btn-ghost" type="button" data-action="search-clear">Limpiar</button></div>' +
      "</form>" + results };
  };

  PAGES["perfil/"] = function (r) {
    return { html: '<h1>Mi Perfil</h1><p class="lead">Consulte y actualice su información personal.</p>' + cardGrid(r, findSection("perfil")) };
  };

  PAGES["perfil/cuenta"] = function () {
    var s = D.student;
    return { html: "<h1>Datos de Cuenta</h1>" +
      '<dl class="facts">' +
        "<div><dt>Usuario</dt><dd>" + esc(s.user) + "</dd></div>" +
        "<div><dt>Tipo de cuenta</dt><dd>" + esc(s.role) + "</dd></div>" +
        "<div><dt>Acceso</dt><dd>Demostración, sin contraseña</dd></div>" +
      "</dl>" };
  };

  PAGES["perfil/personales"] = function () {
    var s = D.student;
    return { html: "<h1>Datos Personales</h1>" +
      '<dl class="facts">' +
        "<div><dt>Nombre</dt><dd>" + esc(s.name) + "</dd></div>" +
        "<div><dt>Nivel</dt><dd>" + esc(s.level) + "</dd></div>" +
        "<div><dt>Programa</dt><dd>" + esc(s.program) + "</dd></div>" +
      "</dl>" };
  };

  PAGES["perfil/etnico"] = function () {
    return { html: "<h1>Grupo y Subgrupo Étnico</h1>" +
      emptyState("Sin información registrada en los datos de ejemplo.", '<button class="btn btn-secondary" type="button" data-action="noop">Actualizar</button>') };
  };

  PAGES["perfil/direcciones"] = function () {
    return { html: "<h1>Direcciones</h1>" +
      emptyState("No hay direcciones registradas.", '<button class="btn btn-secondary" type="button" data-action="noop">Agregar dirección</button>') };
  };

  PAGES["perfil/telefonos"] = function () {
    return { html: "<h1>Teléfonos</h1>" +
      emptyState("No hay teléfonos registrados.", '<button class="btn btn-secondary" type="button" data-action="noop">Agregar teléfono</button>') };
  };

  PAGES["perfil/compartir"] = function () {
    return { html: "<h1>Compartir Acceso</h1>" +
      '<p class="lead">Permita que otra persona consulte parte de su información.</p>' +
      '<form class="card demo-form narrow">' +
        '<label>Nombre<input type="text" name="name" autocomplete="off"></label>' +
        '<label>Correo electrónico<input type="email" name="email" autocomplete="off"></label>' +
        '<fieldset><legend>Puede ver</legend>' +
          '<label class="check"><input type="checkbox" name="p" value="calificaciones"> Calificaciones</label>' +
          '<label class="check"><input type="checkbox" name="p" value="horario"> Horario</label>' +
          '<label class="check"><input type="checkbox" name="p" value="finanzas"> Finanzas</label>' +
        "</fieldset>" +
        '<div class="btn-row"><button class="btn btn-primary" type="submit">Compartir</button><button class="btn btn-ghost" type="reset">Limpiar</button></div>' +
      "</form>" };
  };

  /* ---------- Marco: pestañas, usuario, diseño ---------- */

  function renderChrome(r) {
    var visible = SECTIONS.filter(function (s) { return r.auth || s.pub; });
    tabsEl.innerHTML = visible.map(function (s) {
      var current = s.id === r.sec;
      return '<li><a href="' + href(r.auth, s.id) + '"' + (current ? ' aria-current="page"' : "") + ">" + esc(s.label) + "</a></li>";
    }).join("");

    var n = state.cart.length;
    var cartLink = '<a class="cart-link" href="' + href(r.auth, "inicio", "carrito") + '">' + ICON.cart + "Carrito" +
      (n ? ' <span class="count">' + n + "</span>" : "") + "</a>";
    userArea.innerHTML = r.auth
      ? cartLink + '<span class="user-chip"><span class="avatar" aria-hidden="true">' + esc(initials(D.student.name)) +
        '</span><span>Bienvenido <strong>' + esc(D.student.user) + "</strong></span></span>" +
        '<button class="btn btn-ghost btn-sm" type="button" data-action="logout">Cerrar sesión</button>'
      : cartLink + '<a class="btn btn-primary btn-sm" href="' + href(true, "inicio") + '">Entrar como demo</a>';
  }

  function layout(r, sec, sub, body) {
    var subs = sec.subs.filter(function (x) { return r.auth || x.pub; });
    var subnav = subs.length
      ? '<aside class="subnav" aria-label="' + esc(sec.label) + '"><p class="subnav-title"><a href="' + href(r.auth, sec.id) + '"' +
        (!sub ? ' aria-current="page"' : "") + ">" + esc(sec.label) + "</a></p><ul>" +
        subs.map(function (x) {
          return '<li><a href="' + href(r.auth, sec.id, x.id) + '"' + (sub && sub.id === x.id ? ' aria-current="page"' : "") + ">" + esc(x.label) + "</a></li>";
        }).join("") + "</ul></aside>"
      : "";
    var crumbs = '<nav class="crumbs" aria-label="Ruta"><a href="' + href(r.auth, sec.id) + '">' + esc(sec.label) + "</a>" +
      (sub ? ' <span aria-hidden="true">›</span> <span>' + esc(sub.label) + "</span>" : "") + "</nav>";
    return '<div class="section' + (subs.length ? "" : " no-subnav") + '">' + subnav + '<section class="content">' + crumbs + body + "</section></div>";
  }

  function notFound(r) {
    var sec = findSection(r.sec);
    if (sec && !r.auth) {
      return '<div class="card cta">' + ICON.info + "<div><h1>" + esc(sec.label) + "</h1><p>Esta sección requiere entrar a la cuenta.</p>" +
        '<a class="btn btn-primary" href="' + href(true, r.sec, r.sub) + '">Entrar como demo</a></div></div>';
    }
    return '<div class="card cta">' + ICON.info + '<div><h1>Página no encontrada</h1><p>La dirección no existe en esta demo.</p>' +
      '<a class="btn btn-primary" href="#/">Ir al inicio</a></div></div>';
  }

  function render(keepScroll) {
    var r = parseRoute();
    var sec = SECTIONS.filter(function (s) { return s.id === r.sec && (r.auth || s.pub); })[0];
    var sub = sec && r.sub ? sec.subs.filter(function (x) { return x.id === r.sub && (r.auth || x.pub); })[0] : null;
    renderChrome(r);

    var title = "Portal Académico – Demo";
    if (!sec || (r.sub && !sub)) {
      main.innerHTML = notFound(r);
    } else {
      var key = sec.id + "/" + (sub ? sub.id : "");
      var page = PAGES[key](r);
      main.innerHTML = page.full ? page.html : layout(r, sec, sub, page.html);
      if (!(sec.id === "inicio" && !sub && !r.auth)) title = (sub ? sub.label : sec.label) + " · " + title;
    }
    document.title = title;

    if (!keepScroll) {
      window.scrollTo(0, 0);
      main.focus({ preventScroll: true });
    }
  }

  /* ---------- Eventos ---------- */

  document.addEventListener("click", function (e) {
    var el = e.target.closest("[data-action]");
    if (!el) return;
    var action = el.getAttribute("data-action");
    var code = el.getAttribute("data-code");

    if (action === "add") {
      if (state.cart.indexOf(code) === -1) state.cart.push(code);
      toast(code + " agregado al carrito.");
      render(true);
    } else if (action === "remove") {
      state.cart = state.cart.filter(function (c) { return c !== code; });
      if (!state.cart.length) state.ecStep = 1;
      toast(code + " quitado del carrito.");
      render(true);
    } else if (action === "checklist") {
      state.checklist = el.getAttribute("data-tab");
      render(true);
    } else if (action === "ec-next") {
      if (!state.cart.length) {
        toast("Agregue cursos al carrito desde Búsqueda de Sección para continuar.");
      } else {
        state.ecStep = 2;
        render(true);
      }
    } else if (action === "ec-prev") {
      state.ecStep = Math.max(1, state.ecStep - 1);
      render(true);
    } else if (action === "search-clear") {
      state.search = null;
      render(true);
    } else if (action === "print") {
      window.print();
    } else if (action === "logout") {
      state.cart = [];
      state.ecStep = 1;
      state.search = null;
      location.hash = "#/";
      toast("Sesión de demo cerrada.");
    } else if (action === "noop") {
      toast("Demo: esta acción no está disponible.");
    }
  });

  document.addEventListener("submit", function (e) {
    var form = e.target;
    e.preventDefault();
    var kind = form.getAttribute("data-form");
    if (kind === "search") {
      state.search = form.elements.q.value;
      render(true);
    } else if (kind === "period") {
      state.period = form.elements.period.value;
      render(true);
      toast("Periodo " + state.period + ".");
    } else if (kind === "range") {
      state.range = form.elements.range.value;
      render(true);
    } else if (kind === "size") {
      state.pageSize = form.elements.size.value;
      render(true);
    } else {
      form.reset();
      toast("Demo: no se envió ni se guardó ningún dato.");
    }
  });

  window.addEventListener("hashchange", function () { render(false); });
  render(true);
})();
