import { register } from "../../src/controllers/users.controller";
import * as userService from "../../src/services/users.service";

jest.mock("../../src/services/users.service");

const mockedUserService = userService as jest.Mocked<typeof userService>;

const createRes = () => {
  const res: any = {};
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  return res;
};

describe("users.controller", () => {
  beforeEach(() => {
    mockedUserService.getOrCreateUser.mockReset();
  });

  it("retorna 200 com usuário válido", async () => {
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

    const req: any = { body: { user_id: "qa-test-user" }, user: { uid: "qa-test-user" } };
    const res = createRes();

    await register(req, res);

    expect(mockedUserService.getOrCreateUser).toHaveBeenCalledWith(
      expect.objectContaining({ user_id: "qa-test-user" })
    );
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({ user_id: "qa-test-user" })
    );
  });

  it("registro duplicado retorna mesmo usuário", async () => {
    const user = {
      user_id: "qa-test-user",
      display_name: "QA",
      country: "BR",
      total_xp: 0,
      current_streak: 0,
      last_played_at: null,
      created_at: new Date() as any,
      last_login: new Date() as any
    };

    mockedUserService.getOrCreateUser.mockResolvedValue(user);

    const req: any = { body: { user_id: "qa-test-user" }, user: { uid: "qa-test-user" } };
    const res = createRes();

    await register(req, res);
    await register(req, res);

    expect(res.json).toHaveBeenCalledWith(user);
  });

  it("user_id inválido retorna 400", async () => {
    const req: any = { body: { user_id: "short" }, user: { uid: "short" } };
    const res = createRes();

    await register(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({ error: "Invalid user_id" });
  });

  it("user_id diferente do token retorna 400", async () => {
    const req: any = { body: { user_id: "fake-user" }, user: { uid: "real-user" } };
    const res = createRes();

    await register(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({ error: "user_id mismatch" });
    expect(mockedUserService.getOrCreateUser).not.toHaveBeenCalled();
  });
});
