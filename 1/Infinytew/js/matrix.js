// Улучшенный эффект матрицы в черно-белом стиле с 3D
class MatrixEffect {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        if (!this.canvas) return;
        
        this.ctx = this.canvas.getContext('2d');
        this.chars = '01アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲンABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789@#$%^&*()_+-=[]{}|;:,.<>?';
        this.fontSize = 16;
        this.columns = 0;
        this.drops = [];
        this.speeds = [];
        this.opacities = [];
        this.animationId = null;
        
        this.init();
    }

    init() {
        this.resize();
        this.generateDrops();
        this.animate();
        
        window.addEventListener('resize', () => {
            this.resize();
            this.generateDrops();
        });
    }

    resize() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
        this.columns = Math.floor(this.canvas.width / this.fontSize);
    }

    generateDrops() {
        this.drops = [];
        this.speeds = [];
        this.opacities = [];
        
        for (let i = 0; i < this.columns; i++) {
            this.drops[i] = Math.random() * -500;
            this.speeds[i] = 0.5 + Math.random() * 1.5;
            this.opacities[i] = [];
            const length = Math.floor(Math.random() * 20) + 10;
            for (let j = 0; j < length; j++) {
                this.opacities[i].push(Math.random());
            }
        }
    }

    draw() {
        // Полупрозрачный чёрный фон для эффекта трассировки
        this.ctx.fillStyle = 'rgba(0, 0, 0, 0.04)';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Настройка шрифта
        this.ctx.font = `bold ${this.fontSize}px 'Courier New', monospace`;
        this.ctx.textAlign = 'center';
        
        for (let i = 0; i < this.drops.length; i++) {
            const x = i * this.fontSize + this.fontSize / 2;
            const y = this.drops[i] * this.fontSize;
            
            // Рисуем символы в колонке с разной яркостью
            for (let j = 0; j < this.opacities[i].length; j++) {
                const charY = y - (j * this.fontSize);
                
                if (charY > -this.fontSize && charY < this.canvas.height + this.fontSize) {
                    // Случайный выбор символа (чаще используются японские символы и цифры)
                    const charType = Math.random();
                    let text;
                    if (charType < 0.3) {
                        text = this.chars.substring(0, 46)[Math.floor(Math.random() * 46)];
                    } else if (charType < 0.6) {
                        text = this.chars.substring(46, 72)[Math.floor(Math.random() * 26)];
                    } else {
                        text = this.chars.substring(72)[Math.floor(Math.random() * (this.chars.length - 72))];
                    }
                    
                    const opacity = this.opacities[i][j];
                    
                    // Градиент: верх яркий (белый/зелёный), низ тусклый
                    let color;
                    if (j === 0) {
                        // Первый символ - самый яркий (белый)
                        color = `rgba(255, 255, 255, ${Math.min(opacity + 0.2, 1)})`;
                    } else if (j === 1) {
                        // Второй - ярко-зелёный
                        color = `rgba(0, 255, 65, ${opacity * 0.9})`;
                    } else if (j < 4) {
                        // Следующие несколько - зелёные
                        color = `rgba(0, 255, 65, ${opacity * 0.6})`;
                    } else {
                        // Остальные - тёмно-зелёные
                        color = `rgba(0, 255, 65, ${opacity * 0.2})`;
                    }
                    
                    this.ctx.fillStyle = color;
                    
                    // Добавляем свечение для первых символов
                    if (j < 2) {
                        this.ctx.shadowBlur = j === 0 ? 15 : 8;
                        this.ctx.shadowColor = j === 0 ? 
                            'rgba(255, 255, 255, 0.9)' : 
                            'rgba(0, 255, 65, 0.8)';
                    } else {
                        this.ctx.shadowBlur = 0;
                    }
                    
                    // Рисуем символ
                    this.ctx.fillText(text, x, charY);
                    
                    // Сброс тени
                    this.ctx.shadowBlur = 0;
                }
            }
            
            // Движение капли
            this.drops[i] += this.speeds[i];
            
            // Сброс капли
            if (this.drops[i] * this.fontSize > this.canvas.height + this.opacities[i].length * this.fontSize) {
                this.drops[i] = -this.opacities[i].length;
                this.speeds[i] = 0.5 + Math.random() * 1.5;
                
                // Обновление опacности для новой капли
                const length = Math.floor(Math.random() * 20) + 10;
                this.opacities[i] = [];
                for (let j = 0; j < length; j++) {
                    this.opacities[i].push(0.3 + Math.random() * 0.7);
                }
            }
        }
        
        // Добавляем дополнительные эффекты (реже для производительности)
        if (Math.random() > 0.95) {
            this.drawGrid();
        }
    }

    drawGrid() {
        // Сетка для эффекта глубины (упрощённая версия)
        this.ctx.strokeStyle = 'rgba(0, 255, 65, 0.03)';
        this.ctx.lineWidth = 1;
        
        const gridSize = 100;
        const offset = Date.now() * 0.01 % gridSize;
        
        // Горизонтальные линии
        for (let y = -gridSize + offset; y < this.canvas.height; y += gridSize) {
            this.ctx.beginPath();
            this.ctx.moveTo(0, y);
            this.ctx.lineTo(this.canvas.width, y);
            this.ctx.stroke();
        }
    }

    animate() {
        this.draw();
        this.animationId = requestAnimationFrame(() => this.animate());
    }

    destroy() {
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
        }
    }
}

// Инициализация при загрузке страницы
document.addEventListener('DOMContentLoaded', () => {
    window.matrixEffect = new MatrixEffect('matrix-canvas');
});
