const { ipcRenderer } = require('electron');

class Browser {
    constructor() {
        this.tabs = [];
        this.activeTabId = null;
        this.tabCounter = 0;
        this.init();
    }

    init() {
        this.setupWindowControls();
        this.setupEventListeners();
        this.createNewTab('about:blank', true);
    }

    // Настройка кнопок управления окном
    setupWindowControls() {
        document.getElementById('minimize-btn').addEventListener('click', () => {
            ipcRenderer.send('window-minimize');
        });

        document.getElementById('maximize-btn').addEventListener('click', () => {
            ipcRenderer.send('window-maximize');
        });

        document.getElementById('close-btn').addEventListener('click', () => {
            ipcRenderer.send('window-close');
        });
    }

    // Настройка обработчиков событий
    setupEventListeners() {
        // Кнопка новой вкладки
        document.getElementById('new-tab-btn').addEventListener('click', () => {
            this.createNewTab('about:blank', true);
        });

        // Навигационные кнопки
        document.getElementById('back-btn').addEventListener('click', () => {
            this.goBack();
        });

        document.getElementById('forward-btn').addEventListener('click', () => {
            this.goForward();
        });

        document.getElementById('reload-btn').addEventListener('click', () => {
            this.reload();
        });

        // Поле адреса
        const addressBar = document.getElementById('address-bar');
        addressBar.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                this.navigate(addressBar.value);
            }
        });

        // Стартовая страница - поиск
        const startSearch = document.getElementById('start-search');
        startSearch.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                this.handleSearch(startSearch.value);
            }
        });

        document.getElementById('start-search-btn').addEventListener('click', () => {
            this.handleSearch(startSearch.value);
        });

        // Быстрые ссылки
        document.querySelectorAll('.quick-link').forEach(link => {
            link.addEventListener('click', () => {
                const url = link.getAttribute('data-url');
                this.navigate(url);
            });
        });

        // URL строка
        const urlInput = document.getElementById('url-input');
        if (urlInput) {
            urlInput.addEventListener('keydown', (e) => {
                if (e.key === 'Enter') {
                    this.navigate(urlInput.value);
                }
            });
        }

        // Обработка изменения размера окна
        window.addEventListener('resize', () => {
            this.updateWebViewSize();
        });
    }

    // Создание новой вкладки
    createNewTab(url, activate = false) {
        const tabId = ++this.tabCounter;
        const tab = {
            id: tabId,
            url: url === 'about:blank' ? null : url,
            title: 'Новая вкладка',
            loading: false,
            canGoBack: false,
            canGoForward: false
        };

        this.tabs.push(tab);

        // Создание элемента вкладки
        const tabElement = this.createTabElement(tab);
        const tabsWrapper = document.getElementById('tabs-wrapper');
        tabsWrapper.appendChild(tabElement);

        // Создание WebView
        const webview = this.createWebView(tab);
        const contentArea = document.getElementById('content-area');
        contentArea.appendChild(webview);

        if (activate) {
            this.switchTab(tabId);
        }

        // Если это стартовая страница
        if (!url || url === 'about:blank') {
            this.showStartPage();
        }

        return tab;
    }

    // Создание элемента вкладки
    createTabElement(tab) {
        const tabDiv = document.createElement('div');
        tabDiv.className = 'tab';
        tabDiv.dataset.tabId = tab.id;

        const favicon = document.createElement('img');
        favicon.className = 'tab-favicon';
        favicon.src = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16"><rect width="16" height="16" fill="%237b2ff7"/></svg>';
        favicon.onerror = () => {
            favicon.style.display = 'none';
        };

        const title = document.createElement('span');
        title.className = 'tab-title';
        title.textContent = tab.title;

        const closeBtn = document.createElement('button');
        closeBtn.className = 'tab-close';
        closeBtn.innerHTML = '×';
        closeBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            this.closeTab(tab.id);
        });

        tabDiv.appendChild(favicon);
        tabDiv.appendChild(title);
        tabDiv.appendChild(closeBtn);

        tabDiv.addEventListener('click', () => {
            this.switchTab(tab.id);
        });

        return tabDiv;
    }

    // Создание WebView
    createWebView(tab) {
        const webview = document.createElement('webview');
        webview.id = `webview-${tab.id}`;
        webview.src = tab.url || 'about:blank';
        webview.style.display = 'none';
        webview.preload = './js/webview-preload.js';

        // Обработка событий WebView
        webview.addEventListener('did-start-loading', () => {
            tab.loading = true;
            this.updateTabUI(tab);
            this.showLoadingBar();
        });

        webview.addEventListener('did-stop-loading', () => {
            tab.loading = false;
            this.updateTabUI(tab);
            this.hideLoadingBar();
        });

        webview.addEventListener('page-title-updated', (e) => {
            tab.title = e.title || 'Без названия';
            this.updateTabUI(tab);
        });

        webview.addEventListener('page-favicon-updated', (e) => {
            if (e.favicons && e.favicons.length > 0) {
                const favicon = document.querySelector(`.tab[data-tab-id="${tab.id}"] .tab-favicon`);
                if (favicon) {
                    favicon.src = e.favicons[0];
                }
            }
        });

        webview.addEventListener('did-navigate', (e) => {
            tab.url = e.url;
            this.updateAddressBar(e.url);
            this.hideStartPage();
            this.updateNavButtons(webview);
        });

        webview.addEventListener('did-navigate-in-page', (e) => {
            tab.url = e.url;
            this.updateAddressBar(e.url);
            this.updateNavButtons(webview);
        });

        webview.addEventListener('new-window', (e) => {
            this.createNewTab(e.url, true);
        });

        webview.addEventListener('did-fail-load', (e) => {
            if (e.errorCode !== -3) { // -3 = ABORTED
                console.error('Failed to load:', e);
            }
        });

        return webview;
    }

    // Переключение вкладки
    switchTab(tabId) {
        // Обновление активной вкладки
        document.querySelectorAll('.tab').forEach(tab => {
            tab.classList.remove('active');
        });

        const tabElement = document.querySelector(`.tab[data-tab-id="${tabId}"]`);
        if (tabElement) {
            tabElement.classList.add('active');
        }

        // Скрытие всех WebView
        document.querySelectorAll('webview').forEach(webview => {
            webview.style.display = 'none';
        });

        // Показ активного WebView
        const activeWebview = document.getElementById(`webview-${tabId}`);
        if (activeWebview) {
            activeWebview.style.display = 'inline-flex';
            this.activeTabId = tabId;

            const tab = this.tabs.find(t => t.id === tabId);
            if (tab && tab.url) {
                this.updateAddressBar(tab.url);
                this.updateNavButtons(activeWebview);
            } else {
                document.getElementById('address-bar').value = '';
                this.showStartPage();
            }
        }
    }

    // Закрытие вкладки
    closeTab(tabId) {
        const tabIndex = this.tabs.findIndex(t => t.id === tabId);
        if (tabIndex === -1) return;

        // Если закрывается последняя вкладка, создаём новую
        if (this.tabs.length === 1) {
            this.createNewTab('about:blank', true);
        }

        // Удаление WebView
        const webview = document.getElementById(`webview-${tabId}`);
        if (webview) {
            webview.remove();
        }

        // Удаление элемента вкладки
        const tabElement = document.querySelector(`.tab[data-tab-id="${tabId}"]`);
        if (tabElement) {
            tabElement.remove();
        }

        // Удаление из массива
        this.tabs.splice(tabIndex, 1);

        // Переключение на другую вкладку
        if (this.activeTabId === tabId) {
            if (this.tabs.length > 0) {
                const newActiveTab = tabIndex > 0 ? this.tabs[tabIndex - 1] : this.tabs[0];
                this.switchTab(newActiveTab.id);
            }
        }
    }

    // Обновление UI вкладки
    updateTabUI(tab) {
        const tabElement = document.querySelector(`.tab[data-tab-id="${tab.id}"]`);
        if (tabElement) {
            const titleElement = tabElement.querySelector('.tab-title');
            if (titleElement) {
                titleElement.textContent = tab.title;
            }
        }
    }

    // Навигация
    navigate(url) {
        if (!url) return;

        // Проверка на поисковый запрос
        if (!this.isUrl(url)) {
            url = this.formatSearchUrl(url);
        } else if (!url.startsWith('http://') && !url.startsWith('https://')) {
            url = 'https://' + url;
        }

        const activeTab = this.tabs.find(t => t.id === this.activeTabId);
        if (activeTab) {
            const webview = document.getElementById(`webview-${this.activeTabId}`);
            if (webview) {
                webview.src = url;
                this.hideStartPage();
            }
        } else {
            this.createNewTab(url, true);
        }
    }

    // Обработка поиска
    handleSearch(query) {
        if (!query.trim()) return;
        const searchUrl = this.formatSearchUrl(query);
        this.navigate(searchUrl);
    }

    // Форматирование URL поиска
    formatSearchUrl(query) {
        // Используем DuckDuckGo для поиска
        return `https://duckduckgo.com/?q=${encodeURIComponent(query)}`;
    }

    // Проверка, является ли строка URL
    isUrl(str) {
        try {
            new URL(str);
            return true;
        } catch {
            // Проверка на доменное имя
            const urlPattern = /^(www\.)?[a-z0-9]+([\-\.]{1}[a-z0-9]+)*\.[a-z]{2,}([\/\?].*)?$/i;
            return urlPattern.test(str);
        }
    }

    // Обновление адресной строки
    updateAddressBar(url) {
        const addressBar = document.getElementById('address-bar');
        if (addressBar) {
            addressBar.value = url;
        }
    }

    // Обновление кнопок навигации
    updateNavButtons(webview) {
        try {
            const backBtn = document.getElementById('back-btn');
            const forwardBtn = document.getElementById('forward-btn');
            
            if (webview) {
                backBtn.disabled = !webview.canGoBack();
                forwardBtn.disabled = !webview.canGoForward();
            } else {
                backBtn.disabled = true;
                forwardBtn.disabled = true;
            }
        } catch (e) {
            console.error('Error updating nav buttons:', e);
        }
    }

    // Назад
    goBack() {
        const webview = document.getElementById(`webview-${this.activeTabId}`);
        if (webview && webview.canGoBack()) {
            webview.goBack();
        }
    }

    // Вперёд
    goForward() {
        const webview = document.getElementById(`webview-${this.activeTabId}`);
        if (webview && webview.canGoForward()) {
            webview.goForward();
        }
    }

    // Перезагрузка
    reload() {
        const webview = document.getElementById(`webview-${this.activeTabId}`);
        if (webview) {
            webview.reload();
        }
    }

    // Показать стартовую страницу
    showStartPage() {
        document.getElementById('start-page').classList.remove('hidden');
    }

    // Скрыть стартовую страницу
    hideStartPage() {
        document.getElementById('start-page').classList.add('hidden');
    }

    // Показать индикатор загрузки
    showLoadingBar() {
        let loadingBar = document.querySelector('.loading');
        if (!loadingBar) {
            loadingBar = document.createElement('div');
            loadingBar.className = 'loading';
            document.querySelector('.browser-container').appendChild(loadingBar);
        }
    }

    // Скрыть индикатор загрузки
    hideLoadingBar() {
        const loadingBar = document.querySelector('.loading');
        if (loadingBar) {
            loadingBar.remove();
        }
    }

    // Обновление размера WebView
    updateWebViewSize() {
        const activeWebview = document.getElementById(`webview-${this.activeTabId}`);
        if (activeWebview) {
            // Размер обновится автоматически через CSS
        }
    }
}

// Инициализация браузера
document.addEventListener('DOMContentLoaded', () => {
    window.browser = new Browser();
});

