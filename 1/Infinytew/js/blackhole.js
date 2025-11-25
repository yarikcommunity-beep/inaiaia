// Анимированная черная дыра
class BlackHole {
    constructor(containerId) {
        this.container = document.getElementById(containerId);
        if (!this.container) return;
        
        this.canvas = document.createElement('canvas');
        this.ctx = this.canvas.getContext('2d');
        this.container.appendChild(this.canvas);
        
        this.particles = [];
        this.maxParticles = 500;
        this.centerX = 0;
        this.centerY = 0;
        this.holeRadius = 80;
        this.animationId = null;
        
        this.init();
    }

    init() {
        this.resize();
        this.createParticles();
        this.animate();
        
        window.addEventListener('resize', () => {
            this.resize();
        });
    }

    resize() {
        const rect = this.container.getBoundingClientRect();
        this.canvas.width = rect.width;
        this.canvas.height = rect.height;
        this.centerX = this.canvas.width / 2;
        this.centerY = this.canvas.height / 2;
    }

    createParticles() {
        this.particles = [];
        for (let i = 0; i < this.maxParticles; i++) {
            const angle = Math.random() * Math.PI * 2;
            const distance = this.holeRadius + Math.random() * Math.max(this.canvas.width, this.canvas.height);
            this.particles.push({
                x: this.centerX + Math.cos(angle) * distance,
                y: this.centerY + Math.sin(angle) * distance,
                angle: angle,
                speed: 0.5 + Math.random() * 2,
                size: 1 + Math.random() * 2,
                opacity: 0.3 + Math.random() * 0.7
            });
        }
    }

    update() {
        for (let particle of this.particles) {
            // Вычисляем расстояние до центра
            const dx = particle.x - this.centerX;
            const dy = particle.y - this.centerY;
            const distance = Math.sqrt(dx * dx + dy * dy);
            
            // Угол к центру
            const angleToCenter = Math.atan2(dy, dx);
            
            // Гравитационное притяжение
            const force = (this.holeRadius * 10) / (distance * distance + 1);
            particle.speed += force * 0.1;
            
            // Обновление позиции
            particle.angle = angleToCenter;
            particle.x -= Math.cos(angleToCenter) * particle.speed;
            particle.y -= Math.sin(angleToCenter) * particle.speed;
            
            // Если частица достигла дыры, переносим её на край
            if (distance < this.holeRadius) {
                const newAngle = Math.random() * Math.PI * 2;
                const newDistance = Math.max(this.canvas.width, this.canvas.height) * 0.8;
                particle.x = this.centerX + Math.cos(newAngle) * newDistance;
                particle.y = this.centerY + Math.sin(newAngle) * newDistance;
                particle.speed = 0.5 + Math.random() * 1;
            }
            
            // Увеличиваем скорость по мере приближения
            const newDistance = Math.sqrt((particle.x - this.centerX) ** 2 + (particle.y - this.centerY) ** 2);
            particle.opacity = Math.min(1, (newDistance / 200) * 0.8);
        }
    }

    draw() {
        // Очистка
        this.ctx.fillStyle = 'rgba(0, 0, 0, 0.1)';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Рисуем частицы
        for (let particle of this.particles) {
            this.ctx.save();
            this.ctx.globalAlpha = particle.opacity;
            this.ctx.fillStyle = '#00ff41';
            this.ctx.shadowBlur = 5;
            this.ctx.shadowColor = '#00ff41';
            
            // Рисуем линию к центру для эффекта закручивания
            const dx = this.centerX - particle.x;
            const dy = this.centerY - particle.y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            
            if (dist < 300) {
                this.ctx.strokeStyle = `rgba(0, 255, 65, ${particle.opacity * 0.3})`;
                this.ctx.lineWidth = 0.5;
                this.ctx.beginPath();
                this.ctx.moveTo(particle.x, particle.y);
                this.ctx.lineTo(
                    particle.x + dx * 0.1,
                    particle.y + dy * 0.1
                );
                this.ctx.stroke();
            }
            
            this.ctx.beginPath();
            this.ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
            this.ctx.fill();
            this.ctx.restore();
        }
        
        // Рисуем горизонт событий (черная дыра)
        const gradient = this.ctx.createRadialGradient(
            this.centerX, this.centerY, this.holeRadius * 0.5,
            this.centerX, this.centerY, this.holeRadius
        );
        gradient.addColorStop(0, 'rgba(0, 0, 0, 0.9)');
        gradient.addColorStop(0.7, 'rgba(0, 0, 0, 0.7)');
        gradient.addColorStop(1, 'rgba(0, 255, 65, 0.3)');
        
        this.ctx.fillStyle = gradient;
        this.ctx.beginPath();
        this.ctx.arc(this.centerX, this.centerY, this.holeRadius, 0, Math.PI * 2);
        this.ctx.fill();
        
        // Белое кольцо вокруг дыры
        this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
        this.ctx.lineWidth = 2;
        this.ctx.shadowBlur = 20;
        this.ctx.shadowColor = 'rgba(255, 255, 255, 0.8)';
        this.ctx.beginPath();
        this.ctx.arc(this.centerX, this.centerY, this.holeRadius + 5, 0, Math.PI * 2);
        this.ctx.stroke();
        this.ctx.shadowBlur = 0;
        
        // Внутреннее кольцо
        this.ctx.strokeStyle = 'rgba(0, 255, 65, 0.8)';
        this.ctx.lineWidth = 1;
        this.ctx.beginPath();
        this.ctx.arc(this.centerX, this.centerY, this.holeRadius - 5, 0, Math.PI * 2);
        this.ctx.stroke();
    }

    animate() {
        this.update();
        this.draw();
        this.animationId = requestAnimationFrame(() => this.animate());
    }

    destroy() {
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
        }
    }
}

// Инициализация
document.addEventListener('DOMContentLoaded', () => {
    window.blackHole = new BlackHole('black-hole');
});

