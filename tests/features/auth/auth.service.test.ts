import { setupMockBrowserEnv } from "../../utils/mock-browser-env";

const fetchMock = vi.fn();

vi.stubGlobal("fetch", fetchMock);

function jsonResponse(body: unknown, init: { status?: number; contentType?: string } = {}) {
  return {
    ok: (init.status ?? 200) >= 200 && (init.status ?? 200) < 300,
    status: init.status ?? 200,
    headers: {
      get: (name: string) =>
        name.toLowerCase() === "content-type" ? init.contentType ?? "application/json" : null,
    },
    json: vi.fn().mockResolvedValue(body),
  };
}

function createToken(payload: string) {
  const encoded = Buffer.from(payload, "utf8")
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/g, "");

  return `${encoded}.signature`;
}

describe("auth.service", () => {
  beforeEach(() => {
    setupMockBrowserEnv();
    vi.resetModules();
    fetchMock.mockReset();
    document.cookie = "boundless_access_token=; Max-Age=0; Path=/";
    document.cookie = "boundless_refresh_token=; Max-Age=0; Path=/";
    process.env.NEXT_PUBLIC_API_BASE_URL = "https://api.example.com";
  });

  it("registers with mapped payload fields", async () => {
    fetchMock.mockResolvedValue(jsonResponse({ success: true }));
    const { registerRequest } = await import("@/features/auth/services/auth.service");

    await registerRequest({
      nama_lengkap: "Grace Karin",
      email: "grace@example.com",
      password: "secret",
      role: "admin",
    });

    expect(fetchMock).toHaveBeenCalledWith("https://api.example.com/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        nama_lengkap: "Grace Karin",
        email: "grace@example.com",
        role: "user",
        password: "secret",
      }),
    });
  });

  it("logs in using token aliases from the API response", async () => {
    fetchMock.mockResolvedValue(
      jsonResponse({
        access_token: createToken("token-id|access|user-1|admin|2000000000"),
        refreshToken: "refresh-token",
      })
    );
    const { loginRequest } = await import("@/features/auth/services/auth.service");

    await expect(
      loginRequest({
        email: "grace@example.com",
        password: "secret",
      })
    ).resolves.toEqual({
      accessToken: createToken("token-id|access|user-1|admin|2000000000"),
      refreshToken: "refresh-token",
    });
  });

  it("falls back to the payload email and default role when claims are missing", async () => {
    fetchMock.mockResolvedValue(
      jsonResponse({
        AccessToken: "not-a-valid-token",
        refresh_token: "refresh-token",
      })
    );
    const { loginRequest } = await import("@/features/auth/services/auth.service");

    await expect(
      loginRequest({
        email: "grace@example.com",
        password: "secret",
      })
    ).resolves.toEqual({
      accessToken: "not-a-valid-token",
      refreshToken: "refresh-token",
    });
  });

  it("throws when the auth response does not contain both tokens", async () => {
    fetchMock.mockResolvedValue(jsonResponse({ access_token: "token-only" }));
    const { loginRequest } = await import("@/features/auth/services/auth.service");

    await expect(
      loginRequest({
        email: "grace@example.com",
        password: "secret",
      })
    ).rejects.toThrow("Invalid auth response from server");
  });

  it("throws the server message for failed auth requests", async () => {
    fetchMock.mockResolvedValue(
      jsonResponse({ message: "Email already used" }, { status: 400 })
    );
    const { registerRequest } = await import("@/features/auth/services/auth.service");

    await expect(
      registerRequest({
        nama_lengkap: "Grace Karin",
        email: "grace@example.com",
        password: "secret",
        role: "user",
      })
    ).rejects.toThrow("Email already used");
  });

  it("falls back to the error field and default message for failed auth requests", async () => {
    fetchMock
      .mockResolvedValueOnce(jsonResponse({ error: "Unauthorized" }, { status: 401 }))
      .mockResolvedValueOnce({
        ok: false,
        status: 500,
        headers: {
          get: () => "text/plain",
        },
      });
    const { loginRequest, registerRequest } = await import("@/features/auth/services/auth.service");

    await expect(
      loginRequest({
        email: "grace@example.com",
        password: "secret",
      })
    ).rejects.toThrow("Unauthorized");

    await expect(
      registerRequest({
        nama_lengkap: "Grace Karin",
        email: "grace@example.com",
        password: "secret",
        role: "user",
      })
    ).rejects.toThrow("Authentication request failed");
  });

  it("posts logout with a bearer token", async () => {
    fetchMock.mockResolvedValue({ ok: true, headers: { get: () => null } });
    const { logoutRequest } = await import("@/features/auth/services/auth.service");

    await logoutRequest("access-token");

    expect(fetchMock).toHaveBeenCalledWith("https://api.example.com/auth/logout", {
      method: "POST",
      headers: { Authorization: "Bearer access-token" },
    });
  });

  it("reads valid auth tokens from cookies", async () => {
    const accessToken = createToken(`token-id|access|user-1|user|${Math.floor(Date.now() / 1000) + 3600}`);
    document.cookie = `boundless_access_token=${encodeURIComponent(accessToken)}`;
    document.cookie = "boundless_refresh_token=refresh-token";
    const { getAuthToken } = await import("@/features/auth/services/auth.service");

    expect(getAuthToken()).toEqual({
      accessToken,
      refreshToken: "refresh-token",
    });
  });

  it("refreshes an access token using the access_token field", async () => {
    fetchMock.mockResolvedValue(jsonResponse({ access_token: "new-access-token" }));
    const { refreshAccessToken } = await import("@/features/auth/services/auth.service");

    await expect(refreshAccessToken("refresh-token")).resolves.toEqual({
      accessToken: "new-access-token",
    });
    expect(fetchMock).toHaveBeenCalledWith(
      "https://api.example.com/auth/refresh",
      expect.objectContaining({ body: JSON.stringify({ refresh_token: "refresh-token" }) }),
    );
  });

  it("refreshes an access token using the accessToken alias", async () => {
    fetchMock.mockResolvedValue(jsonResponse({ accessToken: "alias-token" }));
    const { refreshAccessToken } = await import("@/features/auth/services/auth.service");

    await expect(refreshAccessToken("refresh-token")).resolves.toEqual({
      accessToken: "alias-token",
    });
  });

  it("throws when refresh response contains no access token", async () => {
    fetchMock.mockResolvedValue(jsonResponse({}));
    const { refreshAccessToken } = await import("@/features/auth/services/auth.service");

    await expect(refreshAccessToken("refresh-token")).rejects.toThrow(
      "Invalid refresh response from server",
    );
  });

  it("fetches and maps user data including optional fields", async () => {
    fetchMock.mockResolvedValue(
      jsonResponse({
        user_id: "u1",
        nama_lengkap: "Grace Karin",
        email: "grace@example.com",
        role: "user",
        has_pending_payment: true,
        transaction_id: "txn-1",
        is_premium: true,
        premium_start_at: "2024-01-01",
        premium_end_at: "2025-01-01",
      }),
    );
    const { getMe } = await import("@/features/auth/services/auth.service");

    await expect(getMe("access-token")).resolves.toEqual({
      userId: "u1",
      nama_lengkap: "Grace Karin",
      email: "grace@example.com",
      role: "user",
      hasPendingPayment: true,
      transactionId: "txn-1",
      isPremium: true,
      premiumStartAt: "2024-01-01",
      premiumEndAt: "2025-01-01",
    });
    expect(fetchMock).toHaveBeenCalledWith(
      "https://api.example.com/auth/me",
      expect.objectContaining({ headers: { Authorization: "Bearer access-token" } }),
    );
  });

  it("returns null for absent optional user fields", async () => {
    fetchMock.mockResolvedValue(
      jsonResponse({
        user_id: "u2",
        nama_lengkap: "Test",
        email: "test@example.com",
        role: "user",
        has_pending_payment: false,
        is_premium: false,
      }),
    );
    const { getMe } = await import("@/features/auth/services/auth.service");
    const result = await getMe("access-token");

    expect(result.transactionId).toBeNull();
    expect(result.premiumStartAt).toBeNull();
    expect(result.premiumEndAt).toBeNull();
  });

  it("throws AuthApiError when getMe returns non-ok status", async () => {
    fetchMock.mockResolvedValue({ ok: false, status: 401, json: vi.fn(), headers: { get: () => null } });
    const { getMe } = await import("@/features/auth/services/auth.service");

    await expect(getMe("bad-token")).rejects.toMatchObject({
      name: "AuthApiError",
      statusCode: 401,
    });
  });

  it("updateProfileRequest succeeds on ok response", async () => {
    fetchMock.mockResolvedValue({ ok: true, headers: { get: () => null } });
    const { updateProfileRequest } = await import("@/features/auth/services/auth.service");

    await expect(updateProfileRequest("access-token", "New Name")).resolves.toBeUndefined();
    expect(fetchMock).toHaveBeenCalledWith(
      "https://api.example.com/auth/me",
      expect.objectContaining({
        method: "PUT",
        body: JSON.stringify({ nama_lengkap: "New Name" }),
      }),
    );
  });

  it("updateProfileRequest throws error message from payload", async () => {
    fetchMock.mockResolvedValue({
      ok: false,
      status: 422,
      json: vi.fn().mockResolvedValue({ error: "nama tidak boleh kosong" }),
      headers: { get: () => null },
    });
    const { updateProfileRequest } = await import("@/features/auth/services/auth.service");

    await expect(updateProfileRequest("access-token", "")).rejects.toThrow(
      "nama tidak boleh kosong",
    );
  });

  it("updateProfileRequest throws fallback when payload has no error field", async () => {
    fetchMock.mockResolvedValue({
      ok: false,
      status: 500,
      json: vi.fn().mockResolvedValue({}),
      headers: { get: () => null },
    });
    const { updateProfileRequest } = await import("@/features/auth/services/auth.service");

    await expect(updateProfileRequest("access-token", "X")).rejects.toThrow(
      "Failed to update profile",
    );
  });

  it("updateProfileRequest throws fallback when json() rejects", async () => {
    fetchMock.mockResolvedValue({
      ok: false,
      status: 500,
      json: vi.fn().mockRejectedValue(new Error("not json")),
      headers: { get: () => null },
    });
    const { updateProfileRequest } = await import("@/features/auth/services/auth.service");

    await expect(updateProfileRequest("access-token", "X")).rejects.toThrow(
      "Failed to update profile",
    );
  });

  it("changePasswordRequest succeeds on ok response", async () => {
    fetchMock.mockResolvedValue({ ok: true, headers: { get: () => null } });
    const { changePasswordRequest } = await import("@/features/auth/services/auth.service");

    await expect(changePasswordRequest("access-token", "old-pass", "new-pass")).resolves.toBeUndefined();
    expect(fetchMock).toHaveBeenCalledWith(
      "https://api.example.com/auth/me/password",
      expect.objectContaining({
        method: "PUT",
        body: JSON.stringify({ current_password: "old-pass", new_password: "new-pass" }),
      }),
    );
  });

  it("changePasswordRequest throws error message from payload", async () => {
    fetchMock.mockResolvedValue({
      ok: false,
      status: 400,
      json: vi.fn().mockResolvedValue({ error: "password salah" }),
      headers: { get: () => null },
    });
    const { changePasswordRequest } = await import("@/features/auth/services/auth.service");

    await expect(changePasswordRequest("access-token", "wrong", "new")).rejects.toThrow(
      "password salah",
    );
  });

  it("changePasswordRequest throws fallback when payload has no error field", async () => {
    fetchMock.mockResolvedValue({
      ok: false,
      status: 500,
      json: vi.fn().mockResolvedValue({}),
      headers: { get: () => null },
    });
    const { changePasswordRequest } = await import("@/features/auth/services/auth.service");

    await expect(changePasswordRequest("access-token", "old", "new")).rejects.toThrow(
      "Failed to change password",
    );
  });

  it("changePasswordRequest throws fallback when json() rejects", async () => {
    fetchMock.mockResolvedValue({
      ok: false,
      status: 500,
      json: vi.fn().mockRejectedValue(new Error("not json")),
      headers: { get: () => null },
    });
    const { changePasswordRequest } = await import("@/features/auth/services/auth.service");

    await expect(changePasswordRequest("access-token", "old", "new")).rejects.toThrow(
      "Failed to change password",
    );
  });

  it("uses the localhost fallback URL when the env var is absent", async () => {
    delete process.env.NEXT_PUBLIC_API_BASE_URL;
    fetchMock.mockResolvedValue(jsonResponse({ success: true }));
    const { registerRequest } = await import("@/features/auth/services/auth.service");

    await registerRequest({ nama_lengkap: "T", email: "t@t.com", password: "p", role: "user" });

    expect(fetchMock.mock.calls[0][0]).toContain("http://localhost:8080");
  });

  it("handles a successful auth response with no content-type header", async () => {
    fetchMock.mockResolvedValue({ ok: true, status: 200, headers: { get: () => null } });
    const { registerRequest } = await import("@/features/auth/services/auth.service");

    await expect(
      registerRequest({ nama_lengkap: "T", email: "t@t.com", password: "p", role: "user" }),
    ).resolves.toBeUndefined();
  });

  it("returns null from getAuthToken when document is undefined", async () => {
    vi.stubGlobal("document", undefined);
    try {
      const { getAuthToken } = await import("@/features/auth/services/auth.service");
      expect(getAuthToken()).toBeNull();
    } finally {
      vi.unstubAllGlobals();
      setupMockBrowserEnv();
    }
  });

  it("returns null from getAuthToken when window is undefined", async () => {
    const { getAuthToken } = await import("@/features/auth/services/auth.service");
    vi.stubGlobal("window", undefined);
    try {
      expect(getAuthToken()).toBeNull();
    } finally {
      vi.unstubAllGlobals();
      setupMockBrowserEnv();
    }
  });

  it("returns null when auth cookies are missing, expired, or access throws", async () => {
    const { getAuthToken } = await import("@/features/auth/services/auth.service");

    expect(getAuthToken()).toBeNull();

    document.cookie = `boundless_access_token=${encodeURIComponent(
      createToken(`token-id|access|user-1|user|${Math.floor(Date.now() / 1000) - 60}`)
    )}`;
    document.cookie = "boundless_refresh_token=refresh-token";
    expect(getAuthToken()).toBeNull();

    const cookieDescriptor = Object.getOwnPropertyDescriptor(Document.prototype, "cookie");
    Object.defineProperty(document, "cookie", {
      configurable: true,
      get() {
        throw new Error("cookie blocked");
      },
    });

    expect(getAuthToken()).toBeNull();

    if (cookieDescriptor) {
      Object.defineProperty(document, "cookie", cookieDescriptor);
    }
  });
});
