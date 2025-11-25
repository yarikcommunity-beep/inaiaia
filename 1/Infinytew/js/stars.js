// Генерация звёздного неба
class StarsGenerator {
    constructor(containerId) {
        this.container = document.getElementById(containerId);
        this.stars = [];
        this.fallingStars = [];
        this.init();
    }

    init() {
        this.createStaticStars();
        this.startFallingStars();
        this.startMeteors();
        this.createPulseStars();
    }

    // Создание статичных звёзд в хакерском стиле
    createStaticStars() {
        const starCount = 250;
        
        for (let i = 0; i < starCount; i++) {
            const star = document.createElement('div');
            star.className = 'star';
            
            // Случайный размер
            const size = Math.random();
            if (size < 0.7) {
                star.classList.add('small');
            } else if (size < 0.9) {
                star.classList.add('medium');
            } else {
                star.classList.add('large');
            }
            
            // Случайная позиция
            star.style.left = Math.random() * 100 + '%';
            star.style.top = Math.random() * 100 + '%';
            
            // Случайная задержка анимации для мерцания
            star.style.animationDelay = Math.random() * 5 + 's';
            star.style.animationDuration = (2 + Math.random() * 3) + 's';
            
            // Случайная яркость для хакерского эффекта
            const brightness = 0.3 + Math.random() * 0.7;
            star.style.opacity = brightness;
            
            // Добавляем случайное мерцание
            const twinkleIntensity = 0.5 + Math.random() * 0.5;
            star.style.setProperty('--twinkle-intensity', twinkleIntensity);
            
            this.container.appendChild(star);
            this.stars.push(star);
        }
    }

    // Падающие звёзды
    startFallingStars() {
        const createFallingStar = () => {
            const star = document.createElement('div');
            star.className = 'falling-star';
            
            const startX = Math.random() * window.innerWidth;
            star.style.left = startX + 'px';
            star.style.top = '-100px';
            
            // Случайный угол падения
            const angle = 45 + (Math.random() * 20 - 10);
            const duration = 1500 + Math.random() * 1500; // 1.5-3 секунды
            star.style.animationDuration = duration + 'ms';
            star.style.transform = `rotate(${angle}deg)`;
            
            this.container.appendChild(star);
            
            setTimeout(() => {
                if (star.parentNode) {
                    star.parentNode.removeChild(star);
                }
            }, duration);
        };

        // Создаём падающую звёзду каждые 2-5 секунд
        setInterval(() => {
            if (Math.random() > 0.4) {
                createFallingStar();
            }
        }, 2000);
    }

    // Метеоры
    startMeteors() {
        const createMeteor = () => {
            const meteor = document.createElement('div');
            meteor.className = 'meteor';
            
            const startX = Math.random() * window.innerWidth;
            meteor.style.left = startX + 'px';
            meteor.style.top = '-100px';
            
            const duration = 1500 + Math.random() * 1000; // 1.5-2.5 секунды
            meteor.style.animationDuration = duration + 'ms';
            
            this.container.appendChild(meteor);
            
            setTimeout(() => {
                if (meteor.parentNode) {
                    meteor.parentNode.removeChild(meteor);
                }
            }, duration);
        };

        // Создаём метеор каждые 5-10 секунд
        setInterval(() => {
            if (Math.random() > 0.6) {
                createMeteor();
            }
        }, 5000);
    }

    // Пульсирующие звёзды (крупные)
    createPulseStars() {
        const pulseCount = 15;
        
        for (let i = 0; i < pulseCount; i++) {
            const star = document.createElement('div');
            star.className = 'pulse-star';
            
            star.style.left = Math.random() * 100 + '%';
            star.style.top = Math.random() * 100 + '%';
            star.style.animationDelay = Math.random() * 2 + 's';
            
            this.container.appendChild(star);
        }
    }
}

// Инициализация при загрузке страницы
document.addEventListener('DOMContentLoaded', () => {
    new StarsGenerator('stars-container');
});

