import { parseSSE } from "@/lib/api";

describe("SSE parser", () => {
  it("emits complete frames incrementally and keeps partial data buffered", () => {
    const first = parseSSE('event: meta\ndata: {"conversation_id":"c1"}\n\nevent: chunk\ndata: {"tex');
    expect(first.events).toEqual([{ event: "meta", data: { conversation_id: "c1" } }]);
    expect(first.rest).toBe('event: chunk\ndata: {"tex');

    const second = parseSSE(first.rest + 't":"Hel"}\n\nevent: chunk\ndata: {"text":"lo"}\n\n');
    expect(second.events).toEqual([
      { event: "chunk", data: { text: "Hel" } },
      { event: "chunk", data: { text: "lo" } },
    ]);
    expect(second.rest).toBe("");
  });

  it("turns malformed JSON into a typed error event instead of throwing", () => {
    const result = parseSSE('event: chunk\ndata: {oops}\n\n');
    expect(result.events[0].event).toBe("error");
    expect(result.events[0].data.code).toBe("malformed_sse");
  });
});
