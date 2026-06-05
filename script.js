const scene = document.getElementById("scene");
const smokeCanvas = document.getElementById("smokeCanvas");
const smokeCtx = smokeCanvas.getContext("2d");
const dustCanvas = document.getElementById("dustCanvas");
const dustCtx = dustCanvas.getContext("2d");

const SCENE_WIDTH = 1092;
const SCENE_HEIGHT = 728;
const SMOKE_WIDTH = 120;
const SMOKE_HEIGHT = 180;
const MAX_DPR = 2;
const MAX_DUST_DPR = 1.5;

const smokeParticles = [];
const dustParticles = [];

function resizeCanvas(canvas, ctx, logicalWidth, logicalHeight, maxDpr) {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);

    canvas.width = Math.max(1, Math.round(rect.width * dpr));
    canvas.height = Math.max(1, Math.round(rect.height * dpr));

    ctx.setTransform(
        (rect.width / logicalWidth) * dpr,
        0,
        0,
        (rect.height / logicalHeight) * dpr,
        0,
        0
    );
}

function resizeEffects() {
    resizeCanvas(smokeCanvas, smokeCtx, SMOKE_WIDTH, SMOKE_HEIGHT, MAX_DPR);
    resizeCanvas(dustCanvas, dustCtx, SCENE_WIDTH, SCENE_HEIGHT, MAX_DUST_DPR);
}

class SmokeParticle {

    constructor() {
        this.reset();
    }

    reset() {

        this.x = SMOKE_WIDTH / 2;
        this.y = SMOKE_HEIGHT - 15;

        this.size = Math.random() * 10 + 8;

        this.speedX = (Math.random() - 0.5) * 0.25;
        this.speedY = -(Math.random() * 0.35 + 0.25);

        this.opacity = Math.random() * 0.05 + 0.03;

        this.waveOffset = Math.random() * Math.PI * 2;
    }

    update() {

        this.y += this.speedY;

        this.x +=
            Math.sin(
                this.y * 0.04 +
                this.waveOffset
            ) * 0.25;

        this.size += 0.03;

        this.opacity -= 0.00025;

        if (
            this.opacity <= 0 ||
            this.y < -20
        ) {
            this.reset();
        }
    }

    draw() {

        const gradient =
            smokeCtx.createRadialGradient(
                this.x,
                this.y,
                0,
                this.x,
                this.y,
                this.size
            );

        gradient.addColorStop(
            0,
            `rgba(255,255,255,${this.opacity})`
        );

        gradient.addColorStop(
            1,
            "rgba(255,255,255,0)"
        );

        smokeCtx.beginPath();

        smokeCtx.fillStyle = gradient;

        smokeCtx.arc(
            this.x,
            this.y,
            this.size,
            0,
            Math.PI * 2
        );

        smokeCtx.fill();
    }
}

class DustParticle {

    constructor() {
        this.reset(true);
    }

    reset(randomizeY = false) {
        this.x = Math.random() * SCENE_WIDTH;
        this.y = randomizeY
            ? Math.random() * SCENE_HEIGHT
            : SCENE_HEIGHT + Math.random() * 24;

        this.size = Math.random() * 0.95 + 0.25;
        this.speedX = (Math.random() - 0.5) * 0.035;
        this.speedY = -(Math.random() * 0.025 + 0.012);
        this.opacity = Math.random() * 0.035 + 0.012;
        this.phase = Math.random() * Math.PI * 2;
        this.depth = Math.random() * 0.7 + 0.55;
    }

    update(time) {
        this.x +=
            this.speedX +
            Math.sin(time * 0.00012 + this.phase) * 0.018;

        this.y += this.speedY;

        if (
            this.y < -8 ||
            this.x < -12 ||
            this.x > SCENE_WIDTH + 12
        ) {
            this.reset();
        }
    }

    draw(time) {
        const lampLight = getLightInfluence(this.x, this.y, 520, 370, 420);
        const monitorLight = getLightInfluence(this.x, this.y, 650, 355, 300);
        const visibility = 0.28 + Math.max(lampLight, monitorLight * 0.75) * 0.72;
        const pulse = 0.78 + Math.sin(time * 0.001 + this.phase) * 0.22;
        const alpha = this.opacity * visibility * pulse;

        dustCtx.beginPath();
        dustCtx.fillStyle = `rgba(235,244,230,${alpha})`;
        dustCtx.arc(
            this.x,
            this.y,
            this.size * this.depth,
            0,
            Math.PI * 2
        );
        dustCtx.fill();
    }
}

function getLightInfluence(x, y, lightX, lightY, radius) {
    const distance = Math.hypot(x - lightX, y - lightY);

    return Math.max(0, 1 - distance / radius);
}

function drawSmoke() {
    smokeCtx.clearRect(
        0,
        0,
        SMOKE_WIDTH,
        SMOKE_HEIGHT
    );

    smokeParticles.forEach(particle => {
        particle.update();
        particle.draw();
    });
}

function drawDust(time) {
    dustCtx.clearRect(
        0,
        0,
        SCENE_WIDTH,
        SCENE_HEIGHT
    );

    dustParticles.forEach(particle => {
        particle.update(time);
        particle.draw(time);
    });
}

for(let i = 0; i < 60; i++) {
    smokeParticles.push(new SmokeParticle());
}

for(let i = 0; i < 70; i++) {
    dustParticles.push(new DustParticle());
}

resizeEffects();

if ("ResizeObserver" in window) {
    const effectsResizeObserver = new ResizeObserver(resizeEffects);
    effectsResizeObserver.observe(scene);
} else {
    window.addEventListener("resize", resizeEffects);
}

function animate(time = 0) {
    drawSmoke();
    drawDust(time);

    requestAnimationFrame(animate);
}

animate();
