import { expect, test } from "@playwright/test";
import { LoginService } from "../../services";
import { faker } from "@faker-js/faker";
import { ErrorTypes } from "../../data/constants";

test.describe("Authentification suite", () => {
  test("Check signin with valid credentials", async ({ request }) => {
    const loginService = new LoginService(request);
    const res = await loginService.login();
    expect(res.status).toBe(200);
    expect(res.data.jwtToken).toBeDefined();
    expect(res.data.username).toBeDefined();
    expect(res.data.refreshToken).toBeDefined();
  });

  test("Check signin with invalid username", async ({ request }) => {
    const loginService = new LoginService(request);
    const res = await loginService.login(faker.internet.email(), faker.internet.password());
    expect(res.status).toBe(403);
    expect(res.data.type).toEqual(ErrorTypes.FORBIDDEN);
  });

  test("Check signin with missing creds", async ({ request }) => {
    for (const creds of [
      { username: "", password: process.env.PASSWORD },
      { username: process.env.USERNAME, password: "" },
      { username: "", password: "" },
    ]) {
      const loginService = new LoginService(request);
      const res = await loginService.login(creds.username, creds.password);
      expect(res.status).toBe(403);
      expect(res.data.type).toEqual(ErrorTypes.FORBIDDEN);
    }
  });
});
