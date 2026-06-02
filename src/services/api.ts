import axios, { AxiosInstance, InternalAxiosRequestConfig } from 'axios';

const baseURL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api';

const api: AxiosInstance = axios.create({
    baseURL
});

api.interceptors.request.use(
    (config: InternalAxiosRequestConfig) => {
        const token = localStorage.getItem(localStorageKeyToken);

        if (token) {
            config.headers = config.headers || {};

            config.headers.Authorization = `Bearer ${token}`;
        }

        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

api.interceptors.response.use(
    (response) => response,
    (error) => {
        // Verifica se o erro é 401 (Não autorizado)
        const isUnauthorized = error.response && error.response.status === 401;
        // Verifica se NÃO estamos na página de login para evitar o loop de refresh
        const isNotOnLoginPage = window.location.pathname !== '/login';

        if (isUnauthorized && isNotOnLoginPage) {
            console.error('Sessão expirada ou inválida. Redirecionando para o login.')
            localStorage.removeItem(localStorageKeyToken);
            window.location.href = '/login';
        }
        // Para todos os outros erros (incluindo 401 na página de login), apenas rejeita a promessa.
        // Isso permite que o bloco .catch() local (na página de login) lide com o erro.
        return Promise.reject(error);
    }
);

export const localStorageKeyToken = 'token';
export default api;