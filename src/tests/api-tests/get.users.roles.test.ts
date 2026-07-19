import { expect, test } from "@playwright/test";
import { LoginService } from "../../services";

test.describe("Authentification suite", () => {
  test("Check get roles with valid token", async ({ request }) => {
    const loginService = new LoginService(request);
    await loginService.login();
    const res = await loginService.getRoles();

    expect(res.status).toBe(200);
    expect(Array.isArray(res.data)).toBe(true);
    expect(res.data.length).toBeGreaterThan(0);

    const role = res.data[0];
    expect(role.roleType).toBeDefined();
    expect(role.roleName).toBeDefined();
    expect(role.roleUserType).toBeDefined();
    expect(role.accountId).toBeDefined();
    expect(role.accountKey).toBeDefined();
    expect(role.userKey).toBeDefined();
    expect(role.uuid).toBeDefined();
    expect(role.createdBy).toBeDefined();
    expect(role.creationTime).toBeDefined();
    expect(role.dbUpdateTime).toBeDefined();
    expect(role.divisionId).toBeDefined();
    expect(Array.isArray(role.accounts)).toBe(true);
  });
});
