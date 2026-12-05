import { beforeEach, expect, test, vi, afterEach } from "vitest";
import { POST } from "./route";

const { parseMock, checkDemoRateLimitMock } = vi.hoisted(() => ({
  parseMock: vi.fn(),
  checkDemoRateLimitMock: vi.fn(),
}));
vi.mock("../../lib/demo-rate-limit", () => ({
  checkDemoRateLimit: checkDemoRateLimitMock,
}));

vi.mock("openai", () => ({
  default: class MockOpenAI {
    responses = { parse: parseMock };
  },
}));

beforeEach(() => {
  checkDemoRateLimitMock.mockReset();
  checkDemoRateLimitMock.mockResolvedValue({
    allowed: true,
    retryAfterSeconds: 0,
  });
  parseMock.mockReset();
  vi.stubEnv("DEMO_ACCESS_TOKEN", "test-code");
});

afterEach(() => {
  vi.unstubAllEnvs();
});

test("überspringt den zweiten Modellaufruf ohne passende Artikel", async () => {
  // mock resolvedValueOnce legt fest was der erste simulierte Modelaufruf zuruckgibt.
  parseMock.mockResolvedValueOnce({
    status: "completed",
    output_parsed: {
      summary: "Der Kunde meldet ein fehlendes Paket.",
      categories: ["delivery"],
      needsClarification: false,
    },
  });

  const request = new Request("http://localhost/api/analyze", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: "Bearer test-code",
    },
    body: JSON.stringify({ message: "Mein Paket fehlt." }),
  });

  const response = await POST(request);
  const data = await response.json();

  expect(response.status).toBe(200);
  // toHaveBeenCalledTimes pruft das es nur (1) mal aufgerufen wird
  expect(parseMock).toHaveBeenCalledTimes(1);
  expect(data.received.sources).toEqual([]);

  expect(data.received.uncoveredCategories).toEqual(["delivery"]);
  expect(data.received.replyDraft).toEqual(expect.any(String));
});

test("liefert 502 bei fehlgeschlagenem Modellaufruf", async () => {
  parseMock.mockRejectedValueOnce(new Error("Simulierter API-Ausfall"));
  const request = new Request("http://localhost/api/analyze", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: "Bearer test-code",
    },
    body: JSON.stringify({ message: "Mein Paket fehlt." }),
  });

  const response = await POST(request);
  const data = await response.json();

  expect(response.status).toBe(502);
  expect(data.error).toBe("Die KI-Analyse konnte nicht durchgeführt werden.");
  expect(parseMock).toHaveBeenCalledTimes(1);
});

test("erstellt mit passendem Artikel einen Antwortentwurf", async () => {
  parseMock.mockResolvedValueOnce({
    status: "completed",
    output_parsed: {
      summary: "Der Kunde meldet eine doppelte Abbuchung.",
      categories: ["payment"],
      needsClarification: false,
    },
  });
  parseMock.mockResolvedValueOnce({
    status: "completed",
    output_parsed: {
      nextStep: "Bestellnummer und Zahlungszeitpunkte erfragen.",
      replyDraft:
        "Bitte teilen Sie uns Ihre Bestellnummer und Zahlungszeitpunkte mit.",
    },
  });

  const request = new Request("http://localhost/api/analyze", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: "Bearer test-code",
    },
    body: JSON.stringify({
      message: "Meine Bestellung wurde doppelt abgebucht.",
    }),
  });

  const response = await POST(request);
  const data = await response.json();
  expect(response.status).toBe(200);
  expect(parseMock).toHaveBeenCalledTimes(2);
  expect(data.received.replyDraft).toBe(
    "Bitte teilen Sie uns Ihre Bestellnummer und Zahlungszeitpunkte mit.",
  );
  expect(
    data.received.sources.map((source: { id: string }) => source.id),
  ).toEqual(["demo-payment-double-charge"]);
  expect(data.received.uncoveredCategories).toEqual([]);
});

