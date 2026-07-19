import { Download, Page } from "playwright";
import { expect } from "playwright/test";

export abstract class BasePage {
  url: string;
  page: Page;

  protected constructor(
    page: Page,
    url: string,
    options?: { fullUrl?: string },
    testId: string = "No test id",
  ) {
    this.page = page;
    if (options?.fullUrl) {
      this.url = options.fullUrl;
    } else {
      this.url = `${process.env.BASE_URL}${url}`;
    }
  }

  async navigateTo(
    url?: string,
    waitType = "load" as "load" | "domcontentloaded" | "networkidle",
    timeout = 30_000,
  ): Promise<void> {
    const finalUrl = url ? `${this.url}${url}` : this.url;
    await this.page.goto(finalUrl, { waitUntil: waitType, timeout });
  }

  async waitSeconds(x: number): Promise<void> {
    return await this.page.waitForTimeout(x * 1000);
  }

  async waitForDownload(): Promise<Download> {
    return await this.page.waitForEvent("download");
  }

  async getCurrentUrl(): Promise<string> {
    return this.page.url();
  }

  async waitForUrlToContain(url: string, isContain: boolean = true): Promise<void> {
    isContain
      ? await expect.soft(this.page).toHaveURL(new RegExp(url), { timeout: 30000 })
      : await expect.soft(this.page).not.toHaveURL(new RegExp(url), { timeout: 30000 });
  }

  async waitForUrl(url?: string): Promise<void> {
    url = url ? url : this.url;
    await expect.soft(this.page).toHaveURL(url, { timeout: 30000 });
  }

  async close() {
    return this.page.close();
  }

  async reload(timeout = 30_000): Promise<void> {
    await this.page.reload({ waitUntil: "load" });
  }

  async waitForPageEvent(optionsOrPredicate?: Record<string, unknown>): Promise<any> {
    return await this.page.context().waitForEvent("page", optionsOrPredicate);
  }

  async waitForLoadState(
    state?: "load" | "domcontentloaded" | "networkidle",
    options?: { timeout?: number },
  ): Promise<void> {
    await this.page.waitForLoadState(state, options);
  }

  async getTextWithoutChildElements(selector: string): Promise<string[]> {
    return await this.page.$$eval(selector, (labels) =>
      // @ts-ignore
      labels.map((label) => label.childNodes[0].nodeValue.trim()),
    );
  }

  async typeAndClickEnter(text: string): Promise<void> {
    await this.page.keyboard.type(text);
    await this.page.keyboard.press("Enter");
  }

  async typeWithKeyboard(valueText: string): Promise<void> {
    await this.page.keyboard.type(valueText.toString());
  }

  async pressOnKeyboard(key: string): Promise<void> {
    await this.page.keyboard.press(key);
  }

  async getButtonByText(text: string) {
    return this.page.getByRole("button", { name: text });
  }
}
