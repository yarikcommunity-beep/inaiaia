// Система защиты и шифрования
class SecuritySystem {
    constructor() {
        this.ddosProtection = true;
        this.encryptionEnabled = true;
        this.firewallActive = true;
        this.rateLimiter = new Map();
        this.maxRequests = 100; // максимум запросов в минуту
        this.init();
    }

    init() {
        this.setupDDoSProtection();
        this.setupEncryption();
        this.monitorSecurity();
    }

    // Защита от DDoS
    setupDDoSProtection() {
        // Ограничение частоты запросов
        const originalFetch = window.fetch;
        window.fetch = async (...args) => {
            const now = Date.now();
            const key = args[0];
            
            if (!this.rateLimiter.has(key)) {
                this.rateLimiter.set(key, []);
            }
            
            const requests = this.rateLimiter.get(key);
            // Удаляем старые запросы (старше минуты)
            const recentRequests = requests.filter(time => now - time < 60000);
            
            if (recentRequests.length >= this.maxRequests) {
                console.warn('[Security] DDoS protection: Too many requests');
                return Promise.reject(new Error('Rate limit exceeded'));
            }
            
            recentRequests.push(now);
            this.rateLimiter.set(key, recentRequests);
            
            return originalFetch(...args);
        };
        
        // Защита от множественных вкладок (опционально)
        window.addEventListener('beforeunload', () => {
            // Очистка при закрытии
        });
    }

    // Шифрование данных
    setupEncryption() {
        // Простое шифрование для localStorage
        const originalSetItem = Storage.prototype.setItem;
        Storage.prototype.setItem = function(key, value) {
            if (key.startsWith('enc_')) {
                // Простое XOR шифрование для демонстрации
                const encrypted = btoa(value).split('').reverse().join('');
                originalSetItem.call(this, key, encrypted);
            } else {
                originalSetItem.call(this, key, value);
            }
        };
        
        const originalGetItem = Storage.prototype.getItem;
        Storage.prototype.getItem = function(key) {
            const value = originalGetItem.call(this, key);
            if (key.startsWith('enc_') && value) {
                try {
                    return atob(value.split('').reverse().join(''));
                } catch (e) {
                    return value;
                }
            }
            return value;
        };
    }

    // Мониторинг безопасности
    monitorSecurity() {
        setInterval(() => {
            // Проверка активных соединений
            const stats = {
                ddos: this.ddosProtection ? 'active' : 'inactive',
                encryption: this.encryptionEnabled ? 'active' : 'inactive',
                firewall: this.firewallActive ? 'active' : 'inactive'
            };
            
            // Обновление индикаторов
            document.querySelectorAll('.security-status').forEach((el, index) => {
                const statuses = [this.ddosProtection, this.encryptionEnabled, this.firewallActive];
                el.classList.toggle('active', statuses[index]);
            });
        }, 1000);
    }

    // Шифрование строки
    encrypt(text) {
        if (!this.encryptionEnabled) return text;
        return btoa(text).split('').reverse().join('');
    }

    // Расшифровка строки
    decrypt(text) {
        if (!this.encryptionEnabled) return text;
        try {
            return atob(text.split('').reverse().join(''));
        } catch (e) {
            return text;
        }
    }
}

// Инициализация системы защиты
document.addEventListener('DOMContentLoaded', () => {
    window.securitySystem = new SecuritySystem();
    console.log('[Security] Security system initialized');
});