test("liefert 502 bei fehlgeschlagenem Antwortentwurf", async () => {
  parseMock.mockResolvedValueOnce({
    status: "completed",
    output_parsed: {
      summary: "Der Kunde meldet eine doppelte Abbuchung.",
      categories: ["payment"],
      needsClarification: false,
    },
  });

  parseMock.mockRejectedValueOnce(
    new Error("Simulierter Fehler beim Antwortentwurf"),
  );

  const request = new Request("http://localhost/api/analyze", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: "Bearer test-code",
    },
    body: JSON.stringify({
      message: "Meine Bestellung wurde doppelt abgebucht.",
    }),
  });

  const response = await POST(request);
  const data = await response.json();

  expect(response.status).toBe(502);
  expect(data.error).toBe("Die KI-Analyse konnte nicht durchgeführt werden.");
  expect(parseMock).toHaveBeenCalledTimes(2);
});

test("liefert 502 bei unvollständigem Antwortentwurf", async () => {
  parseMock.mockResolvedValueOnce({
    status: "completed",
    output_parsed: {
      summary: "Der Kunde meldet eine doppelte Abbuchung.",
      categories: ["payment"],
      needsClarification: false,
    },
  });

  parseMock.mockResolvedValueOnce({
    status: "incomplete",
    output_parsed: null,
  });

  const request = new Request("http://localhost/api/analyze", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: "Bearer test-code",
    },
    body: JSON.stringify({
      message: "Meine Bestellung wurde doppelt abgebucht.",
    }),
  });

  const response = await POST(request);
  const data = await response.json();
  expect(response.status).toBe(502);
  expect(data.error).toBe("Der Antwortentwurf konnte nicht erstellt werden.");
  expect(parseMock).toHaveBeenCalledTimes(2);
});

test("verweigert Zugang ohne Authorization-Header", async () => {
  const request = new Request("http://localhost/api/analyze", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      message: "Meine Bestellung wurde doppelt abgebucht.",
    }),
  });

  const response = await POST(request);
  const data = await response.json();

  expect(response.status).toBe(401);
  expect(data.error).toBe("Ein gültiger Demo-Zugangscode ist erforderlich.");
  expect(parseMock).not.toHaveBeenCalled();
});

test("verweigert Zugang mit falschem Code", async () => {
  const request = new Request("http://localhost/api/analyze", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: "Bearer falsch",
    },
    body: JSON.stringify({
      message: "Meine Bestellung wurde doppelt abgebucht.",
    }),
  });

  const response = await POST(request);
  const data = await response.json();

  expect(response.status).toBe(401);
  expect(data.error).toBe("Ein gültiger Demo-Zugangscode ist erforderlich.");
  expect(parseMock).not.toHaveBeenCalled();
});

test("verweigert Zugang ohne konfigurierten Demo-Code", async () => {
  vi.stubEnv("DEMO_ACCESS_TOKEN", undefined);
  const request = new Request("http://localhost/api/analyze", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: "Bearer test-code",
    },
    body: JSON.stringify({
      message: "Meine Bestellung wurde doppelt abgebucht.",
    }),
  });

  const response = await POST(request);
  const data = await response.json();

  expect(response.status).toBe(401);
  expect(data.error).toBe("Ein gültiger Demo-Zugangscode ist erforderlich.");
  expect(parseMock).not.toHaveBeenCalled();
});

test("liefert 429 bei erreichtem Anfragelimit", async () => {
  checkDemoRateLimitMock.mockResolvedValueOnce({
    allowed: false,
    retryAfterSeconds: 12,
  });

  const request = new Request("http://localhost/api/analyze", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: "Bearer test-code",
    },
    body: JSON.stringify({
      message: "Meine Bestellung wurde doppelt abgebucht.",
    }),
  });

  const response = await POST(request);

  expect(response.status).toBe(429);
  expect(response.headers.get("Retry-After")).toBe("12");
  expect(parseMock).not.toHaveBeenCalled();
});

test("liefert 503 bei ausgefallener Limit-Prüfung", async () => {
  checkDemoRateLimitMock.mockRejectedValueOnce(
    new Error("Simulierter Redis-Ausfall"),
  );

  const request = new Request("http://localhost/api/analyze", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: "Bearer test-code",
    },
    body: JSON.stringify({
      message: "Meine Bestellung wurde doppelt abgebucht.",
    }),
  });

  const response = await POST(request);
  const data = await response.json();
  expect(response.status).toBe(503);
  expect(data.error).toBe("Das Anfragelimit kann gerade nicht geprüft werden.");
  expect(parseMock).not.toHaveBeenCalled();
});
