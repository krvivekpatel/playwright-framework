import axios, {
  type AxiosInstance,
  type AxiosResponse,
  type InternalAxiosRequestConfig,
} from 'axios';
import logger from './logger';
import config from '../config/config';

export interface RequestOptions {
  headers?: Record<string, string>;
  params?: Record<string, unknown>;
}

export class ApiClient {
  private readonly client: AxiosInstance;
  private authToken?: string;

  constructor(baseUrl?: string) {
    this.client = axios.create({
      baseURL: baseUrl ?? config.apiBaseUrl,
      timeout: config.timeout,
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
    });

    this.client.interceptors.request.use((req: InternalAxiosRequestConfig) => {
      logger.debug(`→ ${req.method?.toUpperCase()} ${req.baseURL}${req.url}`);
      if (this.authToken) {
        req.headers.Authorization = `Bearer ${this.authToken}`;
      }
      return req;
    });

    this.client.interceptors.response.use(
      (res: AxiosResponse) => {
        logger.debug(`← ${res.status} ${res.config.url}`);
        return res;
      },
      (error) => {
        logger.error(
          `API Error: ${error.response?.status ?? 'NETWORK'} ${error.config?.url} — ${error.message}`
        );
        throw error;
      }
    );
  }

  setAuthToken(token: string): this {
    this.authToken = token;
    return this;
  }

  clearAuthToken(): this {
    this.authToken = undefined;
    return this;
  }

  async get<T>(endpoint: string, options: RequestOptions = {}): Promise<T> {
    const res = await this.client.get<T>(endpoint, {
      headers: options.headers,
      params: options.params,
    });
    return res.data;
  }

  async post<T>(endpoint: string, data?: unknown, options: RequestOptions = {}): Promise<T> {
    const res = await this.client.post<T>(endpoint, data, { headers: options.headers });
    return res.data;
  }

  async put<T>(endpoint: string, data?: unknown, options: RequestOptions = {}): Promise<T> {
    const res = await this.client.put<T>(endpoint, data, { headers: options.headers });
    return res.data;
  }

  async delete<T>(endpoint: string, options: RequestOptions = {}): Promise<T> {
    const res = await this.client.delete<T>(endpoint, { headers: options.headers });
    return res.data;
  }
}

/** Singleton API client using the configured base URL */
export const apiClient = new ApiClient();
