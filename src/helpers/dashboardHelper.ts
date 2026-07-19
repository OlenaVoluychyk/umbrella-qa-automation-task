import { DashboardService } from "../services";
import { APIRequestContext, Page } from "@playwright/test";

export class DashboardHelper {
  private readonly requestContext: APIRequestContext;
  private readonly page: Page;

  constructor(page: Page) {
    this.requestContext = page.request;
    this.page = page;
  }

  get dashboardService(): DashboardService {
    return new DashboardService(this.requestContext);
  }

  private formatDate(date: string): string {
    if (!date) {
      return date;
    }
    const [year, month, day] = date.split("-");
    return `${day}.${month}.${year}`;
  }

  async getDashboards(): Promise<string[][]> {
    const res = await this.dashboardService.getDashboards();
    return res.data
      .sort((a: any, b: any) => a.name.localeCompare(b.name))
      .map((dashboard: any) => [
        dashboard.name,
        dashboard.createdBy,
        this.formatDate(dashboard.creationDate),
        this.formatDate(dashboard.updatedTime),
        `${dashboard.accountName}\n${dashboard.accountId}`,
        `${dashboard.setting.level === "ROLES" ? "Specific roles" : "Everyone"}`,
      ]);
  }
}
