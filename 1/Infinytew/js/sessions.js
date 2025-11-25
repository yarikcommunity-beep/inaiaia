// Управление сессиями
class SessionManager {
    constructor() {
        this.sessions = JSON.parse(localStorage.getItem('browserSessions') || '[]');
        this.nextId = parseInt(localStorage.getItem('nextSessionId') || '1');
        this.countries = [
            { code: 'US', name: 'United States', flag: '🇺🇸' },
            { code: 'GB', name: 'United Kingdom', flag: '🇬🇧' },
            { code: 'DE', name: 'Germany', flag: '🇩🇪' },
            { code: 'FR', name: 'France', flag: '🇫🇷' },
            { code: 'JP', name: 'Japan', flag: '🇯🇵' },
            { code: 'RU', name: 'Russia', flag: '🇷🇺' },
            { code: 'CN', name: 'China', flag: '🇨🇳' },
            { code: 'BR', name: 'Brazil', flag: '🇧🇷' },
            { code: 'NL', name: 'Netherlands', flag: '🇳🇱' },
            { code: 'SE', name: 'Sweden', flag: '🇸🇪' },
            { code: 'CA', name: 'Canada', flag: '🇨🇦' },
            { code: 'AU', name: 'Australia', flag: '🇦🇺' }
        ];
        this.init();
    }

    init() {
        this.render();
        this.setupEventListeners();
    }

    setupEventListeners() {
        document.getElementById('create-session-btn').addEventListener('click', () => {
            this.createSession();
        });
    }

    generateIP() {
        return `${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}`;
    }

    generateSessionId() {
        return Math.random().toString(36).substring(2, 10).toUpperCase();
    }

    getRandomCountry() {
        return this.countries[Math.floor(Math.random() * this.countries.length)];
    }

    createSession() {
        const country = this.getRandomCountry();
        const session = {
            id: this.nextId++,
            sessionId: this.generateSessionId(),
            ip: this.generateIP(),
            country: country.name,
            countryCode: country.code,
            flag: country.flag,
            active: false,
            createdAt: new Date().toISOString(),
            lastUsed: null
        };

        this.sessions.push(session);
        this.save();
        this.render();
        
        // Анимация появления
        setTimeout(() => {
            const card = document.querySelector(`[data-session-id="${session.id}"]`);
            if (card) {
                card.style.animation = 'slideInRight 0.4s ease-out';
            }
        }, 10);
    }

    deleteSession(sessionId) {
        const index = this.sessions.findIndex(s => s.id === sessionId);
        if (index !== -1) {
            // Анимация удаления
            const card = document.querySelector(`[data-session-id="${sessionId}"]`);
            if (card) {
                card.style.animation = 'fadeOut 0.3s ease-out';
                setTimeout(() => {
                    this.sessions.splice(index, 1);
                    this.save();
                    this.render();
                }, 300);
            }
        }
    }

    toggleSession(sessionId) {
        const session = this.sessions.find(s => s.id === sessionId);
        if (session) {
            // Если активируем эту сессию, деактивируем остальные
            if (!session.active) {
                this.sessions.forEach(s => s.active = false);
                session.lastUsed = new Date().toISOString();
            }
            session.active = !session.active;
            this.save();
            this.render();
        }
    }

    save() {
        localStorage.setItem('browserSessions', JSON.stringify(this.sessions));
        localStorage.setItem('nextSessionId', this.nextId.toString());
    }

    render() {
        const container = document.getElementById('sessions-list');
        if (!container) return;

        if (this.sessions.length === 0) {
            container.innerHTML = `
                <div class="empty-sessions">
                    <p>Нет созданных сессий</p>
                    <span>Создайте новую сессию, чтобы начать работу</span>
                </div>
            `;
            return;
        }

        const formatDate = (dateString) => {
            const date = new Date(dateString);
            const now = new Date();
            const diff = now - date;
            const hours = Math.floor(diff / (1000 * 60 * 60));
            
            if (hours < 1) {
                const minutes = Math.floor(diff / (1000 * 60));
                return `${minutes} мин назад`;
            } else if (hours < 24) {
                return `${hours} ч назад`;
            } else {
                const days = Math.floor(hours / 24);
                return `${days} дн назад`;
            }
        };

        container.innerHTML = this.sessions.map(session => `
            <div class="session-card ${session.active ? 'active' : ''}" data-session-id="${session.id}">
                <div class="col-checkbox">
                    <input type="checkbox" style="accent-color: #00ff41;">
                </div>
                <div class="col-name">
                    <div class="session-info">
                        <button class="session-play-btn" onclick="window.sessionManager.toggleSession(${session.id})" title="${session.active ? 'Остановить' : 'Запустить'}">
                            ${session.active ? `
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                    <rect x="6" y="6" width="12" height="12"></rect>
                                </svg>
                            ` : `
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                    <polygon points="5 3 19 12 5 21 5 3"></polygon>
                                </svg>
                            `}
                        </button>
                        <div class="session-flag" title="${session.country}">${session.flag}</div>
                        <div class="session-details">
                            <div class="session-ip">${session.ip}</div>
                            <div class="session-id">${session.sessionId}</div>
                        </div>
                    </div>
                </div>
                <div class="col-created">
                    <div class="session-created">${formatDate(session.createdAt)}</div>
                </div>
                <div class="col-used">
                    <div class="session-used">${session.lastUsed ? formatDate(session.lastUsed) : 'Никогда'}</div>
                </div>
                <div class="col-modified">
                    <div class="session-modified">${formatDate(session.createdAt)}</div>
                </div>
                <div class="col-status">
                    <div class="session-status-text">${session.active ? 'АКТИВНА' : 'НЕАКТИВНА'}</div>
                </div>
                <div class="col-proxy">
                    <div class="session-proxy-info">
                        <div>DIRECT</div>
                        <div>${session.ip} • ${session.countryCode}</div>
                    </div>
                </div>
                <div class="col-actions">
                    <div class="session-actions">
                        <button class="session-btn delete" onclick="window.sessionManager.deleteSession(${session.id})" title="Удалить">
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <polyline points="3 6 5 6 21 6"></polyline>
                                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                            </svg>
                        </button>
                    </div>
                </div>
            </div>
        `).join('');
    }
}

// Добавляем CSS для пустого состояния
const style = document.createElement('style');
style.textContent = `
    .empty-sessions {
        text-align: center;
        padding: 40px 20px;
        color: rgba(255, 255, 255, 0.4);
    }
    .empty-sessions p {
        font-size: 14px;
        margin-bottom: 8px;
    }
    .empty-sessions span {
        font-size: 12px;
        color: rgba(255, 255, 255, 0.3);
    }
    @keyframes fadeOut {
        from {
            opacity: 1;
            transform: translateX(0);
        }
        to {
            opacity: 0;
            transform: translateX(-20px);
        }
    }
`;
document.head.appendChild(style);

// Инициализация при загрузке страницы
document.addEventListener('DOMContentLoaded', () => {
    window.sessionManager = new SessionManager();
});

