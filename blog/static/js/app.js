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
            <a href="/register" class="btn btn-primary" data-link>Регистрация</a>
        `;
    }
};

window.loadArticles = async function() {
    const root = document.getElementById('app-root');
    if (!root) return;

    root.innerHTML = '<div class="loader">Загрузка новостей...</div>';

    try {
        const response = await window.request('/articles/');
        if (!response.ok) throw new Error('Ошибка сервера');
        
        const articles = await response.json();
        
        if (articles.length === 0) {
            root.innerHTML = '<h1>Последние новости</h1><p>Статей пока нет.</p>';
            return;
        }

        root.innerHTML = '<h1>Последние новости</h1>';
        const grid = document.createElement('div');
        grid.className = 'articles-grid';

        articles.forEach(article => {
            const card = document.createElement('div');
            card.className = 'article-card';
            
            const artDate = article.created_date ? new Date(article.created_date) : null;
            const isToday = artDate && artDate.toDateString() === new Date().toDateString();
            const newBadge = isToday ? '<span class="badge-new">Новое!</span>' : '';

            card.innerHTML = `
                <h2><a href="/article" data-id="${article.id}" class="article-link">${article.title}</a> ${newBadge}</h2>
                <p>${article.text ? article.text.substring(0, 150) : ''}...</p>
                <div class="card-footer">
                    <span>${article.category || 'Общее'}</span>
                    <small>${artDate ? artDate.toLocaleDateString() : ''}</small>
                </div>
            `;
            grid.appendChild(card);
        });
        root.appendChild(grid);

        document.querySelectorAll('.article-link').forEach(link => {
            link.onclick = (e) => {
                e.preventDefault();
                if (window.navigate) window.navigate('/article', link.dataset.id);
            };
        });
    } catch (error) {
        console.error(error);
        root.innerHTML = `<div class="error-msg">Не удалось загрузить новости. Проверьте соединение с сервером.</div>`;
    }
};

window.loadArticleDetail = async function(id) {
    const root = document.getElementById('app-root');
    root.innerHTML = '<div class="loader">Открываем...</div>';

    try {
        const response = await window.request(`/articles/${id}/`);
        if (!response.ok) throw new Error('Статья не найдена');
        const article = await response.json();

        root.innerHTML = `
            <div class="article-full">
                <button class="btn" id="back-btn">← Назад</button>
                <h1>${article.title}</h1>
                <p class="meta">Категория: ${article.category} | Автор: ${article.author_name || 'Аноним'}</p>
                <div class="content">${article.text}</div>
                <hr>
                <div id="admin-controls" style="display: none; margin-bottom: 20px;">
                    <button class="btn btn-danger" id="delete-btn">Удалить статью</button>
                </div>
                <h3>Комментарии (${article.comments ? article.comments.length : 0})</h3>
                <div id="comments-list">
                    ${(article.comments || []).map(c => `
                        <div class="comment">
                            <strong>${c.author_name || 'Гость'}</strong> 
                            <small>${c.date ? new Date(c.date).toLocaleString() : ''}</small>
                            <p>${c.text}</p>
                        </div>
                    `).join('')}
                </div>
                <div id="comment-form-container"></div>
            </div>
        `;

        document.getElementById('back-btn').onclick = () => window.navigate('/');

        if (localStorage.getItem('access_token')) {
            document.getElementById('admin-controls').style.display = 'block';
            document.getElementById('delete-btn').onclick = async () => {
                if (confirm('Вы уверены, что хотите удалить статью?')) {
                    const res = await window.request(`/articles/${id}/`, 'DELETE');
                    if (res.ok) window.navigate('/');
                }
            };

            const commentContainer = document.getElementById('comment-form-container');
            commentContainer.innerHTML = `
                <form id="comment-form" class="main-form" style="margin-top: 20px;">
                    <textarea name="text" placeholder="Напишите комментарий..." required></textarea>
                    <button type="submit" class="btn btn-primary">Отправить</button>
                </form>
            `;
            
            document.getElementById('comment-form').onsubmit = async (e) => {
                e.preventDefault();
                const text = e.target.text.value;
                const res = await window.request('/comments/', 'POST', { 
                    text: text, 
                    article: parseInt(id)
                });
                
                if (res.ok) {
                    window.loadArticleDetail(id);
                } else {
                    alert('Ошибка при отправке комментария');
                }
            };
        }
    } catch (e) { 
        root.innerHTML = `<div class="error-msg">Ошибка: ${e.message}</div>`; 
    }
};


window.loadCreateArticleView = async function() {
    const root = document.getElementById('app-root');
    if (!localStorage.getItem('access_token')) {
        window.navigate('/login');
        return;
    }

    root.innerHTML = `
        <div class="form-container">
            <h1>Создать новую статью</h1>
            <form id="create-article-form">
                <input type="text" name="title" placeholder="Заголовок (мин. 3 символа)" required>
                <textarea name="text" rows="8" placeholder="Текст статьи" required></textarea>
                <input type="text" name="category" placeholder="Категория (например, Технологии)" required>
                <button type="submit" class="btn btn-primary">Опубликовать</button>
            </form>
        </div>
    `;

    document.getElementById('create-article-form').onsubmit = async (e) => {
        e.preventDefault();
        const data = Object.fromEntries(new FormData(e.target));
        const response = await window.request('/articles/', 'POST', data);
        
        if (response.ok) {
            window.navigate('/');
        } else {
            const err = await response.json();
            alert('Ошибка сохранения: ' + JSON.stringify(err));
        }
    };
};

window.loadLoginView = async function() {
    const root = document.getElementById('app-root');
    root.innerHTML = `
        <div class="auth-box">
            <h1>Вход в систему</h1>
            <form id="login-form">
                <input type="text" name="username" placeholder="Логин" required>
                <input type="password" name="password" placeholder="Пароль" required>
                <button type="submit" class="btn btn-primary">Войти</button>
                <p id="auth-error" class="error-text" style="display:none; color: red; margin-top: 10px;"></p>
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
            const errBox = document.getElementById('auth-error');
            errBox.innerText = 'Неверный логин или пароль';
            errBox.style.display = 'block';
        }
    };
};

document.addEventListener('DOMContentLoaded', () => {
    window.updateAuthUI();
    if (window.location.pathname === '/') {
        window.loadArticles();
    }
});