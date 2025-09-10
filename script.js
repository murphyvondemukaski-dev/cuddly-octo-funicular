// Inicialización básica sin dependencias
document.addEventListener('DOMContentLoaded', function onReady() {
  setCurrentYear();
  setupMobileMenu();
  initGallerySlider();
  buildCalendar(sampleEvents);
});

// Funciones vacías para futuras interacciones
function handleFormSubmit(event) {
  // Por implementar: validación y envío del formulario
}

function loadNews() {
  // Por implementar: carga dinámica de noticias
}

function initGallery() {
  // Por implementar: visor de imágenes, filtros, etc.
}

// Comportamiento mínimo para accesibilidad/UX
function setupMobileMenu() {
  var toggleButton = document.getElementById('btn-menu');
  var menu = document.getElementById('menu-principal');
  if (!toggleButton || !menu) return;

  toggleButton.addEventListener('click', function onToggle() {
    var isOpen = menu.classList.toggle('is-open');
    toggleButton.setAttribute('aria-expanded', String(isOpen));
    toggleButton.setAttribute('aria-label', isOpen ? 'Cerrar menú' : 'Abrir menú');
  });

  // Cerrar al seleccionar un enlace del menú
  menu.addEventListener('click', function onClick(e) {
    var target = e.target;
    if (target && target.tagName === 'A') {
      menu.classList.remove('is-open');
      toggleButton.setAttribute('aria-expanded', 'false');
      toggleButton.setAttribute('aria-label', 'Abrir menú');
    }
  });

  // Cerrar con tecla ESC
  document.addEventListener('keydown', function onKey(e) {
    if (e.key === 'Escape' && menu.classList.contains('is-open')) {
      menu.classList.remove('is-open');
      toggleButton.setAttribute('aria-expanded', 'false');
      toggleButton.setAttribute('aria-label', 'Abrir menú');
      toggleButton.focus();
    }
  });
}

function setCurrentYear() {
  var yearSpan = document.getElementById('anio-actual');
  if (yearSpan) {
    yearSpan.textContent = String(new Date().getFullYear());
  }
}

// -----------------------------
// Slider automático de galería
// -----------------------------
var sliderState = {
  enabled: false,
  currentIndex: 0,
  intervalId: null,
  items: []
};

function initGallerySlider() {
  var gallerySection = document.getElementById('galeria');
  if (!gallerySection) return;
  var items = gallerySection.querySelectorAll('.gallery-grid .gallery-item');
  if (!items || items.length === 0) return;
  sliderState.items = Array.prototype.slice.call(items);

  function enableSlider() {
    if (sliderState.enabled) return;
    sliderState.enabled = true;
    sliderState.currentIndex = 0;
    // Mostrar solo el primer elemento
    sliderState.items.forEach(function (el, idx) {
      el.style.display = idx === 0 ? 'block' : 'none';
      el.setAttribute('aria-hidden', idx === 0 ? 'false' : 'true');
    });
    startAutoSlide();
  }

  function disableSlider() {
    if (!sliderState.enabled) return;
    sliderState.enabled = false;
    stopAutoSlide();
    // Restaurar grid por defecto
    sliderState.items.forEach(function (el) {
      el.style.display = '';
      el.removeAttribute('aria-hidden');
    });
  }

  function startAutoSlide() {
    stopAutoSlide();
    sliderState.intervalId = setInterval(nextSlide, 4000);
  }

  function stopAutoSlide() {
    if (sliderState.intervalId) {
      clearInterval(sliderState.intervalId);
      sliderState.intervalId = null;
    }
  }

  function nextSlide() {
    if (!sliderState.enabled) return;
    var next = (sliderState.currentIndex + 1) % sliderState.items.length;
    goToSlide(next);
  }

  function goToSlide(index) {
    sliderState.items.forEach(function (el, idx) {
      var isActive = idx === index;
      el.style.display = isActive ? 'block' : 'none';
      el.setAttribute('aria-hidden', isActive ? 'false' : 'true');
    });
    sliderState.currentIndex = index;
  }

  // Pausa al pasar el mouse/tocar
  var galleryGrid = gallerySection.querySelector('.gallery-grid');
  if (galleryGrid) {
    galleryGrid.addEventListener('mouseenter', stopAutoSlide);
    galleryGrid.addEventListener('mouseleave', startAutoSlide);
    galleryGrid.addEventListener('touchstart', stopAutoSlide, { passive: true });
    galleryGrid.addEventListener('touchend', startAutoSlide, { passive: true });
  }

  // Activar solo en móviles (coincidir con breakpoint ~700px)
  function handleResize() {
    if (window.innerWidth <= 700) enableSlider(); else disableSlider();
  }
  window.addEventListener('resize', handleResize);
  handleResize();
}

