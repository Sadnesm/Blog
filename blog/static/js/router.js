
window.initRouter = function() {
    console.log("Инициализация роутера...");

    if (typeof window.loadArticles !== 'function') {
        console.error("Ошибка: функции из app.js не загружены. Проверьте порядок в base.html");
        return;
    }

    window.routes = {
        '/': window.loadArticles,
        '/article': window.loadArticleDetail,
        '/login': window.loadLoginView,
        '/create': window.loadCreateArticleView
    };

    // Обработка переходов
    window.handleRoute = function(path, id) {
        const view = window.routes[path] || window.routes['/'];
        view(id);
    };

    window.navigate = function(path, id = null) {
        const url = id ? `${path}?id=${id}` : path;
        window.history.pushState({ path, id }, "", url);
        window.handleRoute(path, id);
    };

    // Слушатель кликов по ссылкам
    document.addEventListener('click', e => {
        const link = e.target.closest('[data-link]');
        if (link) {
            e.preventDefault();
            const path = link.getAttribute('href');
            window.navigate(path);
        }
    });

    // Слушатель кнопки "Назад"
    window.onpopstate = (event) => {
        const state = event.state || { path: '/' };
        window.handleRoute(state.path, state.id);
    };

    window.handleRoute(window.location.pathname);
};

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', window.initRouter);
} else {
    window.initRouter();
}