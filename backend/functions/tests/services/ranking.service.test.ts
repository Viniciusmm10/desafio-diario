jest.mock("firebase-admin", () => require("../../__mocks__/firebase-admin"));

import admin from "firebase-admin";
import { getDailyRanking, getFriendsRanking, getGeneralRanking } from "../../src/services/ranking.service";
import { getTodayDateString } from "../../src/utils/date.utils";

const mockAdmin = admin as any;

describe("ranking.service", () => {
  beforeEach(() => {
    mockAdmin.__resetMock();
  });

  it("ranking vazio retorna estrutura correta", async () => {
    const response = await getGeneralRanking(10);
    expect(response).toHaveProperty("leaderboard");
    expect(response).toHaveProperty("userPosition");
    expect(response.leaderboard).toEqual([]);
    expect(response.userPosition).toBeNull();
  });

  it("ranking ordena por total_xp desc", async () => {
    mockAdmin.__setMockData({
      users: {
        a: { user_id: "a", total_xp: 10, country: "BR", display_name: "A" },
        b: { user_id: "b", total_xp: 50, country: "BR", display_name: "B" },
        c: { user_id: "c", total_xp: 30, country: "BR", display_name: "C" }
      }
    });

    const response = await getGeneralRanking(10);
    expect(response.leaderboard[0].user_id).toBe("b");
    expect(response.leaderboard[1].user_id).toBe("c");
    expect(response.leaderboard[2].user_id).toBe("a");
  });

  it("userPosition existe na resposta", async () => {
    const response = await getGeneralRanking(10);
    expect("userPosition" in response).toBe(true);
  });

  it("friends vazio retorna userPosition null", async () => {
    const response = await getFriendsRanking([]);
    expect(response).toEqual({ leaderboard: [], userPosition: null });
  });

  it("ranking diário usa resultados de hoje", async () => {
    const today = getTodayDateString();
    mockAdmin.__setMockData({
      results: {
        r1: {
          user_id: "a",
          calculated_xp: 20,
          country: "BR",
          display_name: "A",
          date: today
        },
        r2: {
          user_id: "b",
          calculated_xp: 60,
          country: "BR",
          display_name: "B",
          date: today
        }
      }
    });

    const response = await getDailyRanking(10);
    expect(response.leaderboard[0].user_id).toBe("b");
  });
});
