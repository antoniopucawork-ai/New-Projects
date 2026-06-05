const canvas = document.getElementById("smokeCanvas");
const ctx = canvas.getContext("2d");

canvas.width = 120;
canvas.height = 180;

const particles = [];

class Particle {

    constructor() {
        this.reset();
    }

    reset() {

        this.x = canvas.width / 2;
        this.y = canvas.height - 15;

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

function animate() {

    ctx.clearRect(
        0,
        0,
        canvas.width,
        canvas.height
    );

    particles.forEach(particle => {
        particle.update();
        particle.draw();
    });

    requestAnimationFrame(animate);
}

animate();





