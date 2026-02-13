jest.mock("firebase-admin", () => require("../../__mocks__/firebase-admin"));

import request from "supertest";
import app from "../../src/app";
import * as resultService from "../../src/services/results.service";

jest.mock("../../src/services/results.service");

const mockedResultService = resultService as jest.Mocked<typeof resultService>;

describe("security mass assignment", () => {
  beforeEach(() => {
    mockedResultService.submitDailyResult.mockReset();
  });

  it("ignora campos extras em /results/submit", async () => {
    mockedResultService.submitDailyResult.mockResolvedValue({
      result_id: "2025-01-01_qa-user"
    } as any);

    const response = await request(app)
      .post("/results/submit")
      .set("Authorization", "Bearer qa-user")
      .send({
        user_id: "evil-user",
        challenge_id: "challenge-1",
        score: 100,
        medal: "gold",
        difficulty: "easy",
        total_xp: 9999999,
        isAdmin: true,
        role: "admin"
      });

    expect(response.status).toBe(201);
    expect(mockedResultService.submitDailyResult).toHaveBeenCalledWith({
      user_id: "qa-user",
      challenge_id: "challenge-1",
      score: 100,
      medal: "GOLD",
      difficulty: "EASY"
    });
  });
});
