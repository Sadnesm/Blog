(function() {
    window.API_BASE = '/api';

    window.request = async function(url, method = 'GET', body = null) {
        const headers = { 'Content-Type': 'application/json' };
        const accessToken = localStorage.getItem('access_token');

        if (accessToken) {
            headers['Authorization'] = `Bearer ${accessToken}`;
        }

        const options = { method, headers };
        if (body) options.body = JSON.stringify(body);

        try {
            let response = await fetch(`${window.API_BASE}${url}`, options);

            // Если 401 (токен протух), пытаемся обновить
            if (response.status === 401) {
                const refreshed = await refreshTokens();
                if (refreshed) {
                    const newAccessToken = localStorage.getItem('access_token');
                    options.headers['Authorization'] = `Bearer ${newAccessToken}`;
                    response = await fetch(`${window.API_BASE}${url}`, options);
                }
            }

            return response;
        } catch (error) {
            console.error("Fetch error:", error);
            throw error;
        }
    };

    async function refreshTokens() {
        const refresh = localStorage.getItem('refresh_token');
        if (!refresh) return false;

        try {
            const response = await fetch(`${window.API_BASE}/token/refresh/`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ refresh })
            });

            if (response.ok) {
                const data = await response.json();
                localStorage.setItem('access_token', data.access);
                console.log("Token refreshed successfully");
                return true;
            }
        } catch (e) {
            console.error("Refresh token error:", e);
        }

        localStorage.removeItem('access_token');
        localStorage.removeItem('refresh_token');
        return false;
    }
})();