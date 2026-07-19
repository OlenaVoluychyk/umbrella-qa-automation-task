import { LoginService } from "../services";
import { Page } from "@playwright/test";
import { SignInResponse } from "../services/interfaces";
import * as process from "node:process";

export class LoginHelper {
  private readonly page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  get loginService(): LoginService {
    return new LoginService(this.page.request);
  }

  async loginWithToken(): Promise<void> {
    const res = await this.loginService.login(process.env.USERNAME!, process.env.PASSWORD!);
    await this.page.addInitScript(
      ({ token, userKey }) => {
        localStorage.setItem("authToken", token);
        localStorage.setItem("dispUserKey", userKey);
        localStorage.setItem("authUserKey", userKey);
      },
      {
        token: res.data.jwtToken,
        userKey: res.data.username,
      },
    );
  }
}
