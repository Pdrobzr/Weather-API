import { SearchLocation, WeatherForecastResponse } from '../types/weather';

const BASE_URL = 'https://api.weatherapi.com/v1';

interface WeatherApiErrorPayload {
  error?: {
    code?: number;
    message?: string;
  };
}

export class WeatherApiError extends Error {
  readonly code?: number;
  readonly status?: number;

  constructor(message: string, code?: number, status?: number) {
    super(message);
    this.name = 'WeatherApiError';
    this.code = code;
    this.status = status;
  }
}

function getApiKey(): string {
  const key =
    import.meta.env.VITE_REACT_APP_KEY ||
    import.meta.env.VITE_WEATHER_API_KEY;

  if (!key || typeof key !== 'string' || !key.trim()) {
    throw new WeatherApiError(
      'Chave da API não configurada. Defina VITE_REACT_APP_KEY no arquivo .env.'
    );
  }

  return key.trim();
}

function mapApiErrorMessage(code?: number, fallback?: string): string {
  switch (code) {
    case 1003:
      return 'Informe o nome de uma cidade para pesquisar.';
    case 1005:
      return 'URL da requisição inválida.';
    case 1006:
      return 'Nenhuma cidade encontrada para essa pesquisa.';
    case 2006:
      return 'Chave da API inválida. Verifique VITE_REACT_APP_KEY no arquivo .env.';
    case 2007:
      return 'Limite mensal de requisições da chave da API foi excedido.';
    case 2008:
      return 'A chave da API foi desativada.';
    case 2009:
      return 'Seu plano da WeatherAPI não permite esse recurso.';
    case 9999:
      return 'Erro interno temporário da WeatherAPI. Tente novamente em instantes.';
    default:
      return fallback || 'Não foi possível carregar os dados meteorológicos.';
  }
}

async function requestJson<T>(
  endpoint: string,
  params: Record<string, string>,
  signal?: AbortSignal
): Promise<T> {
  const apiKey = getApiKey();
  const searchParams = new URLSearchParams({
    key: apiKey,
    ...params,
  });

  const url = `${BASE_URL}/${endpoint}?${searchParams.toString()}`;

  let response: Response;
  try {
    response = await fetch(url, { signal });
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') {
      throw error;
    }
    throw new WeatherApiError(
      'Sem conexão com a WeatherAPI. Verifique sua internet e tente novamente.'
    );
  }

  if (!response.ok) {
    let payload: WeatherApiErrorPayload | null = null;
    try {
      payload = (await response.json()) as WeatherApiErrorPayload;
    } catch {
      payload = null;
    }

    const apiCode = payload?.error?.code;
    const message = mapApiErrorMessage(apiCode, payload?.error?.message);
    throw new WeatherApiError(message, apiCode, response.status);
  }

  return (await response.json()) as T;
}

export async function searchLocations(
  query: string,
  signal?: AbortSignal
): Promise<SearchLocation[]> {
  const normalized = query.trim();
  if (normalized.length < 2) {
    return [];
  }

  return requestJson<SearchLocation[]>(
    'search.json',
    { q: normalized },
    signal
  );
}

export async function fetchWeatherForecast(
  query: string,
  days = 7,
  signal?: AbortSignal
): Promise<WeatherForecastResponse> {
  const normalized = query.trim();
  if (!normalized) {
    throw new WeatherApiError('Informe o nome de uma cidade para pesquisar.', 1003);
  }

  return requestJson<WeatherForecastResponse>(
    'forecast.json',
    {
      q: normalized,
      days: String(days),
      aqi: 'yes',
      alerts: 'yes',
      lang: 'pt',
    },
    signal
  );
}
