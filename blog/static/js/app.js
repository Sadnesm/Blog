// Управление авторизацией в меню
window.updateAuthUI = function() {
    const token = localStorage.getItem('access_token');
    const userMenu = document.querySelector('.user-menu');
    
    if (!userMenu) return;

    if (token) {
        userMenu.innerHTML = `
            <span class="user-greeting">Рады видеть вас!</span>
            <a href="/create" class="btn btn-primary" data-link>Создать статью</a>
            <button id="js-logout" class="btn btn-danger">Выйти</button>
        `;

        document.getElementById('js-logout').onclick = () => {
            localStorage.removeItem('access_token');
            localStorage.removeItem('refresh_token');
            window.updateAuthUI();
            if (window.navigate) window.navigate('/');
        };
    } else {
        userMenu.innerHTML = `
            <a href="/login" data-link>Войти</a>
            <a href="/register" class="btn btn-primary">Регистрация</a>
        `;
    }
};

// Список статей
window.loadArticles = async function() {
    const root = document.getElementById('app-root');
    if (!root) return;

    root.innerHTML = '<div class="loader">Загрузка новостей...</div>';

    try {
        const response = await window.request('/articles/');
        if (!response.ok) throw new Error('Ошибка сервера');
        
        const articles = await response.json();
        root.innerHTML = '<h1>Последние новости</h1>';
        
        const grid = document.createElement('div');
        grid.className = 'articles-grid';

        articles.forEach(article => {
            const card = document.createElement('div');
            card.className = 'article-card';
            const isToday = new Date(article.created_date).toDateString() === new Date().toDateString();
            const newBadge = isToday ? '<span class="badge-new">Новое!</span>' : '';

            card.innerHTML = `
                <h2><a href="/article" data-id="${article.id}" class="article-link">${article.title}</a> ${newBadge}</h2>
                <p>${article.text.substring(0, 150)}...</p>
                <div class="card-footer">
                    <span>${article.category}</span>
                    <small>${new Date(article.created_date).toLocaleDateString()}</small>
                </div>
            `;
            grid.appendChild(card);
        });
        root.appendChild(grid);

        // Вешаем события на ссылки
        document.querySelectorAll('.article-link').forEach(link => {
            link.onclick = (e) => {
                e.preventDefault();
                if (window.navigate) window.navigate('/article', link.dataset.id);
            };
        });
    } catch (error) {
        root.innerHTML = `<div class="error-msg">Не удалось загрузить новости.</div>`;
    }
};

// Детальная страница статьи
window.loadArticleDetail = async function(id) {
    const root = document.getElementById('app-root');
    root.innerHTML = '<div class="loader">Открываем...</div>';

    try {
        const response = await window.request(`/articles/${id}/`);
        const article = await response.json();

        root.innerHTML = `
            <div class="article-full">
                <button class="btn" onclick="navigate('/')">← Назад</button>
                <h1>${article.title}</h1>
                <p class="meta">Категория: ${article.category}</p>
                <div class="content">${article.text}</div>
                <hr>
                <button class="btn btn-danger" id="delete-btn">Удалить статью</button>
                <h3>Комментарии (${article.comments ? article.comments.length : 0})</h3>
                <div id="comments-list">
                
                    ${(article.comments || []).map(c => `<div class="comment"><strong>${c.author_name}</strong>: ${c.text}</div>`).join('')}
                </div>
            </div>
        `;

        if (localStorage.getItem('access_token')) {
            root.innerHTML += `
                <form id="comment-form" class="main-form">
                    <textarea name="text" placeholder="Напишите комментарий..." required></textarea>
                    <button type="submit" class="btn btn-primary">Отправить</button>
                </form>
            `;
            
            document.getElementById('comment-form').onsubmit = async (e) => {
                e.preventDefault();
                const text = e.target.text.value;
                const response = await window.request('/comments/', 'POST', { text, article: id });
                if (response.ok) window.loadArticleDetail(id); // Перезагружаем статью
            };
        }

        document.getElementById('delete-btn').onclick = async () => {
            if (confirm('Удалить?')) {
                const res = await window.request(`/articles/${id}/`, 'DELETE');
                if (res.ok) window.navigate('/');
            }
        };
        
    } catch (e) { root.innerHTML = 'Ошибка загрузки статьи'; }
};

// Форма создания
window.loadCreateArticleView = async function() {
    const root = document.getElementById('app-root');
    if (!localStorage.getItem('access_token')) {
        window.navigate('/login');
        return;
    }

    root.innerHTML = `
        <div class="form-container">
            <h1>Создать статью</h1>
            <form id="create-article-form">
                <input type="text" name="title" placeholder="Заголовок" required>
                <textarea name="text" rows="5" placeholder="Текст" required></textarea>
                <input type="text" name="category" placeholder="Категория" required>
                <button type="submit" class="btn btn-primary">Опубликовать</button>
            </form>
        </div>
    `;

    document.getElementById('create-article-form').onsubmit = async (e) => {
        e.preventDefault();
        const data = Object.fromEntries(new FormData(e.target));
        const response = await window.request('/articles/', 'POST', data);
        if (response.ok) window.navigate('/');
        else alert('Ошибка сохранения');
    };
};

// Вход
window.loadLoginView = async function() {
    const root = document.getElementById('app-root');
    root.innerHTML = `
        <div class="auth-box">
            <h1>Вход</h1>
            <form id="login-form">
                <input type="text" name="username" placeholder="Логин" required>
                <input type="password" name="password" placeholder="Пароль" required>
                <button type="submit" class="btn btn-primary">Войти</button>
                <p id="auth-error" class="error-text" style="display:none;"></p>
            </form>
        </div>
    `;

    document.getElementById('login-form').onsubmit = async (e) => {
        e.preventDefault();
        const payload = Object.fromEntries(new FormData(e.target));
        const response = await fetch('/api/token/', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        if (response.ok) {
            const tokens = await response.json();
            localStorage.setItem('access_token', tokens.access);
            localStorage.setItem('refresh_token', tokens.refresh);
            window.updateAuthUI();
            window.navigate('/');
        } else {
            document.getElementById('auth-error').innerText = 'Ошибка входа';
            document.getElementById('auth-error').style.display = 'block';
        }
    };
};

// Инициализация
document.addEventListener('DOMContentLoaded', () => {
    window.updateAuthUI();
    if (window.location.pathname === '/') window.loadArticles();
});