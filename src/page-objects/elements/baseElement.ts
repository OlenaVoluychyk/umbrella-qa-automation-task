import { Locator, Page } from "playwright";
import { Css } from "../../data/interfaces";
import { delay, waitFor } from "../../helpers/waiters";
import { LocatorScreenshotOptions } from "playwright-core";

export abstract class BaseElement {
  page: Page;
  element: Locator;
  selector: string;
  index: number | null;
  arrayOfElements: Locator;

  protected constructor(page: Page, selector: string, index: number = 0) {
    this.page = page;
    this.selector = selector;
    this.index = index;
    this.arrayOfElements = this.page.locator(selector);
    this.element = this.arrayOfElements.nth(index);
  }

  async isExist(): Promise<boolean> {
    return (await this.arrayOfElements.count()) !== 0;
  }

  async isElementVisible(): Promise<boolean> {
    return this.element.isVisible();
  }

  async isElementEnabled(): Promise<boolean> {
    return this.element.isEnabled();
  }

  async isElementDisabled(): Promise<boolean> {
    return this.element.isDisabled();
  }

  async isElementHidden(): Promise<boolean> {
    return this.element.isHidden();
  }

  async isVisible(timeout = 5000): Promise<boolean> {
    if (await this.isExist()) {
      const elementStyles = await this.element.evaluate(
        (element) => getComputedStyle(element) as unknown as Css,
      );
      const opacity = elementStyles.opacity;
      if (opacity === "0") {
        return false;
      }
      return await this.element.isVisible({ timeout });
    } else {
      return false;
    }
  }

  async isEnabled(timeout: number = 5000): Promise<boolean> {
    const classString = (await this.element.getAttribute("class", {
      timeout: timeout,
    })) as string;
    if (!classString) {
      return true;
    }
    return !classString.includes("disabled");
  }

  async all(): Promise<Array<Locator>> {
    return await this.arrayOfElements.all();
  }

  async count(): Promise<number> {
    return await this.arrayOfElements.count();
  }

  async first(): Promise<Locator> {
    return this.arrayOfElements.first();
  }

  async click(options?: {
    button?: "left" | "right" | "middle";
    clickCount?: number;
    delay?: number;
    force?: boolean;
    modifiers?: Array<"Alt" | "Control" | "ControlOrMeta" | "Meta" | "Shift">;
    noWaitAfter?: boolean;
    position?: {
      x: number;
      y: number;
    };
    timeout?: number;
    trial?: boolean;
  }): Promise<void> {
    if (!options) {
      await this.waitForVisible(20000);
    }
    await this.element.click(options);
  }

  async dblclick(): Promise<void> {
    await this.element.dblclick();
  }

  async waitFor(
    state?: "attached" | "detached" | "visible" | "hidden",
    timeToWait?: number,
  ): Promise<void> {
    await this.element.waitFor({ state: state, timeout: timeToWait });
  }

  async waitForVisible(timeToWait?: number): Promise<void> {
    await this.element.waitFor({ state: "visible", timeout: timeToWait });
  }

  async waitForAbsence(timeToWait?: number): Promise<void> {
    await this.element.waitFor({ state: "hidden", timeout: timeToWait });
  }

  async waitForAttached(timeToWait?: number): Promise<void> {
    await this.element.waitFor({ state: "attached", timeout: timeToWait });
  }

  async waitForDetached(timeToWait?: number): Promise<void> {
    await this.element.waitFor({ state: "detached", timeout: timeToWait });
  }

  async getText(): Promise<string> {
    await this.waitForVisible(10000);
    return (await this.element.innerText({ timeout: 5000 }))?.trim();
  }

  async getAllTexts(): Promise<string[]> {
    return await this.arrayOfElements.allInnerTexts();
  }

  async getTextFromElements(): Promise<string[]> {
    await this.waitForVisible(10000);
    return await this.arrayOfElements.allInnerTexts();
  }

  async getStyles(pseudoClass?: string): Promise<Css> {
    return await this.element.evaluate(
      (element, pseudoClass) => getComputedStyle(element, pseudoClass) as unknown as Css,
      pseudoClass,
    );
  }

  async isDisabled(): Promise<boolean> {
    return await this.element.isDisabled();
  }

  async getAttribute(name: string): Promise<string | null | undefined> {
    return await this.element.getAttribute(name);
  }

  async waitForStyle(style: string, expected: string, pseudoClass?: string, timeout?: number) {
    let counter = 0;
    let result = "";
    while (!result.includes(expected) && counter <= 20) {
      const styleObject = await this.getStyles(pseudoClass);
      result = styleObject[style];
      counter++;
      await delay(timeout || 100);
    }
    return result.includes(expected);
  }

  async hover(options?: Record<string, unknown>): Promise<void> {
    await this.element.hover(options);
  }

  async selectOption(option: string): Promise<void> {
    await this.element.selectOption({ label: option });
  }

  async waitForAmountOfElementsToAppear(numberOfElements: number) {
    let i = 0;
    while (i < 10) {
      if ((await this.arrayOfElements.count()) === numberOfElements) {
        return true;
      } else {
        await new Promise((resolve) => setTimeout(resolve, 1000));
        i++;
      }
    }
    return false;
  }

  async fieldIsDisabled(): Promise<boolean> {
    const attr = await this.element.getAttribute("readonly");
    return attr === "";
  }

  async getElement(selector: string): Promise<Locator> {
    return this.page.locator(selector);
  }

  async scroll(options?: { timeout: number }): Promise<void> {
    await this.element.scrollIntoViewIfNeeded(options);
  }

  async screenshot(options?: LocatorScreenshotOptions): Promise<Buffer> {
    return await this.element.screenshot(options);
  }

  async waitForText(expectedText: string, includes = false, timeout = 30_000): Promise<void> {
    return await waitFor(
      async () => {
        const text = await this.getText();
        return includes ? text.includes(expectedText) : text === expectedText;
      },
      {
        timeToWait: timeout,
        errMessage: `${expectedText} is not displayed after ${timeout}`,
      },
    );
  }
}
