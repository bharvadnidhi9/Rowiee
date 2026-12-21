import { readFileSync } from "node:fs";
import path from "node:path";
import openapiTS, { COMMENT_HEADER, astToString } from "openapi-typescript";

describe("OpenAPI type contract", () => {
  it("committed types match the committed schema", async () => {
    const specPath = path.resolve(process.cwd(), "src/lib/api/openapi.json");
    const typesPath = path.resolve(process.cwd(), "src/lib/api/schema.d.ts");
    const spec = readFileSync(specPath, "utf8");
    const nodes = await openapiTS(spec);
    const generated = COMMENT_HEADER + astToString(nodes);
    const committed = readFileSync(typesPath, "utf8");
    expect(committed.trim()).toBe(generated.trim());
  });
});
