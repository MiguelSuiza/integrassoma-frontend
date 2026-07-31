import axios from 'axios';

// Función para crear clientes con interceptores configurados
const createAxiosInstance = (baseURL: string) => {
  const instance = axios.create({
    baseURL,
    headers: {
      'Content-Type': 'application/json',
    },
  });

  // Interceptor para inyectar el Token
  instance.interceptors.request.use(
    (config) => {
      if (typeof window !== 'undefined') {
        const token = localStorage.getItem('jwt_token');
        if (token && config.headers) {
          config.headers.Authorization = `Bearer ${token}`;
        }
      }
      return config;
    },
    (error) => Promise.reject(error)
  );

  // Interceptor para procesar respuestas y errores 401
  instance.interceptors.response.use(
    (response) => response.data,
    (error) => {
      if (error.response) {
        if (error.response.status === 401) {
          if (typeof window !== 'undefined') {
            localStorage.removeItem('jwt_token');
            window.location.href = '/login';
          }
        }
        return Promise.reject(error.response.data || error.response);
      }
      return Promise.reject({ message: 'El servidor no responde (Revisar CORS o SSL).' });
    }
  );

  return instance;
};

// Exportamos los clientes específicos para cada microservicio
export const authClient = createAxiosInstance(process.env.NEXT_PUBLIC_AUTH_API_URL || 'https://localhost:7195/api');
export const apiClient = createAxiosInstance(process.env.NEXT_PUBLIC_CORE_API_URL || 'https://localhost:7200/api');
