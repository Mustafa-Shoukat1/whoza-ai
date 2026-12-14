import { readFileSync } from "node:fs"
import path from "node:path"
import { describe, expect, it } from "vitest"

// AI crawlers read /llms.txt and /.well-known/llms.txt (and the -full versions). The two copies
// drifted once: /.well-known/llms-full.txt sat four months stale and contradicted the main file.
// Keep them byte-identical, and keep the claims we have retired out of both.
const read = (p: string) => readFileSync(path.join(process.cwd(), "public", p), "utf8").replace(/\r\n/g, "\n")

describe("llms files", () => {
  for (const name of ["llms.txt", "llms-full.txt"]) {
    it(`/.well-known/${name} matches /${name}`, () => {
      expect(read(`.well-known/${name}`)).toBe(read(name))
    })
  }

  it("make no unbacked claims", () => {
    const text = read("llms-full.txt") + read("llms.txt")
    for (const banned of [/SOC 2/i, /4\.9\s*\/\s*5/, /verified reviews/i, /money-back/i, /unlimited/i]) {
      expect(text).not.toMatch(banned)
    }
  })
})
