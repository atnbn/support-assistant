import { afterEach, expect, test, vi } from "vitest";
import { checkDemoRateLimit } from "./demo-rate-limit";

const { limitMock } = vi.hoisted(() => ({ limitMock: vi.fn() }));

vi.mock("./redis-client", () => ({
  createRedisClient: () => ({}),
}));

vi.mock("@upstash/ratelimit", () => ({
  Ratelimit: class {
    static fixedWindow() {}
    limit = limitMock;
  },
}));

afterEach(() => {
  vi.restoreAllMocks();
  limitMock.mockReset();
});

test("verwendet bei erreichtem Tageslimit die Wartezeit des Tageslimits", async () => {
  vi.spyOn(Date, "now").mockReturnValue(1000);

  limitMock
    .mockResolvedValueOnce({ success: true, reset: 2000 })
    .mockResolvedValueOnce({ success: false, reset: 6000 });

  const result = await checkDemoRateLimit();

  expect(result).toEqual({
    allowed: false,
    retryAfterSeconds: 5,
  });
});

test("bricht bei Timeout der Minutenprüfung ab", async () => {
  limitMock.mockResolvedValueOnce({
    success: true,
    reason: "timeout",
  });
  await expect(checkDemoRateLimit()).rejects.toThrow(
    "Anfragelimit momentan nicht verfügbar.",
  );
  expect(limitMock).toHaveBeenCalledTimes(1);
});

test("bricht bei Timeout die Tagesprufung ab", async () => {
  limitMock.mockResolvedValueOnce({ success: true });
  limitMock.mockResolvedValueOnce({
    success: true,
    reason: "timeout",
  });
  await expect(checkDemoRateLimit()).rejects.toThrow(
    "Anfragelimit momentan nicht verfügbar.",
  );
  expect(limitMock).toHaveBeenCalledTimes(2);
});
