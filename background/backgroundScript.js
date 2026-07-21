const canvas = document.getElementById('particle-canvas');
const ctx = canvas.getContext('2d');

// Store Convas dimensions
let width, height;

//=========================
// Canvas Setup
//=========================

// Resize Canvas to current window
function resize() {
    const dpr = window.devicePixelRatio || 1;

    width = window.innerWidth;
    height = window.innerHeight;

    canvas.width = width * dpr;
    canvas.height = height * dpr;

    canvas.style.width = width + "px";
    canvas.style.height = height + "px";

    // Scale all particles to correct resolution
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    initParticles();
}

window.addEventListener('resize', resize);


// Adjust number of particles based on screen
let PARTICLE_COUNT;
if (window.innerWidth <=480){
    // Mobile
    PARTICLE_COUNT = 30;
}
else if (window.innerWidth <= 768){
    // Tablet
    PARTICLE_COUNT = 55;
}
else{
    // Desktop
    PARTICLE_COUNT = 80;
}

// Customize particle
const TEXT_COLOR = 'rgba(160, 200, 255, 0.8)';
const LINE_COLOR = '160, 200, 255';
const PARTICLE_LINE_DIST = 120;
const MOUSE_LINE_DIST = 180;
const MOUSE_MAX_LINKS = 6;
const SPEED = 0.3;

// Pool of background elements
const CODE_SYMBOLS = [
    '0', '1', '{', '}', '(', ')', '[', ']',
    '<', '>', ';', '=', '+', '-', '/', '*',
    '&&', '||', '=>', '!=', '==', '::', '#', '%'
];

function randomSymbol() {
    return CODE_SYMBOLS[Math.floor(Math.random() * CODE_SYMBOLS.length)];
}


//=========================
// Mouse tracking
//=========================
const mouse = {
    x: null,
    y: null,
    active: false
};

window.addEventListener('mousemove', (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
    mouse.active = true;
});

window.addEventListener('mouseleave', () => {
    mouse.active = false;
});

window.addEventListener('touchmove', (e) => {
    if (e.touches.length > 0) {
        mouse.x = e.touches[0].clientX;
        mouse.y = e.touches[0].clientY;
        mouse.active = true;
    }
}, { passive: true });

window.addEventListener('touchend', () => {
    mouse.active = false;
});


//=========================
// Particle Class
//=========================
class Particle {

    constructor() {
        // Random starting position
        this.x = Math.random() * width;
        this.y = Math.random() * height;

        // Random movement direction
        this.vx = (Math.random() - 0.5) * SPEED;
        this.vy = (Math.random() - 0.5) * SPEED;

        // Display random symbol
        this.value = randomSymbol();
        
        // Adjust particle quantity based on screen size
        this.size =
            window.innerWidth <= 480 ? Math.random() * 3 + 4 : // Mobile size
            window.innerWidth <= 768 ? Math.random() * 4 + 8 : // Table size
            Math.random() * 6 + 10; // Desktop size
    }

    update() {

        this.x += this.vx;
        this.y += this.vy;

        // Bounce off screen edges
        if (this.x < 0 || this.x > width) this.vx *= -1;
        if (this.y < 0 || this.y > height) this.vy *= -1;

        this.x = Math.max(0, Math.min(width, this.x));
        this.y = Math.max(0, Math.min(height, this.y));

        // Occasionally swap to a different symbol
        if (Math.random() < 0.002) {
            this.value = randomSymbol();
        }
    }

    draw() {

        // Draw symbol
        ctx.font = `${this.size}px Poppins, monospace`;
        ctx.fillStyle = TEXT_COLOR;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";

        ctx.fillText(this.value, this.x, this.y);
    }
}


// Store every particle in the animation
let particles = [];

// Create new set of symbols
function initParticles() {

    particles = [];

    for (let i = 0; i < PARTICLE_COUNT; i++) {
        particles.push(new Particle());
    }
}

resize();


//=========================
// Particle line connections
//=========================

// Draw lines between nearby particles
function drawParticleLines() {

    for (let i = 0; i < particles.length; i++) {

        for (let j = i + 1; j < particles.length; j++) {

            const dx = particles[i].x - particles[j].x;
            const dy = particles[i].y - particles[j].y;

            const dist = Math.sqrt(dx * dx + dy * dy);

            if (dist < PARTICLE_LINE_DIST) {

                // Fade line if particles move apart
                const alpha = 1 - dist / PARTICLE_LINE_DIST;

                ctx.strokeStyle = `rgba(${LINE_COLOR}, ${alpha * 0.35})`;
                ctx.lineWidth = 1;

                ctx.beginPath();
                ctx.moveTo(particles[i].x, particles[i].y);
                ctx.lineTo(particles[j].x, particles[j].y);
                ctx.stroke();

            }
        }
    }
}

//=========================
// Mouse line Connections
//=========================

// Draw linew between mouse and particles
function drawMouseLines() {

    if (!mouse.active || mouse.x === null) return;

    const candidates = particles
        .map(p => {

            const dx = p.x - mouse.x;
            const dy = p.y - mouse.y;

            return {
                p,
                dist: Math.sqrt(dx * dx + dy * dy)
            };

        })
        .filter(c => c.dist < MOUSE_LINE_DIST)
        .sort((a, b) => a.dist - b.dist)
        .slice(0, MOUSE_MAX_LINKS);

    candidates.forEach(c => {

        // Fade line based on distance
        const alpha = 1 - c.dist / MOUSE_LINE_DIST;

        ctx.strokeStyle = `rgba(${LINE_COLOR}, ${alpha * 0.9})`;
        ctx.lineWidth = 1.2;

        ctx.beginPath();
        ctx.moveTo(mouse.x, mouse.y);
        ctx.lineTo(c.p.x, c.p.y);
        ctx.stroke();
    });
}


//=========================
// Animation Loop
//=========================
function animate() {

    ctx.clearRect(0, 0, width, height);

    particles.forEach(p => {
        p.update();
        p.draw();
    });

    drawParticleLines();
    drawMouseLines();

    requestAnimationFrame(animate);
}

animate();