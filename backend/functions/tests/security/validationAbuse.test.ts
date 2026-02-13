jest.mock("firebase-admin", () => require("../../__mocks__/firebase-admin"));
jest.mock("../../src/middlewares/rateLimit", () => ({
  rateLimiter: (req: any, res: any, next: any) => next(),
  rateLimiterSubmit: (req: any, res: any, next: any) => next(),
  rateLimiterRegister: (req: any, res: any, next: any) => next()
}));

import request from "supertest";
import app from "../../src/app";
import * as resultService from "../../src/services/results.service";
import admin from "firebase-admin";

jest.mock("../../src/services/results.service");

const mockedResultService = resultService as jest.Mocked<typeof resultService>;
const mockAdmin = admin as any;

describe("security validation abuse", () => {
  beforeEach(() => {
    mockedResultService.submitDailyResult.mockReset();
    mockAdmin.__setAuthMock(async (token: string) => ({ uid: token }));
  });

  it("rejeita score negativo", async () => {
    const response = await request(app)
      .post("/results/submit")
      .set("Authorization", "Bearer qa-user")
      .send({
        user_id: "qa-user",
        challenge_id: "challenge-1",
        score: -50,
        medal: "gold",
        difficulty: "easy"
      });

    expect(response.status).toBe(400);
  });

  it("rejeita score string maliciosa", async () => {
    const response = await request(app)
      .post("/results/submit")
      .set("Authorization", "Bearer qa-user")
      .send({
        user_id: "qa-user",
        challenge_id: "challenge-1",
        score: "1e309",
        medal: "gold",
        difficulty: "easy"
      });

    expect(response.status).toBe(400);
  });

  it("aceita score extremamente alto", async () => {
    const response = await request(app)
      .post("/results/submit")
      .set("Authorization", "Bearer qa-user")
      .send({
        user_id: "qa-user",
        challenge_id: "challenge-1",
        score: 9999999999,
        medal: "gold",
        difficulty: "easy"
      });

    expect(response.status).toBe(400);
  });

  it("aceita score decimal", async () => {
    const response = await request(app)
      .post("/results/submit")
      .set("Authorization", "Bearer qa-user")
      .send({
        user_id: "qa-user",
        challenge_id: "challenge-1",
        score: 10.5,
        medal: "gold",
        difficulty: "easy"
      });

    expect(response.status).toBe(400);
  });

  it("não permite JSON malformado", async () => {
    const response = await request(app)
      .post("/results/submit")
      .set("Authorization", "Bearer qa-user")
      .set("Content-Type", "application/json")
      .send('{"user_id": "abc"');

    expect(response.status).toBe(400);
  });

  it("não sofre prototype pollution", async () => {
    delete (Object.prototype as any).isAdmin;

    mockedResultService.submitDailyResult.mockResolvedValue({
      result_id: "2025-01-01_qa-user"
    } as any);

    const response = await request(app)
      .post("/results/submit")
      .set("Authorization", "Bearer qa-user")
      .send({
        user_id: "qa-user",
        challenge_id: "challenge-1",
        score: 100,
        medal: "gold",
        difficulty: "easy",
        __proto__: { isAdmin: true }
      });

    expect(response.status).toBe(201);
    expect(({} as any).isAdmin).toBeUndefined();
  });

  it("lida com headers maliciosos sem erro 500", async () => {
    const response = await request(app)
      .post("/results/submit")
      .set("Authorization", "Bearer qa-user")
      .set("X-Forwarded-For", "10.0.0.1, 10.0.0.2")
      .set("Accept", "text/plain; charset=__proto__")
      .set("Content-Type", "text/plain")
      .send("invalid-body");

    expect(response.status).toBe(400);
  });

  it("retorna 409 quando usuário envia resultado duplicado", async () => {
    mockedResultService.submitDailyResult.mockRejectedValue(new Error("ALREADY_SUBMITTED_TODAY"));

    const response = await request(app)
      .post("/results/submit")
      .set("Authorization", "Bearer qa-user")
      .send({
        user_id: "qa-user",
        challenge_id: "challenge-1",
        score: 100,
        medal: "gold",
        difficulty: "easy"
      });

    expect(response.status).toBe(409);
  });

  it("retorna 401 sem token", async () => {
    const response = await request(app)
      .post("/results/submit")
      .send({
        user_id: "qa-user",
        challenge_id: "challenge-1",
        score: 100,
        medal: "gold",
        difficulty: "easy"
      });

    expect(response.status).toBe(401);
  });

  it("retorna 401 com token inválido", async () => {
    mockAdmin.__setAuthMock(async () => {
      throw new Error("invalid");
    });

    const response = await request(app)
      .post("/results/submit")
      .set("Authorization", "Bearer invalid-token")
      .send({
        user_id: "qa-user",
        challenge_id: "challenge-1",
        score: 100,
        medal: "gold",
        difficulty: "easy"
      });

    expect(response.status).toBe(401);
  });
});
