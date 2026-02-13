import { getRanking } from "../../src/controllers/ranking.controller";
import * as rankingService from "../../src/services/ranking.service";

jest.mock("../../src/services/ranking.service");

const mockedRankingService = rankingService as jest.Mocked<typeof rankingService>;

const createRes = () => {
  const res: any = {};
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  return res;
};

describe("ranking.controller", () => {
  beforeEach(() => {
    mockedRankingService.getDailyRanking.mockReset();
    mockedRankingService.getGeneralRanking.mockReset();
    mockedRankingService.getFriendsRanking.mockReset();
  });

  it("retorna ranking global diário", async () => {
    mockedRankingService.getDailyRanking.mockResolvedValue({
      leaderboard: [],
      userPosition: null
    } as any);

    const req: any = { query: { type: "global", period: "daily" } };
    const res = createRes();

    await getRanking(req, res);

    expect(res.json).toHaveBeenCalledWith({
      leaderboard: [],
      userPosition: null
    });
  });

  it("retorna ranking local geral", async () => {
    mockedRankingService.getGeneralRanking.mockResolvedValue({
      leaderboard: [],
      userPosition: null
    } as any);

    const req: any = { query: { type: "local", period: "all_time", country_code: "BR" } };
    const res = createRes();

    await getRanking(req, res);

    expect(mockedRankingService.getGeneralRanking).toHaveBeenCalled();
    expect(res.json).toHaveBeenCalled();
  });

  it("retorna ranking de amigos", async () => {
    mockedRankingService.getFriendsRanking.mockResolvedValue({
      leaderboard: [],
      userPosition: null
    } as any);

    const req: any = {
      query: { type: "friends", friends: "a,b", user_id: "ignored" },
      user: { uid: "me" }
    };
    const res = createRes();

    await getRanking(req, res);

    expect(mockedRankingService.getFriendsRanking).toHaveBeenCalledWith(["a", "b", "me"]);
    expect(res.json).toHaveBeenCalled();
  });
});
