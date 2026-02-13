describe("security rate limit", () => {
  it("retorna 429 após excesso de requisições", async () => {
    jest.setTimeout(20000);
    jest.resetModules();
    jest.doMock("../../src/services/results.service", () => ({
      submitDailyResult: jest.fn().mockResolvedValue({ result_id: "rate-test" })
    }));
    jest.doMock("firebase-admin", () => require("../../__mocks__/firebase-admin"));

    const { default: app } = await import("../../src/app");
    const request = (await import("supertest")).default;

    let lastStatus = 0;
    for (let i = 0; i < 6; i += 1) {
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
      lastStatus = response.status;
    }

    expect(lastStatus).toBe(429);
  });
});
