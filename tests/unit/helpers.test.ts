import { describe, expect, it } from "vitest"
import {
  formatAccountLocation,
  formatLocation,
  formatRevenueInMillions,
  parseRevenue,
} from "@/lib/utils/helpers"

describe("parseRevenue", () => {
  it("returns 0 for null or undefined", () => {
    expect(parseRevenue(null)).toBe(0)
    expect(parseRevenue(undefined)).toBe(0)
  })

  it("passes a numeric value through", () => {
    expect(parseRevenue(1500)).toBe(1500)
  })

  it("parses a numeric string", () => {
    expect(parseRevenue("2500")).toBe(2500)
  })

  it("parses a leading number from a messy string", () => {
    expect(parseRevenue("1200 million")).toBe(1200)
  })

  it("returns 0 for an unparseable string", () => {
    expect(parseRevenue("N/A")).toBe(0)
  })
})

describe("formatRevenueInMillions", () => {
  it("appends an M suffix", () => {
    expect(formatRevenueInMillions(5)).toBe("5M")
  })

  it("uses locale grouping for large values", () => {
    expect(formatRevenueInMillions(1000)).toBe(`${(1000).toLocaleString()}M`)
  })
})

describe("formatLocation", () => {
  it("shows only the city when the city is known", () => {
    expect(formatLocation("Pune", "Maharashtra", "India")).toBe("Pune")
    expect(formatLocation(" Pune ", "TBA", "India")).toBe("Pune")
  })

  it("falls back to the state when the city is blank or TBA", () => {
    expect(formatLocation("TBA", "Karnataka", "India")).toBe("Karnataka")
    expect(formatLocation("  ", "Karnataka", "India")).toBe("Karnataka")
    expect(formatLocation(null, "Karnataka")).toBe("Karnataka")
  })

  it("falls back to the country, then India", () => {
    expect(formatLocation("tba", "", "United States")).toBe("United States")
    expect(formatLocation(null, null, "TBA")).toBe("India")
    expect(formatLocation(undefined, undefined)).toBe("India")
  })
})

describe("formatAccountLocation", () => {
  it("uses the HQ city, else state, else country, and stays blank with none", () => {
    expect(formatAccountLocation({ account_hq_city: "Campbell", account_hq_state: "California", account_hq_country: "United States" })).toBe("Campbell")
    expect(formatAccountLocation({ account_hq_city: "TBA", account_hq_state: "California", account_hq_country: "United States" })).toBe("California")
    expect(formatAccountLocation({ account_hq_city: null, account_hq_state: "", account_hq_country: "Japan" })).toBe("Japan")
    expect(formatAccountLocation({ account_hq_city: null, account_hq_country: null })).toBe("")
  })
})
