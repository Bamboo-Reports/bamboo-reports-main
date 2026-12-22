import { describe, expect, it } from "vitest"
import { getAccountChartData, getCenterChartData, getProspectChartData } from "@/lib/dashboard/charts"
import { makeAccount, makeCenter, makeFunction, makeProspect } from "../fixtures/domain"

const twelve = Array.from({ length: 12 }, (_, i) => `Range ${i}`)

describe("dashboard chart data", () => {
  it("returns empty charts for no rows", () => {
    expect(getAccountChartData([])).toEqual({
      regionData: [],
      primaryNatureData: [],
      revenueRangeData: [],
      employeesRangeData: [],
    })
    expect(getCenterChartData([], [])).toEqual({ centerTypeData: [], employeesRangeData: [], cityData: [], functionData: [] })
    expect(getProspectChartData([])).toEqual({ departmentData: [], levelData: [], cityData: [] })
  })

  it("builds each account chart from its own column", () => {
    const data = getAccountChartData([
      makeAccount({ account_hq_country: "India", account_primary_category: "Technology", account_hq_revenue_range: "1Bn - 5Bn", account_center_employees_range: "1K - 5K" }),
      makeAccount({ account_hq_country: "India", account_primary_category: "Retail", account_hq_revenue_range: "1Bn - 5Bn", account_center_employees_range: "5K - 10K" }),
      makeAccount({ account_hq_country: "Germany", account_primary_category: "Retail", account_hq_revenue_range: "1Bn - 5Bn", account_center_employees_range: "5K - 10K" }),
    ])
    expect(data.regionData).toEqual([{ name: "India", value: 2 }, { name: "Germany", value: 1 }])
    expect(data.primaryNatureData).toEqual([{ name: "Retail", value: 2 }, { name: "Technology", value: 1 }])
    expect(data.revenueRangeData).toEqual([{ name: "1Bn - 5Bn", value: 3 }])
    expect(data.employeesRangeData).toEqual([{ name: "5K - 10K", value: 2 }, { name: "1K - 5K", value: 1 }])
  })

  it("keeps every range bucket but caps the country chart at ten", () => {
    const accounts = twelve.map((range) =>
      makeAccount({ account_hq_country: range, account_hq_revenue_range: range, account_center_employees_range: range })
    )
    const data = getAccountChartData(accounts)
    expect(data.revenueRangeData).toHaveLength(12)
    expect(data.employeesRangeData).toHaveLength(12)
    expect(data.regionData).toHaveLength(10)

    const centers = twelve.map((range) => makeCenter({ center_employees_range: range }))
    expect(getCenterChartData(centers, []).employeesRangeData).toHaveLength(12)
  })

  it("counts functions only for the centres shown", () => {
    const functions = [
      makeFunction({ cn_unique_key: "CN-1", function_name: "Engineering" }),
      makeFunction({ cn_unique_key: "CN-2", function_name: "Finance" }),
    ]
    expect(getCenterChartData([makeCenter({ cn_unique_key: "CN-1" })], functions).functionData).toEqual([
      { name: "Engineering", value: 1 },
    ])
  })

  it("builds each prospect chart from its own column", () => {
    const data = getProspectChartData([
      makeProspect({ prospect_department: "IT", prospect_level: "VP", prospect_city: "Pune" }),
      makeProspect({ prospect_department: "IT", prospect_level: "Director", prospect_city: "Pune" }),
      makeProspect({ prospect_department: "HR", prospect_level: "Director", prospect_city: "Pune" }),
    ])
    expect(data.departmentData).toEqual([{ name: "IT", value: 2 }, { name: "HR", value: 1 }])
    expect(data.levelData).toEqual([{ name: "Director", value: 2 }, { name: "VP", value: 1 }])
    expect(data.cityData).toEqual([{ name: "Pune", value: 3 }])
  })
})
