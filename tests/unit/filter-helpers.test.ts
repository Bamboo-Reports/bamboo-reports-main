import { describe, expect, it } from "vitest"
import {
  createKeywordMatcher,
  createValueMatcher,
} from "@/lib/utils/filter-helpers"
import { fv } from "../fixtures/domain"

describe("filter helpers", () => {
  it("matches everything when no values are selected", () => {
    expect(createValueMatcher([])("anything")).toBe(true)
    expect(createKeywordMatcher([])("anything")).toBe(true)
  })

  it("supports include and exclude value filters", () => {
    const matcher = createValueMatcher([fv("India"), fv("USA", "exclude")])
    expect(matcher("India")).toBe(true)
    expect(matcher("USA")).toBe(false)
    expect(matcher("Germany")).toBe(false)
  })

  it("matches everything except excluded when only exclude value filter is used", () => {
    const matcher = createValueMatcher([fv("USA", "exclude")])
    expect(matcher("India")).toBe(true)
    expect(matcher("USA")).toBe(false)
  })

  it("allows null values only when there are no include filters", () => {
    expect(createValueMatcher([fv("India")])(null)).toBe(false)
    expect(createValueMatcher([fv("USA", "exclude")])(null)).toBe(true)
  })

  it("matches keyword filters case-insensitively and applies exclusions first", () => {
    const matcher = createKeywordMatcher([fv("engineer"), fv("intern", "exclude")])
    expect(matcher("Senior Engineering Leader")).toBe(true)
    expect(matcher("Engineering Intern")).toBe(false)
    expect(matcher("Sales Leader")).toBe(false)
  })

  it("matches everything except excluded when only exclude keyword filter is used", () => {
    const matcher = createKeywordMatcher([fv("intern", "exclude")])
    expect(matcher("Senior Engineering Leader")).toBe(true)
    expect(matcher("Engineering Intern")).toBe(false)
  })
  
  it("handles null value in keyword matcher properly", () => {
    const matcher = createKeywordMatcher([fv("intern", "exclude")])
    expect(matcher(null)).toBe(true)
    const matcher2 = createKeywordMatcher([fv("engineer")])
    expect(matcher2(null)).toBe(false)
  })
})
