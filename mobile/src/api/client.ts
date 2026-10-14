import Constants from 'expo-constants';
import { Platform } from 'react-native';

// Endereço do Gateway. Pode ser fixado com EXPO_PUBLIC_API_URL (ex.: http://192.168.0.10:8080).
// Sem ele: no navegador usa o mesmo host da página; no celular, o IP da máquina que roda o Expo.
function resolveBaseUrl() {
  const fromEnv = process.env.EXPO_PUBLIC_API_URL;
  if (fromEnv) return fromEnv.replace(/\/$/, '');
  if (Platform.OS === 'web' && typeof window !== 'undefined') return `http://${window.location.hostname}:8080`;
  const host = Constants.expoConfig?.hostUri?.split(':')[0];
  if (host) return `http://${host}:8080`;
  return Platform.OS === 'android' ? 'http://10.0.2.2:8080' : 'http://localhost:8080';
}

export const API_URL = resolveBaseUrl();

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

// No navegador o JWT fica num cookie HttpOnly que o Auth Service grava no login: o JavaScript da página nunca
// o vê e o navegador o envia sozinho. No celular não há esse cookie, então o token vai em memória no header.
const USE_COOKIE = Platform.OS === 'web';

let token: string | null = null;
let signedIn = false;
let onUnauthorized: (() => void) | null = null;

export function setSession(active: boolean, bearer: string | null = null) {
  signedIn = active;
  token = active && !USE_COOKIE ? bearer : null;
}

// Chamado quando uma rota autenticada responde 401 (token expirado): a store encerra a sessão.
export function setUnauthorizedHandler(fn: (() => void) | null) {
  onUnauthorized = fn;
}

type Method = 'GET' | 'POST' | 'PUT' | 'DELETE';

export async function request<T>(method: Method, path: string, body?: unknown): Promise<T> {
  const headers: Record<string, string> = {};
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;

  let res: Response;
  try {
    res = await fetch(API_URL + path, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      credentials: USE_COOKIE ? 'include' : undefined,
    });
  } catch {
    throw new ApiError(0, `Não foi possível falar com o servidor (${API_URL}). Verifique se o Gateway está no ar.`);
  }

  if (res.status === 401 && signedIn) onUnauthorized?.();

  const text = await res.text();
  const data = text ? safeJson(text) : null;
  if (!res.ok) {
    const message = (data as { message?: string } | null)?.message ?? `Erro ${res.status} ao chamar ${path}.`;
    throw new ApiError(res.status, message);
  }
  return data as T;
}

function safeJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

export const errorMessage = (e: unknown) => (e instanceof Error ? e.message : 'Algo deu errado. Tente de novo.');
