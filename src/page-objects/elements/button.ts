import { BaseElement } from "./baseElement";
import { Page } from "playwright";
import { delay } from "../../helpers/waiters";

export class Button extends BaseElement {
  constructor(page: Page, buttonLocator: string, index: number = 0) {
    super(page, buttonLocator, index);
  }

  async waitForDisabled(timeoutInSeconds = 2, retries = 20): Promise<void> {
    let counter = 0;
    while (await this.isEnabled()) {
      if (counter > retries) {
        throw new Error(`Button is not disabled within ${timeoutInSeconds * 1000}ms`);
      }
      await delay(timeoutInSeconds * 1000);
      counter++;
    }
  }
}
