// Partículas de fondo
particlesJS.load('particles-js', 'https://cdn.jsdelivr.net/gh/VincentGarreau/particles.js/demo/js/config.json');

const SECRET_ANSWER = "azul";

// --- 1. Lógica de Login (ACTUALIZADO PARA AUTOREPRODUCCIÓN) ---
document.getElementById('unlock-btn').addEventListener('click', () => {
    const input = document.getElementById('answer-input').value.toLowerCase();
    
    if (input === SECRET_ANSWER) {
        // 1. Esconder la pantalla de login
        document.getElementById('step-0').style.opacity = '0';
        
        setTimeout(() => {
            document.getElementById('step-0').style.display = 'none';
            document.getElementById('desktop-step').style.display = 'block';
            
            // 2. ABRIR EL REPRODUCTOR
            openModal('modal-music');
            openModal('modal-letter');
            openModal('modal-gallery');
            
            // 3. INICIAR LA REPRODUCCIÓN (Llamando a la función del reproductor)
            // Usamos un pequeño retraso para asegurar que el modal ya esté visible y no haya problemas de contexto.
            setTimeout(() => {
                // Simulamos el clic para asegurar que se actualicen los íconos de play/pause y la animación del CD
                document.getElementById('play-pause-btn').click(); 
                
                // Si la canción no empieza (por políticas de autoplay del navegador), la línea de arriba fallará,
                // pero si el navegador lo permite, ¡la canción sonará!
            }, 100); 

        }, 800); // 800ms es el tiempo que dura la transición de fadeOut
    } else {
        document.getElementById('error-message').innerText = "Acceso denegado.";
    }
});

let highestZ = 100;

function bringToFront(el) {
    highestZ += 1;
    el.style.zIndex = highestZ;
}

function openModal(id) {
    const modal = document.getElementById(id);
    if (!modal) return;

    modal.style.display = 'flex';
    bringToFront(modal);

    // Colocar aleatoriamente dentro del viewport, respetando tamaño de modal
    // Debemos asegurarnos que el modal esté visible para poder medirlo
    modal.style.transform = 'scale(0.9)';
    setTimeout(() => modal.style.transform = 'scale(1)', 10);

    // Medir después de mostrarse
    requestAnimationFrame(() => {
        const rect = modal.getBoundingClientRect();
        const vw = Math.max(document.documentElement.clientWidth || 0, window.innerWidth || 0);
        const vh = Math.max(document.documentElement.clientHeight || 0, window.innerHeight || 0);

        const maxLeft = Math.max(0, vw - rect.width - 20);
        const maxTop = Math.max(40, vh - rect.height - 20); // dejar espacio arriba para navbar

        const left = Math.floor(Math.random() * (maxLeft + 1));
        const top = Math.floor(Math.random() * (maxTop - 40 + 1)) + 40; // evitar 0 para que no quede debajo de navbar
        modal.style.left = left + 'px';
        modal.style.top = top + 'px';
    });

    // Asegurar que tenga comportamiento draggable
    makeDraggable(modal);
}

function closeModal(id) {
    const modal = document.getElementById(id);
    if (!modal) return;
    modal.style.transform = 'scale(0.9)';
    setTimeout(() => {
        modal.style.display = 'none';
    }, 300);
}

// Iconos clickables
document.querySelectorAll('.icon').forEach(icon => {
    icon.addEventListener('dblclick', () => {
        openModal(icon.getAttribute('data-target'));
    });
});

// Reloj
setInterval(() => {
    const now = new Date();
    document.getElementById('clock').innerText = now.getHours() + ":" + now.getMinutes().toString().padStart(2, '0');
}, 1000);