// -----------------------------
// Calendario dinámico con eventos
// -----------------------------
var sampleEvents = [
  // Formato ISO: YYYY-MM-DD
  { date: '2025-09-15', title: 'Inicio de clases', color: '#FFD700' },
  { date: '2025-10-05', title: 'Reunión de padres', color: '#29B6F6' },
  { date: '2025-11-20', title: 'Acto cívico', color: '#66BB6A' }
];

function buildCalendar(events) {
  var calendar = document.querySelector('#calendario .calendar');
  var body = document.querySelector('#calendario .calendar-body');
  if (!calendar || !body) return;

  // Mes actual
  var today = new Date();
  var year = today.getFullYear();
  var month = today.getMonth(); // 0-11

  // Primer día del mes
  var first = new Date(year, month, 1);
  var last = new Date(year, month + 1, 0);
  var daysInMonth = last.getDate();

  // Ajuste a semana que inicia en lunes
  var jsDayToMondayIndex = function (d) { return (d + 6) % 7; };
  var startOffset = jsDayToMondayIndex(first.getDay());

  // Limpiar cuerpo
  body.innerHTML = '';

  // Crear celdas en una cuadrícula de hasta 6 semanas
  var totalCells = Math.ceil((startOffset + daysInMonth) / 7) * 7;
  for (var cell = 0; cell < totalCells; cell++) {
    var dayNumber = cell - startOffset + 1;
    var cellEl = document.createElement('div');
    cellEl.className = 'day';
    cellEl.setAttribute('role', 'gridcell');
    cellEl.setAttribute('aria-selected', 'false');

    if (dayNumber > 0 && dayNumber <= daysInMonth) {
      cellEl.textContent = String(dayNumber);
      var dateStr = toIsoDate(year, month + 1, dayNumber);
      cellEl.setAttribute('aria-label', 'Día ' + dayNumber + ' de ' + monthNameEs(month) + ' ' + year);

      var dayEvents = eventsForDate(events, dateStr);
      if (dayEvents.length) {
        cellEl.classList.add('has-event');
        // Crear indicador de evento
        var dot = document.createElement('span');
        dot.setAttribute('aria-hidden', 'true');
        dot.style.display = 'inline-block';
        dot.style.width = '8px';
        dot.style.height = '8px';
        dot.style.borderRadius = '50%';
        dot.style.marginLeft = '6px';
        dot.style.verticalAlign = 'middle';
        dot.style.background = dayEvents[0].color || '#FFD700';
        cellEl.appendChild(dot);
        cellEl.title = dayEvents.map(function (e) { return e.title; }).join(' • ');
      }
    } else {
      cellEl.textContent = '';
      cellEl.setAttribute('aria-hidden', 'true');
    }

    body.appendChild(cellEl);
  }
}

function toIsoDate(year, month1, day) {
  var m = String(month1).padStart(2, '0');
  var d = String(day).padStart(2, '0');
  return year + '-' + m + '-' + d;
}

function eventsForDate(events, isoDate) {
  return (events || []).filter(function (ev) { return ev.date === isoDate; });
}

function monthNameEs(mZeroBased) {
  var names = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  return names[mZeroBased] || '';
}


