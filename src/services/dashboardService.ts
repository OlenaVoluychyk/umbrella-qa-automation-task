import { BaseHttpService } from "./baseHTTPService";
import { APIRequestContext } from "@playwright/test";
import { HttpResponse } from "../data/interfaces";

export class DashboardService extends BaseHttpService {
  constructor(requestContext: APIRequestContext) {
    super(requestContext, "/usage/custom-dashboard");
  }

  async getDashboards(): Promise<HttpResponse> {
    const requestObj = {
      url: "dashboards",
    };
    return await this.get(requestObj);
  }
}
