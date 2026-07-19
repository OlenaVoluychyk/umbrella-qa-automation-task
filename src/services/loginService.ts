import { BaseHttpService } from "./baseHTTPService";
import { APIRequestContext } from "@playwright/test";
import * as process from "node:process";
import { HttpResponse } from "../data/interfaces";

export class LoginService extends BaseHttpService {
  constructor(requestContext: APIRequestContext) {
    super(requestContext, "/users");
  }

  async login(
    username: string = process.env.USERNAME,
    password: string = process.env.PASSWORD,
    setToken = true,
  ): Promise<HttpResponse> {
    const requestObj = {
      url: "signin",
      data: {
        username,
        password,
      },
    };
    const res = await this.post(requestObj);
    if (res.data.jwtToken && setToken) {
      process.env.TOKEN = res.data.jwtToken;
      process.env.API_KEY = `${res.data.username}:-1:-1`;
    }
    return res;
  }

  async signinWithToken(selectedRole = null): Promise<HttpResponse> {
    const requestObj = {
      url: "signin-with-token",
      data: {
        selectedRole,
      },
    };
    return await this.post(requestObj);
  }

  async getRoles(): Promise<HttpResponse> {
    const requestObj = {
      url: "roles",
    };
    return await this.get(requestObj);
  }

  async signout(): Promise<HttpResponse> {
    const requestObj = {
      url: "signout",
    };
    return await this.post(requestObj);
  }
}