// --- Drag & Drop para ventanas ---
function makeDraggable(modal) {
    if (modal._draggableInitialized) return; // evitar duplicar listeners
    modal._draggableInitialized = true;

    const header = modal.querySelector('.window-header');
    if (!header) return;

    header.style.userSelect = 'none';
    header.style.webkitUserSelect = 'none';

    function startDrag(e) {
        e.preventDefault();
        bringToFront(modal);
        modal.classList.add('dragging');

        const isTouch = e.type === 'touchstart';
        const startX = isTouch ? e.touches[0].clientX : e.clientX;
        const startY = isTouch ? e.touches[0].clientY : e.clientY;

        const rect = modal.getBoundingClientRect();
        const offsetX = startX - rect.left;
        const offsetY = startY - rect.top;

        function onMove(ev) {
            const moveX = ev.touches ? ev.touches[0].clientX : ev.clientX;
            const moveY = ev.touches ? ev.touches[0].clientY : ev.clientY;

            const vw = Math.max(document.documentElement.clientWidth || 0, window.innerWidth || 0);
            const vh = Math.max(document.documentElement.clientHeight || 0, window.innerHeight || 0);

            const modalWidth = rect.width;
            const modalHeight = rect.height;

            let newLeft = moveX - offsetX;
            let newTop = moveY - offsetY;

            // Clamp para que no salga completamente del viewport
            const minLeft = 0;
            const minTop = 10;
            const maxLeft = Math.max(0, vw - modalWidth);
            const maxTop = Math.max(10, vh - modalHeight);

            newLeft = Math.max(minLeft, Math.min(newLeft, maxLeft));
            newTop = Math.max(minTop, Math.min(newTop, maxTop));

            modal.style.left = newLeft + 'px';
            modal.style.top = newTop + 'px';
        }

        function endDrag() {
            document.removeEventListener('mousemove', onMove);
            document.removeEventListener('mouseup', endDrag);
            document.removeEventListener('touchmove', onMove);
            document.removeEventListener('touchend', endDrag);
            modal.classList.remove('dragging');
        }

        document.addEventListener('mousemove', onMove);
        document.addEventListener('mouseup', endDrag);
        document.addEventListener('touchmove', onMove, { passive: false });
        document.addEventListener('touchend', endDrag);
    }

    header.addEventListener('mousedown', startDrag);
    header.addEventListener('touchstart', startDrag, { passive: false });

    // Al hacer click en la ventana, traer al frente
    modal.addEventListener('mousedown', () => bringToFront(modal));
    modal.addEventListener('touchstart', () => bringToFront(modal));
}

// Inicializar draggable para ventanas ya presentes en el DOM
document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('.window').forEach(makeDraggable);
});

// Galería estilo macOS: selección de miniaturas, prev/next, búsqueda, teclado
(function () {
    const thumbStrip = document.getElementById('thumb-strip');
    if (!thumbStrip) return;

    const thumbs = Array.from(thumbStrip.querySelectorAll('img'));
    const viewerImg = document.getElementById('viewer-img');
    const caption = document.getElementById('viewer-caption');
    const prevBtn = document.getElementById('prev-btn');
    const nextBtn = document.getElementById('next-btn');
    const searchInput = document.getElementById('gallery-search');

    let current = 0;

    function setActive(index) {
        index = Math.max(0, Math.min(thumbs.length - 1, index));
        current = index;
        const img = thumbs[current];
        viewerImg.src = img.src;
        caption.innerText = img.alt || `Foto ${current + 1}`;
        thumbs.forEach(t => t.classList.remove('active-thumb'));
        img.classList.add('active-thumb');

        // Scroll thumbnail into view
        img.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
    }

    thumbs.forEach((t, i) => {
        t.addEventListener('click', () => setActive(i));
        t.addEventListener('dblclick', () => {
            // Opcional: abrir modal en modo full (ya estamos dentro del modal)
            setActive(i);
        });
    });

    prevBtn && prevBtn.addEventListener('click', () => setActive(current - 1));
    nextBtn && nextBtn.addEventListener('click', () => setActive(current + 1));

    // Keyboard navigation cuando la galería está visible
    document.addEventListener('keydown', (e) => {
        const galleryModal = document.getElementById('modal-gallery');
        if (!galleryModal || galleryModal.style.display === 'none') return;
        if (e.key === 'ArrowLeft') setActive(current - 1);
        if (e.key === 'ArrowRight') setActive(current + 1);
        if (e.key === 'Escape') closeModal('modal-gallery');
    });

    // Filtro simple por texto en alt o filename
    searchInput && searchInput.addEventListener('input', (e) => {
        const q = e.target.value.trim().toLowerCase();
        thumbs.forEach(t => {
            const name = (t.alt || t.src || '').toLowerCase();
            t.style.display = (!q || name.includes(q)) ? '' : 'none';
        });
        // Si el thumb activo queda oculto, saltar al siguiente visible
        if (thumbs[current] && thumbs[current].style.display === 'none') {
            const nextVisible = thumbs.findIndex(t => t.style.display !== 'none');
            if (nextVisible >= 0) setActive(nextVisible);
        }
    });

    // Inicializar con la primera miniatura visible
    const firstVisible = thumbs.findIndex(t => t.style.display !== 'none');
    setActive(firstVisible >= 0 ? firstVisible : 0);
})();

