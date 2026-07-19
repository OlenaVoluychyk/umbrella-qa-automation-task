import { BasePage } from "./basePage";
import { expect, Page } from "@playwright/test";
import { Routes } from "../../data/constants/routes";
import { Input, Label, Table } from "../elements";

export class DashboardsPage extends BasePage {
  private readonly dashboardsTableLocator: string;
  private readonly searchInputLocator: string;
  private readonly noDashboardMsgLocator: string;

  constructor(page: Page) {
    super(page, Routes.DASHBOARDS);
    this.dashboardsTableLocator = "table.MuiTable-root";
    this.searchInputLocator = "input[name='search']";
    this.noDashboardMsgLocator = "h2";
  }

  get search(): Input {
    return new Input(this.page, this.searchInputLocator);
  }

  get table(): Table {
    return new Table(this.page, this.dashboardsTableLocator);
  }

  get noDashboardMsg(): Label {
    return new Label(this.page, this.noDashboardMsgLocator);
  }

  private formatCreatedBy(data: string[][]): string[][] {
    return data.map((row) => {
      const formattedRow = [...row];
      formattedRow[1] = formattedRow[1].split("\n").pop()!;
      return formattedRow;
    });
  }

  async checkTableData(expectedData: string[][]) {
    const data = this.formatCreatedBy(await this.table.getTableData([0, 2, 3, 4, 6, 8]));
    expect.soft(data).toEqual(expectedData);
  }

  async checkNoDashboardMsg(): Promise<void> {
    expect.soft(await this.table.isVisible()).toBeFalsy();
    expect.soft(await this.noDashboardMsg.isVisible()).toBeTruthy();
    expect.soft(await this.noDashboardMsg.getText()).toEqual("No dashboards match your filters");
  }
}
