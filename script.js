const canvas = document.getElementById("smokeCanvas");
const ctx = canvas.getContext("2d");

const SMOKE_WIDTH = 120;
const SMOKE_HEIGHT = 180;
const MAX_DPR = 2;

const particles = [];

function resizeSmokeCanvas() {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);

    canvas.width = Math.max(1, Math.round(rect.width * dpr));
    canvas.height = Math.max(1, Math.round(rect.height * dpr));

    ctx.setTransform(
        (rect.width / SMOKE_WIDTH) * dpr,
        0,
        0,
        (rect.height / SMOKE_HEIGHT) * dpr,
        0,
        0
    );
}

class Particle {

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
            ctx.createRadialGradient(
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

        ctx.beginPath();

        ctx.fillStyle = gradient;

        ctx.arc(
            this.x,
            this.y,
            this.size,
            0,
            Math.PI * 2
        );

        ctx.fill();
    }
}

for(let i = 0; i < 60; i++) {
    particles.push(new Particle());
}

resizeSmokeCanvas();

const smokeResizeObserver = new ResizeObserver(resizeSmokeCanvas);
smokeResizeObserver.observe(canvas);

function animate() {

    ctx.clearRect(
        0,
        0,
        SMOKE_WIDTH,
        SMOKE_HEIGHT
    );

    particles.forEach(particle => {
        particle.update();
        particle.draw();
    });

    requestAnimationFrame(animate);
}

animate();




