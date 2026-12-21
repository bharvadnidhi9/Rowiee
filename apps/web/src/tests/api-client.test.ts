import { ApiError, getErrorMessage, unwrap } from "@/lib/api";

describe("typed API client", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("unwraps successful JSON responses", async () => {
    const response = new Response(JSON.stringify({ id: "1" }), { status: 200 });
    const result = await unwrap(Promise.resolve({ data: { id: "1" }, error: undefined, response }));
    expect(result).toEqual({ id: "1" });
  });

  it("turns API error details into a typed ApiError", async () => {
    const response = new Response(JSON.stringify({ detail: { message: "Backend unavailable", code: "db_down" } }), { status: 503 });
    await expect(
      unwrap(
        Promise.resolve({
          data: undefined,
          error: { detail: { message: "Backend unavailable", code: "db_down" } },
          response,
        }),
      ),
    ).rejects.toMatchObject({ status: 503, code: "db_down", message: "Backend unavailable" });
  });

  it("surfaces connection failures instead of fake data", async () => {
    const response = new Response("", { status: 500 });
    const err = new ApiError("Connection failed", 0);
    expect(getErrorMessage(err)).toBe("Connection failed");
    await expect(unwrap(Promise.resolve({ data: { fake: true }, error: err, response }))).rejects.toBeInstanceOf(ApiError);
  });
});
