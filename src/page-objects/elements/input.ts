import { Page } from "playwright";
import { BaseElement } from "./baseElement";

export class Input extends BaseElement {
  constructor(page: Page, locator: string, index = 0) {
    super(page, locator, index);
  }

  async fill(valueText: string): Promise<void> {
    await this.waitForVisible(10000);
    await this.element.fill(valueText);
  }

  async type(valueText: string): Promise<void> {
    for (const value of ["a", "", valueText]) {
      await this.element.fill(value.toString());
    }
  }

  async getValue(): Promise<string | null | undefined> {
    await this.waitForVisible();
    const value = await this.element.inputValue();
    const valueAsAttribute = await this.getAttribute("value");
    return value ?? valueAsAttribute;
  }

  async clear(): Promise<void> {
    await this.element.click({ clickCount: 3 });
    await this.element.press("Backspace");
  }

  async uploadFile(filepath: string): Promise<void> {
    await this.element.setInputFiles(filepath);
  }
}
