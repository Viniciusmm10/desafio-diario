import { submit } from "../../src/controllers/results.controller";
import * as resultService from "../../src/services/results.service";

jest.mock("../../src/services/results.service");

const mockedResultService = resultService as jest.Mocked<typeof resultService>;

const createRes = () => {
  const res: any = {};
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  return res;
};

describe("results.controller", () => {
  beforeEach(() => {
    mockedResultService.submitDailyResult.mockReset();
  });

  it("resultado válido retorna 201", async () => {
    mockedResultService.submitDailyResult.mockResolvedValue({
      result_id: "2025-01-01_qa-test-user"
    } as any);

    const req: any = {
      body: {
        user_id: "qa-test-user",
        challenge_id: "challenge-1",
        score: 100,
        medal: "gold",
        difficulty: "easy"
      }
    };
    const res = createRes();

    await submit(req, res);

    expect(res.status).toHaveBeenCalledWith(201);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({ result_id: "2025-01-01_qa-test-user" })
    );
  });

  it("score inválido retorna 400", async () => {
    const req: any = {
      body: {
        user_id: "qa-test-user",
        challenge_id: "challenge-1",
        score: "abc",
        medal: "gold",
        difficulty: "easy"
      }
    };
    const res = createRes();

    await submit(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({ error: "Invalid score value" });
    expect(mockedResultService.submitDailyResult).not.toHaveBeenCalled();
  });

  it("score negativo retorna 400", async () => {
    const req: any = {
      body: {
        user_id: "qa-test-user",
        challenge_id: "challenge-1",
        score: -50,
        medal: "gold",
        difficulty: "easy"
      }
    };
    const res = createRes();

    await submit(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({ error: "Invalid score value" });
  });

  it("medal inválida retorna 400", async () => {
    const req: any = {
      body: {
        user_id: "qa-test-user",
        challenge_id: "challenge-1",
        score: 100,
        medal: "diamond",
        difficulty: "easy"
      }
    };
    const res = createRes();

    await submit(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({ error: "Invalid medal value" });
  });

  it("difficulty inválida retorna 400", async () => {
    const req: any = {
      body: {
        user_id: "qa-test-user",
        challenge_id: "challenge-1",
        score: 100,
        medal: "gold",
        difficulty: "impossible"
      }
    };
    const res = createRes();

    await submit(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({ error: "Invalid difficulty value" });
  });
});
