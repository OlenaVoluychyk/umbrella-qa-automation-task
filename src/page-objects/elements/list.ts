import { Locator, Page } from "playwright";
import { Css } from "../../data/interfaces";
import { delay, waitFor } from "../../helpers/waiters";
import { BaseElement } from "./baseElement";

export class List extends BaseElement {
  constructor(page: Page, selector: string) {
    super(page, selector);
  }

  async getItems(timeout?: number): Promise<Locator[]> {
    if (timeout) {
      await delay(timeout);
    }
    const elements = this.page.locator(this.selector);
    const items: any[] = [];
    const count = await elements.count();
    for (let i = 0; i < count; i++) {
      items.push(elements.nth(i));
    }
    return items;
  }

  async getValues(): Promise<string[]> {
    const items = await this.getItems(500);
    return Promise.all(
      items.map(async (item) => {
        return (await item.isVisible()) ? (await item.innerText()).trim() : "";
      }),
    );
  }

  async getItemByName(
    name: string,
    condition: "equals" | "contains" | "regexp" = "equals",
  ): Promise<Locator | null> {
    let namedItem: Locator | null = null;
    const items = await this.getItems();
    const conditionFn = async (item: Locator): Promise<boolean> => {
      switch (condition) {
        case "equals":
          return (await item.innerText()).trim() === name;
        case "contains":
          return (await item.innerText()).includes(name);
        case "regexp":
          return new RegExp(name).test(await item.innerText());
        default:
          return (await item.innerText()) === name;
      }
    };
    for (const item of items) {
      if (await conditionFn(item)) {
        namedItem = item;
      }
    }
    return namedItem;
  }

  async getItemByIndex(index: number): Promise<Locator> {
    const items = await this.getItems();
    return items[index];
  }

  async clickItemByName(name: string): Promise<void> {
    const item = await this.getItemByName(name);
    return item?.click();
  }

  async getItemsStyles(): Promise<Css[]> {
    return await this.element.evaluateAll((elements) =>
      elements.map((element) => getComputedStyle(element) as unknown as Css),
    );
  }

  async waitForListCount(count: number) {
    return await waitFor(
      async () => {
        const elements = this.page.locator(this.selector);
        const actualCount = await elements.count();
        return actualCount >= count;
      },
      {
        errMessage: "Actual count is less than expected",
      },
    );
  }
}
