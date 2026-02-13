jest.mock("firebase-admin", () => require("../../__mocks__/firebase-admin"));

import request from "supertest";
import app from "../../src/app";
import * as resultService from "../../src/services/results.service";

jest.mock("../../src/services/results.service");

const mockedResultService = resultService as jest.Mocked<typeof resultService>;

describe("security injection", () => {
  beforeEach(() => {
    mockedResultService.submitDailyResult.mockReset();
  });

  it("rejeita medal com payload de SQL", async () => {
    const response = await request(app)
      .post("/results/submit")
      .set("Authorization", "Bearer qa-user")
      .send({
        user_id: "qa-user",
        challenge_id: "challenge-1",
        score: 100,
        medal: "gold; DROP TABLE users;",
        difficulty: "easy"
      });

    expect(response.status).toBe(400);
    expect(mockedResultService.submitDailyResult).not.toHaveBeenCalled();
  });

  it("rejeita medal com script", async () => {
    const response = await request(app)
      .post("/results/submit")
      .set("Authorization", "Bearer qa-user")
      .send({
        user_id: "qa-user",
        challenge_id: "challenge-1",
        score: 100,
        medal: "<script>alert(1)</script>",
        difficulty: "easy"
      });

    expect(response.status).toBe(400);
    expect(mockedResultService.submitDailyResult).not.toHaveBeenCalled();
  });
});
