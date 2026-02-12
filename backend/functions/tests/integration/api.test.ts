import request from "supertest";
import app from "../../src/app";
import * as userService from "../../src/services/users.service";
import * as resultService from "../../src/services/results.service";
import * as rankingService from "../../src/services/ranking.service";

jest.mock("../../src/services/users.service");
jest.mock("../../src/services/results.service");
jest.mock("../../src/services/ranking.service");

const mockedUserService = userService as jest.Mocked<typeof userService>;
const mockedResultService = resultService as jest.Mocked<typeof resultService>;
const mockedRankingService = rankingService as jest.Mocked<typeof rankingService>;

describe("integration api", () => {
  beforeEach(() => {
    mockedUserService.getOrCreateUser.mockReset();
    mockedResultService.submitDailyResult.mockReset();
    mockedRankingService.getDailyRanking.mockReset();
  });

  it("POST /users/register retorna 200", async () => {
    mockedUserService.getOrCreateUser.mockResolvedValue({
      user_id: "qa-test-user",
      display_name: "QA",
      country: "BR",
      total_xp: 0,
      current_streak: 0,
      last_played_at: null,
      created_at: new Date() as any,
      last_login: new Date() as any
    });

    const response = await request(app)
      .post("/users/register")
      .send({ user_id: "qa-test-user" });

    expect(response.status).toBe(200);
    expect(response.body.user_id).toBe("qa-test-user");
  });

  it("POST /users/register retorna 400 para user_id ausente", async () => {
    const response = await request(app)
      .post("/users/register")
      .send({});

    expect(response.status).toBe(400);
  });

  it("POST /results/submit retorna 201", async () => {
    mockedResultService.submitDailyResult.mockResolvedValue({
      result_id: "2025-01-01_qa-test-user"
    } as any);

    const response = await request(app)
      .post("/results/submit")
      .send({
        user_id: "qa-test-user",
        challenge_id: "challenge-1",
        score: 100,
        medal: "gold",
        difficulty: "easy"
      });

    expect(response.status).toBe(201);
    expect(response.body.result_id).toBe("2025-01-01_qa-test-user");
  });

  it("POST /results/submit retorna 400 para score inválido", async () => {
    const response = await request(app)
      .post("/results/submit")
      .send({
        user_id: "qa-test-user",
        challenge_id: "challenge-1",
        score: "abc",
        medal: "gold",
        difficulty: "easy"
      });

    expect(response.status).toBe(400);
  });

  it("POST /results/submit retorna 400 para JSON inválido", async () => {
    const response = await request(app)
      .post("/results/submit")
      .set("Content-Type", "application/json")
      .send("invalid-json");

    expect(response.status).toBe(400);
  });

  it("GET /ranking?type=global retorna 200", async () => {
    mockedRankingService.getDailyRanking.mockResolvedValue({
      leaderboard: [],
      userPosition: null
    } as any);

    const response = await request(app)
      .get("/ranking?type=global&period=daily");

    expect(response.status).toBe(200);
    expect(response.body).toHaveProperty("leaderboard");
    expect(response.body).toHaveProperty("userPosition");
  });
});