// Bloqueo de la vista en pantallas pequeñas (móvil)
(function () {
    const MOBILE_BREAKPOINT = 720; // ancho en px por debajo del cual se bloquea
    const mobileBlock = document.getElementById('mobile-block');
    if (!mobileBlock) return;

    function setMobileBlocked(blocked) {
        if (blocked) {
            mobileBlock.style.display = 'flex';
            mobileBlock.setAttribute('aria-hidden', 'false');
            document.documentElement.classList.add('mobile-blocked');
            document.body.classList.add('mobile-blocked');
        } else {
            mobileBlock.style.display = 'none';
            mobileBlock.setAttribute('aria-hidden', 'true');
            document.documentElement.classList.remove('mobile-blocked');
            document.body.classList.remove('mobile-blocked');
        }
    }

    function checkMobileView() {
        const w = Math.max(document.documentElement.clientWidth || 0, window.innerWidth || 0);
        // Si quieres evaluar también por altura / orientación, puedes incorporarlo aquí
        setMobileBlocked(w < MOBILE_BREAKPOINT);
    }

    // Ejecutar al cargar y ante cambios de tamaño/orientación
    window.addEventListener('resize', checkMobileView);
    window.addEventListener('orientationchange', checkMobileView);
    document.addEventListener('DOMContentLoaded', checkMobileView);

    // Ejecutar inmediatamente en caso de que script se cargue después del DOM
    checkMobileView();
})();

// --- NUEVA LÓGICA DEL REPRODUCTOR MP3 ---

const audioTrack = document.getElementById('audio-track');
const playPauseBtn = document.getElementById('play-pause-btn');
const cdVinyl = document.getElementById('cd-vinyl');
const seekBar = document.getElementById('seek-bar');
const currentTimeDisplay = document.getElementById('current-time');
const durationDisplay = document.getElementById('duration');

let isPlaying = false;

// Formatea el tiempo de segundos a M:SS
function formatTime(seconds) {
    // Usamos Math.floor para asegurar que solo tomamos la parte entera
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = Math.floor(seconds % 60).toString().padStart(2, '0');
    return `${minutes}:${remainingSeconds}`;
}

// 1. Botón Play/Pause
playPauseBtn.addEventListener('click', () => {
    if (isPlaying) {
        audioTrack.pause();
        playPauseBtn.innerHTML = '<i class="fas fa-play"></i>';
        cdVinyl.classList.remove('is-playing');
    } else {
        // Al darle play, cargamos la metadata si no estaba lista, aunque normalmente ya está cargada
        audioTrack.play();
        playPauseBtn.innerHTML = '<i class="fas fa-pause"></i>';
        cdVinyl.classList.add('is-playing');
    }
    isPlaying = !isPlaying;
});

// 2. Inicializar la duración al cargar la metadata del audio
audioTrack.addEventListener('loadedmetadata', () => {
    // Si la duración es finita (no NaN ni Infinity)
    if (isFinite(audioTrack.duration)) {
        durationDisplay.textContent = formatTime(audioTrack.duration);
        seekBar.max = audioTrack.duration;
    } else {
        // Fallback si el navegador no puede leer la duración inmediatamente
        durationDisplay.textContent = '--:--';
        seekBar.max = 100;
    }
});

// 3. Actualizar la barra y el tiempo mientras se reproduce
audioTrack.addEventListener('timeupdate', () => {
    seekBar.value = audioTrack.currentTime;
    currentTimeDisplay.textContent = formatTime(audioTrack.currentTime);
});

// 4. Saltar a una posición al mover la barra
seekBar.addEventListener('change', () => {
    audioTrack.currentTime = seekBar.value;
});

// 5. Reiniciar al finalizar
audioTrack.addEventListener('ended', () => {
    isPlaying = false;
    playPauseBtn.innerHTML = '<i class="fas fa-play"></i>';
    cdVinyl.classList.remove('is-playing');
    audioTrack.currentTime = 0;
});