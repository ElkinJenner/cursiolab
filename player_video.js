document.addEventListener('DOMContentLoaded', () => {
    const video = document.getElementById('videoPlayer');
    if (!video) return;

    const parentContainer = video.parentElement;
    parentContainer.classList.add('custom-video-container');

    video.removeAttribute('controls');

    const controlsBar = document.createElement('div');
    controlsBar.className = 'video-controls-bar';
    controlsBar.innerHTML = `
        <div class="progress-timeline" id="progressTimeline">
            <div class="progress-filled" id="progressFilled"></div>
            <div class="progress-thumb" id="progressThumb"></div>
        </div>
        <div class="controls-row">
            <div class="controls-left">
                <button class="ctrl-btn" id="playPauseBtn" title="Reproducir / Pausa">
                    <img src="assets/icons/play_icon.png" class="ctrl-icon" id="playPauseIcon" alt="Play">
                </button>
                <div class="volume-container" id="volumeContainer">
                    <button class="ctrl-btn" id="muteBtn" title="Silenciar / Volumen">
                        <img src="assets/icons/volumen_icon.png" class="ctrl-icon" id="volumeIcon" alt="Volumen">
                    </button>
                    <div class="volume-popup" id="volumePopup">
                        <input type="range" class="vertical-volume-slider" id="volumeSlider" min="0" max="1" step="0.05" value="1">
                    </div>
                </div>
                <div class="time-display">
                    <span id="currentTime">00:00</span> / <span id="durationTime">00:00</span>
                </div>
            </div>
            <div class="controls-right">
                <button class="ctrl-btn" id="loopBtn" title="Bucle">
                    <img src="assets/icons/bucle_icon.png" class="ctrl-icon" id="loopIcon" alt="Bucle" style="opacity: 0.5;">
                </button>
                
                <!-- Selector de Velocidad Personalizado (Texto + Desplegable) -->
                <div class="speed-container" id="speedContainer">
                    <button class="speed-text-btn" id="speedBtn" title="Velocidad">1.0x</button>
                    <div class="speed-popup" id="speedPopup">
                        <div class="speed-option" data-speed="0.5">0.5x</div>
                        <div class="speed-option" data-speed="0.75">0.75x</div>
                        <div class="speed-option active" data-speed="1.0">1.0x</div>
                        <div class="speed-option" data-speed="1.25">1.25x</div>
                        <div class="speed-option" data-speed="1.5">1.5x</div>
                        <div class="speed-option" data-speed="1.7">1.7x</div>
                        <div class="speed-option" data-speed="2.0">2.0x</div>
                    </div>
                </div>

                <button class="ctrl-btn" id="minimizeBtn" title="Minimizar (Modo Flotante)">
                    <img src="assets/icons/minimizar_icon.png" class="ctrl-icon" id="minimizeIcon" alt="Minimizar">
                </button>
                <button class="ctrl-btn" id="fullscreenBtn" title="Pantalla Completa">
                    <img src="assets/icons/fullscreen_icon.png" class="ctrl-icon" id="fullscreenIcon" alt="Fullscreen">
                </button>
            </div>
        </div>
    `;

    parentContainer.appendChild(controlsBar);

    const playPauseBtn = document.getElementById('playPauseBtn');
    const playPauseIcon = document.getElementById('playPauseIcon');
    const muteBtn = document.getElementById('muteBtn');
    const volumeIcon = document.getElementById('volumeIcon');
    const volumeContainer = document.getElementById('volumeContainer');
    const volumePopup = document.getElementById('volumePopup');
    const volumeSlider = document.getElementById('volumeSlider');
    const currentTimeEl = document.getElementById('currentTime');
    const durationTimeEl = document.getElementById('durationTime');
    const progressTimeline = document.getElementById('progressTimeline');
    const progressFilled = document.getElementById('progressFilled');
    const progressThumb = document.getElementById('progressThumb');
    const loopBtn = document.getElementById('loopBtn');
    const loopIcon = document.getElementById('loopIcon');
    const minimizeBtn = document.getElementById('minimizeBtn');
    const minimizeIcon = document.getElementById('minimizeIcon');
    const fullscreenBtn = document.getElementById('fullscreenBtn');

    // Elementos del selector de velocidad
    const speedContainer = document.getElementById('speedContainer');
    const speedBtn = document.getElementById('speedBtn');
    const speedPopup = document.getElementById('speedPopup');
    const speedOptions = document.querySelectorAll('.speed-option');

    let hideControlsTimeout;

    function formatTime(seconds) {
        if (isNaN(seconds)) return "00:00";
        const m = Math.floor(seconds / 60);
        const s = Math.floor(seconds % 60);
        return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
    }

    function togglePlay() {
        if (video.paused) {
            video.play();
        } else {
            video.pause();
        }
    }

    video.addEventListener('click', togglePlay);
    playPauseBtn.addEventListener('click', togglePlay);

    video.addEventListener('play', () => {
        playPauseIcon.src = 'assets/icons/pause_icon.png';
    });

    video.addEventListener('pause', () => {
        playPauseIcon.src = 'assets/icons/play_icon.png';
    });

    video.addEventListener('loadedmetadata', () => {
        durationTimeEl.textContent = formatTime(video.duration);
    });

    video.addEventListener('timeupdate', () => {
        currentTimeEl.textContent = formatTime(video.currentTime);
        if (video.duration > 0) {
            const percent = (video.currentTime / video.duration) * 100;
            progressFilled.style.width = `${percent}%`;
            progressThumb.style.left = `${percent}%`;
        }
    });

    progressTimeline.addEventListener('click', (e) => {
        const rect = progressTimeline.getBoundingClientRect();
        const pos = (e.clientX - rect.left) / rect.width;
        if (video.duration > 0) {
            video.currentTime = pos * video.duration;
        }
    });

    volumeContainer.addEventListener('mouseenter', () => volumePopup.classList.add('show'));
    volumeContainer.addEventListener('mouseleave', () => volumePopup.classList.remove('show'));

    volumeSlider.addEventListener('input', (e) => {
        video.volume = e.target.value;
        video.muted = (video.volume === 0);
        updateVolumeIcon();
    });

    muteBtn.addEventListener('click', () => {
        video.muted = !video.muted;
        if (video.muted) {
            volumeSlider.value = 0;
        } else {
            volumeSlider.value = video.volume > 0 ? video.volume : 1;
            video.volume = volumeSlider.value;
        }
        updateVolumeIcon();
    });

    function updateVolumeIcon() {
        if (video.muted || video.volume === 0) {
            volumeIcon.src = 'assets/icons/mute_icon.png';
        } else {
            volumeIcon.src = 'assets/icons/volumen_icon.png';
        }
    }

    loopBtn.addEventListener('click', () => {
        video.loop = !video.loop;
        loopIcon.style.opacity = video.loop ? '1' : '0.5';
    });

    // Lógica del selector de velocidad personalizado
    speedBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        speedPopup.classList.toggle('show');
    });

    document.addEventListener('click', () => {
        speedPopup.classList.remove('show');
    });

    speedOptions.forEach(option => {
        option.addEventListener('click', () => {
            const selectedSpeed = parseFloat(option.getAttribute('data-speed'));
            video.playbackRate = selectedSpeed;
            speedBtn.textContent = option.textContent;

            speedOptions.forEach(opt => opt.classList.remove('active'));
            option.classList.add('active');

            speedPopup.classList.remove('show');
        });
    });

    // FUNCIONALIDAD DE MINIPICTURE-IN-PICTURE
    minimizeBtn.addEventListener('click', async (e) => {
        e.stopPropagation();
        try {
            if (document.pictureInPictureElement) {
                await document.exitPictureInPicture();
            } else if (document.pictureInPictureEnabled) {
                await video.requestPictureInPicture();
            } else {
                alert("Tu navegador no soporta el modo Picture-in-Picture.");
            }
        } catch (error) {
            console.error("Error al activar Picture-in-Picture:", error);
        }
    });

    video.addEventListener('enterpictureinpicture', () => {
        minimizeIcon.src = 'assets/icons/maximizar_icon.png';
        minimizeBtn.title = "Maximizar (Volver a la pestaña)";
    });

    video.addEventListener('leavepictureinpicture', () => {
        minimizeIcon.src = 'assets/icons/minimizar_icon.png';
        minimizeBtn.title = "Minimizar (Modo Flotante)";
    });

    fullscreenBtn.addEventListener('click', () => {
        const doc = document;
        const isFullscreen = doc.fullscreenElement || doc.webkitFullscreenElement || doc.mozFullScreenElement;

        if (!isFullscreen) {
            if (parentContainer.requestFullscreen) {
                parentContainer.requestFullscreen();
            } else if (parentContainer.mozRequestFullScreen) {
                parentContainer.mozRequestFullScreen();
            } else if (parentContainer.webkitRequestFullscreen) {
                parentContainer.webkitRequestFullscreen();
            }
        } else {
            if (doc.exitFullscreen) {
                doc.exitFullscreen();
            } else if (doc.mozCancelFullScreen) {
                doc.mozCancelFullScreen();
            } else if (doc.webkitExitFullscreen) {
                doc.webkitExitFullscreen();
            }
        }
    });

    parentContainer.addEventListener('mousemove', () => {
        parentContainer.classList.remove('hide-controls');
        clearTimeout(hideControlsTimeout);
        if (!video.paused) {
            hideControlsTimeout = setTimeout(() => {
                parentContainer.classList.add('hide-controls');
            }, 3000);
        }
    });

    parentContainer.addEventListener('mouseleave', () => {
        if (!video.paused) {
            parentContainer.classList.add('hide-controls');
        }
    });
});