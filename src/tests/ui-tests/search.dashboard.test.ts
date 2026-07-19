import { expect, test } from "@playwright/test";
import { DashboardHelper, LoginHelper } from "../../helpers";
import { DashboardsPage } from "../../page-objects/pages";
import { faker } from "@faker-js/faker";

test.describe("Dashboard suite", () => {
  let dashboardsData: string[][];
  let dashboardsPage: DashboardsPage;

  test.beforeEach(async ({ page }) => {
    const loginHelper = new LoginHelper(page);
    const dashboardHelper = new DashboardHelper(page);
    await loginHelper.loginWithToken();
    dashboardsData = await dashboardHelper.getDashboards();
    dashboardsPage = new DashboardsPage(page);
    await dashboardsPage.navigateTo();
    await dashboardsPage.waitForLoadState("networkidle");
  });

  test("Check all dashboards is visible", async ({ page }) => {
    await dashboardsPage.table.waitForRowsCount(dashboardsData.length);
    await dashboardsPage.checkTableData(dashboardsData);
  });

  test("Check search dashboards by name", async ({ page }) => {
    await dashboardsPage.search.type(dashboardsData[0][0]);
    await dashboardsPage.table.waitForRowsCount(1);
    await dashboardsPage.checkTableData([dashboardsData[0]]);
  });

  test("Check search dashboards by partial word", async ({ page }) => {
    const searchWord = "test";
    const filteredData = dashboardsData.filter(([name]) => name.toLowerCase().includes(searchWord));
    await dashboardsPage.search.type(searchWord);
    await dashboardsPage.table.waitForRowsCount(filteredData.length);
    await dashboardsPage.checkTableData(filteredData);
  });

  test("Check search with non-existing dashboard name", async ({ page }) => {
    await dashboardsPage.search.type(faker.lorem.word());
    await dashboardsPage.table.waitForAbsence();
    await dashboardsPage.checkNoDashboardMsg();
  });
});
