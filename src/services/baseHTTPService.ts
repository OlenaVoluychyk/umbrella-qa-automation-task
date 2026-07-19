import { APIRequestContext } from "@playwright/test";
import { RequestConfig, HttpResponse } from "../data/interfaces";

export class BaseHttpService {
  baseUrl: string | undefined;
  protected readonly requestContext: APIRequestContext;

  constructor(requestContext: APIRequestContext, baseUrl?: string, generateUrl = true) {
    this.baseUrl = generateUrl ? `${process.env.BASE_API_URL}${baseUrl}` : baseUrl;
    this.requestContext = requestContext;
  }

  private async request(requestConfig: RequestConfig): Promise<HttpResponse> {
    const url = requestConfig.url ? `${this.baseUrl}/${requestConfig.url}` : this.baseUrl!;
    const requestData = {
      method: requestConfig.method || "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: `${process.env.TOKEN}`,
        Apikey: `${process.env.API_KEY}`,
        ...requestConfig.headers,
      },
      params: requestConfig.params || {},
      data: requestConfig.data || {},
    };
    const rawResponse = await this.requestContext.fetch(url, requestData);

    // Parse the response body
    const status = rawResponse.status();
    let data: any;
    try {
      data = await rawResponse.json();
    } catch {
      data = await rawResponse.text().catch(() => undefined);
    }
    return {
      data,
      status,
      headers: rawResponse.headers(),
      ok: rawResponse.ok(),
      raw: rawResponse,
    };
  }

  protected get(requestObj: RequestConfig): Promise<HttpResponse> {
    return this.request({ ...requestObj, method: "GET" });
  }

  protected post(requestObj: RequestConfig): Promise<HttpResponse> {
    return this.request({ ...requestObj, method: "POST" });
  }

  protected delete(requestObj: RequestConfig): Promise<HttpResponse> {
    return this.request({ ...requestObj, method: "DELETE" });
  }

  protected put(requestObj: RequestConfig): Promise<HttpResponse> {
    return this.request({ ...requestObj, method: "PUT" });
  }

  protected patch(requestObj: RequestConfig): Promise<HttpResponse> {
    return this.request({ ...requestObj, method: "PATCH" });
  }
}
