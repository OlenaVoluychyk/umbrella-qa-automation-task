import { expect, test } from "@playwright/test";
import { LoginService } from "../../services";

test.describe("Authentification suite", () => {
  let loginService: LoginService;

  test.beforeEach(async ({ request }) => {
    loginService = new LoginService(request);
    await loginService.login();
  });

  test("Check signout with valid token", async () => {
    const res = await loginService.signout();

    expect(res.status).toBe(200);
    expect(res.data.isLogoutIdP).toBeDefined();
    expect(res.data.idpIdentifiers).toBeDefined();

    const idpKeys = Object.keys(res.data.idpIdentifiers);
    expect(idpKeys.length).toBeGreaterThan(0);

    const idpIdentifier = res.data.idpIdentifiers[idpKeys[0]];
    expect(idpIdentifier.idp).toBeDefined();
    expect(idpIdentifier.clientId).toBeDefined();
  });

  test("Check token is rejected after signout", async () => {
    await loginService.signout();

    const res = await loginService.signinWithToken();
    expect(res.status).toBe(401);
  });
});
