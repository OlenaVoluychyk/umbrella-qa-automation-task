import { expect, test } from "@playwright/test";
import { LoginService } from "../../services";
import { faker } from "@faker-js/faker";
import { ErrorMessages } from "../../data/constants";

test.describe("Authentification suite", () => {
  test("Check signin-with-token with valid token", async ({ request }) => {
    const loginService = new LoginService(request);
    await loginService.login();
    const res = await loginService.signinWithToken();
    expect(res.status).toBe(200);
    expect(res.data.externalUserName).toBeDefined();
    expect(res.data.hasExternalMapping).toBeDefined();
    expect(res.data.id).toBeDefined();
    expect(res.data.userKey).toBeDefined();
    expect(res.data.userName).toBeDefined();
    expect(res.data.userName).toEqual(process.env.USERNAME);
  });

  test("Check signin-with-token with invalid token", async ({ request }) => {
    process.env.TOKEN = faker.internet.jwt();
    const loginService = new LoginService(request);
    const res = await loginService.signinWithToken();
    expect(res.status).toBe(401);
    expect(res.data.message).toEqual(ErrorMessages.UNAUTHORIZED);
  });
});
