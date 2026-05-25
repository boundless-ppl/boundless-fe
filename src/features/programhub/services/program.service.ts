import { API_CONFIG } from "@/lib/api-config";
import type { ProgramDetail, ProgramListParams, ProgramListResponse } from "@/lib/api-types";

export class ProgramApiError extends Error {
  constructor(
    message: string,
    public statusCode: number,
  ) {
    super(message);
  }
}

type RequestOptions = {
  signal?: AbortSignal;
};

function getTodayDateString() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

async function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    const body = await response.json().catch(() => ({ error: response.statusText }));
    throw new ProgramApiError(body.error ?? "Request failed", response.status);
  }
  return response.json() as Promise<T>;
}

export async function getPrograms(
  params: ProgramListParams = {},
  options: RequestOptions = {},
): Promise<ProgramListResponse> {
  const {
    page = 1,
    page_size = 12,
    search,
    negara,
    deadline_from = getTodayDateString(),
    sort_by = "deadline",
    sort_order = "asc",
  } = params;

  const query = new URLSearchParams({
    page: String(page),
    page_size: String(page_size),
    deadline_from,
    sort_by,
    sort_order,
    ...(search ? { search } : {}),
    ...(negara ? { negara } : {}),
  });

  const url = `${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.PROGRAMS.BASE}?${query.toString()}`;
  const response = await fetch(url, {
    headers: { Accept: "application/json" },
    signal: options.signal,
  });

  return handleResponse<ProgramListResponse>(response);
}

export async function getProgramById(
  id: string,
  options: RequestOptions = {},
): Promise<ProgramDetail> {
  const url = `${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.PROGRAMS.BY_ID(id)}`;
  const response = await fetch(url, {
    headers: { Accept: "application/json" },
    signal: options.signal,
  });

  return handleResponse<ProgramDetail>(response);
}
