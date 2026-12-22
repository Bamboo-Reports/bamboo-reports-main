import { describe, expect, it } from "vitest"
import { getClientInfo } from "@/lib/request/client-info"

const infoFor = (headers: Record<string, string>) => getClientInfo(new Request("https://example.com", { headers }))

describe("getClientInfo", () => {
  it("prefers x-forwarded-for, then x-real-ip, then cf-connecting-ip", () => {
    const all = { "x-forwarded-for": "203.0.113.1", "x-real-ip": "203.0.113.2", "cf-connecting-ip": "203.0.113.3" }
    expect(infoFor(all).ip).toBe("203.0.113.1")
    expect(infoFor({ "x-real-ip": all["x-real-ip"], "cf-connecting-ip": all["cf-connecting-ip"] }).ip).toBe("203.0.113.2")
    expect(infoFor({ "cf-connecting-ip": all["cf-connecting-ip"] }).ip).toBe("203.0.113.3")
  })

  it("falls through when x-forwarded-for has no usable address", () => {
    expect(infoFor({ "x-forwarded-for": " , 10.0.0.1", "x-real-ip": "203.0.113.2" }).ip).toBe("203.0.113.2")
  })

  it("returns nulls when the headers are missing", () => {
    expect(infoFor({})).toEqual({ ip: null, userAgent: null })
  })
})
