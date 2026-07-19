import { BaseElement } from "./baseElement";
import { Page } from "playwright";
import { Label } from "./label";

export class Checkbox extends BaseElement {
  constructor(page: Page, locator: string, index = 0) {
    super(page, locator, index);
  }

  get highlighted(): Label {
    throw new Error("Locator not implemented");
  }

  async check(options = { force: true }): Promise<void> {
    await this.element.check(options);
  }

  async uncheck(options = { force: true }): Promise<void> {
    await this.element.uncheck(options);
  }

  async isChecked(): Promise<boolean> {
    return (await this.element.isChecked()) || false;
  }
}
