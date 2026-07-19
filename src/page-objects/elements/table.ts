import { Locator, Page } from "playwright";
import { waitFor } from "../../helpers/waiters";
import { BaseElement } from "./baseElement";
import { List } from "./list";

export class Table extends BaseElement {
  private readonly cellLocator: string;
  private readonly tableHeadersLocator: string;
  private readonly tableRowLocator: string;

  constructor(page: Page, selector: string, tbody = true, index: number = 0) {
    super(page, selector, index);
    this.cellLocator = "td";
    this.tableHeadersLocator = "thead th";
    this.tableRowLocator = "tr.tableRow";
  }

  get tableHeaders(): List {
    return new List(this.page, this.tableHeadersLocator);
  }

  get tableBodyRows(): List {
    return new List(this.page, this.tableRowLocator);
  }

  async getHeaders(): Promise<Locator[]> {
    await waitFor(async () => await this.element.isVisible());
    return this.tableHeaders.getItems();
  }

  async getHeaderRowValues(): Promise<string[]> {
    const rowList = await this.getHeaders();
    return Promise.all(
      rowList.map(async (column) => {
        const cell = await column.innerText();
        return cell?.replace(/\n.*/gm, "");
      }),
    );
  }

  async getColumnIndexByName(name: string): Promise<number> {
    const list = await this.getHeaderRowValues();
    if (!list.includes(name)) {
      throw new Error(
        `There is no column with "${name}" name, please check the naming due to case sensitivity!`,
      );
    }
    return list.indexOf(name);
  }

  async getRowIdByCellText(columnName: string, text: string, includes = false): Promise<number> {
    const columnIndex = await this.getColumnIndexByName(columnName);
    const rowList = await this.getRows();
    let rowId = -1;
    await Promise.all(
      rowList.map(async (row, rowIndex) => {
        const cellValue = await this.getCellValue(columnIndex, rowIndex);
        if (includes) {
          if (cellValue.includes(text)) {
            rowId = rowIndex;
          }
        } else if (cellValue === text) {
          rowId = rowIndex;
        }
      }),
    );
    if (rowId === -1) {
      console.log(`There is no row with current cell text: "${text}"`);
    }
    return rowId;
  }

  async getRowElements(rowId: number, locator = this.cellLocator): Promise<Locator[]> {
    const rowList = await this.getRows();
    const row = rowList[rowId];
    const elements = row.locator(locator);
    const items: any[] = [];
    const count = await elements.count();
    for (let i = 0; i < count; i++) {
      items.push(elements.nth(i));
    }
    return items;
  }

  async getRows(): Promise<Locator[]> {
    return await this.tableBodyRows.getItems();
  }

  async getCell(columnId: number, rowId: number): Promise<Locator> {
    const rowElementList = await this.getRowElements(rowId);
    return rowElementList[columnId];
  }

  async getCellValue(columnId: number, rowId: number): Promise<string> {
    const cellElement = await this.getCell(columnId, rowId);
    return await cellElement.innerText();
  }

  async getCellElement(columnId: number, rowId: number, selector?: string): Promise<Locator> {
    const rowElementList = await this.getRowElements(rowId);
    const cellElement = rowElementList[columnId];
    if (!selector) {
      return cellElement;
    }
    return cellElement.locator(selector);
  }

  async getAllColumnIndexes(): Promise<any[]> {
    // @ts-ignore
    return [...Array((await this.getHeaderRowValues()).length).keys()];
  }

  async getColumnValues(name: string): Promise<string[]> {
    const columnIndex = await this.getColumnIndexByName(name);
    const rowList = await this.getRows();
    return Promise.all(
      rowList.map((row, rowIndex) => {
        return this.getCellValue(columnIndex, rowIndex);
      }),
    );
  }

  async getRowDataValues(rowId: number): Promise<string[]> {
    const list = await this.getRowElements(rowId);
    return Promise.all(list.map((column) => column.innerText()));
  }

  async getRowByIndex(index: number): Promise<Locator> {
    return await this.tableBodyRows.getItemByIndex(index);
  }

  async getCellByColumnName(columnName: string, rowId: number): Promise<Locator> {
    const columnId = await this.getColumnIndexByName(columnName);
    return await this.getCell(columnId, rowId);
  }

  async getCellsByColumnName(columnName: string): Promise<Locator[]> {
    const rowList = await this.getRows();
    const columnIndex = await this.getColumnIndexByName(columnName);
    return await Promise.all(
      rowList.map((_, rowIndex) => {
        return this.getCell(columnIndex, rowIndex);
      }),
    );
  }

  async getCellValueByColumnName(columnName: string, rowId: number): Promise<string> {
    const columnId = await this.getColumnIndexByName(columnName);
    const cellElement = await this.getCell(columnId, rowId);
    return await cellElement.innerText();
  }

  async getCellControl(columnId: number, rowId: number, cellClass: any): Promise<any> {
    const rowElementList = await this.getRowElements(rowId);
    const cellElement = rowElementList[columnId];
    return new cellClass(this.page, cellElement);
  }

  async getRowValue(rowId: number, columnIds?: number[], locator?: string): Promise<string[]> {
    const rowElementList = await this.getRowElements(rowId, locator);
    const values = await Promise.all(
      rowElementList.map(async (cellLocator) => {
        return await cellLocator.innerText();
      }),
    );
    if (columnIds) {
      return values.filter((cell, index) => {
        if (columnIds.includes(index)) {
          return cell ? cell : " ";
        }
      });
    } else {
      return values;
    }
  }

  async waitForRowsCount(count: number): Promise<void> {
    await this.waitForVisible();
    await waitFor(
      async () => {
        return (await this.getRows()).length === count;
      },
      {
        timeToWait: 30_000,
        errMessage: "Waiting for row count is failed",
      },
    );
  }

  async getTableData(columnsId?: number[]): Promise<string[][]> {
    const columns = columnsId ? columnsId : await this.getAllColumnIndexes();
    const rowCount = (await this.getRows()).length;
    const tableData: string[][] = [];
    for (let i = 0; i < rowCount; i++) {
      tableData.push(await this.getRowValue(i, columns));
    }
    return tableData;
  }
}
