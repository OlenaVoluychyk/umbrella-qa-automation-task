import { BaseElement } from "./baseElement";
import { Page } from "playwright";
import { List } from "./list";

export class Select extends BaseElement {
  constructor(page: Page, selectLocator: string, index: number = 0) {
    super(page, selectLocator, index);
  }

  get options(): List {
    throw new Error("Locator not implemented");
  }

  async getValue(): Promise<string | null | undefined> {
    await this.waitForVisible();
    const value = await this.element.inputValue();
    const valueAsAttribute = await this.getAttribute("value");
    return value ?? valueAsAttribute;
  }

  async getOptions(): Promise<string[]> {
    await this.click();
    const options = await this.options.getValues();
    await this.click({ force: true });
    return options;
  }
}
