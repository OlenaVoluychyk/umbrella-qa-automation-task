import { APIResponse } from "@playwright/test";

export interface RequestConfig {
  url?: string;
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  headers?: Record<string, string>;
  params?: Record<string, string | number | boolean>;
  data?: any;
}

export interface HttpResponse {
  data: any | ErrorResponse;
  status: number;
  headers: Record<string, string>;
  ok: boolean;
  raw: APIResponse;
}

interface ErrorResponse {
  type: string;
  instance: string;
  message: string;
  clientMessage: string;
}
