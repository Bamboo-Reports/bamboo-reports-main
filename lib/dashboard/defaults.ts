import type { Filters } from "@/lib/types"

export const DEFAULT_REVENUE_RANGE: [number, number] = [0, 1000000]
export const DEFAULT_YEARS_IN_INDIA_RANGE: [number, number] = [0, 1000000]
export const DEFAULT_CENTER_INC_YEAR_RANGE: [number, number] = [0, 1000000]

/** Filter keys that were renamed: old name to current name. */
const RENAMED_FILTER_KEYS = {
  prospectHeadTypeValues: "prospectRoleValues",
} as const satisfies Record<string, keyof Filters>

/**
 * Moves renamed keys to their current names. Saved filters, past exports and
 * shared links made before a rename still carry the old ones. A current key
 * wins when both are present.
 */
export function renameLegacyFilterKeys<T extends object>(source: T): T {
  const out = { ...source } as Record<string, unknown>
  for (const [oldKey, newKey] of Object.entries(RENAMED_FILTER_KEYS)) {
    if (!Object.hasOwn(out, oldKey)) continue
    if (!Object.hasOwn(out, newKey)) out[newKey] = out[oldKey]
    delete out[oldKey]
  }
  return out as T
}

export function createDefaultFilters(overrides: Partial<Filters> = {}): Filters {
  return {
    accountVisibilityMode: overrides.accountVisibilityMode ?? "gcc",
    accountHqRegionValues: overrides.accountHqRegionValues ?? [],
    accountHqCountryValues: overrides.accountHqCountryValues ?? [],
    accountHqIndustryValues: overrides.accountHqIndustryValues ?? [],
    accountPrimaryCategoryValues: overrides.accountPrimaryCategoryValues ?? [],
    accountPrimaryNatureValues: overrides.accountPrimaryNatureValues ?? [],
    accountNasscomStatusValues: overrides.accountNasscomStatusValues ?? [],
    accountHqEmployeeRangeValues: overrides.accountHqEmployeeRangeValues ?? [],
    accountCenterEmployeesRangeValues: overrides.accountCenterEmployeesRangeValues ?? [],
    accountHqRevenueRange: overrides.accountHqRevenueRange ?? DEFAULT_REVENUE_RANGE,
    accountHqRevenueIncludeNull: overrides.accountHqRevenueIncludeNull ?? true,
    accountYearsInIndiaRange: overrides.accountYearsInIndiaRange ?? DEFAULT_YEARS_IN_INDIA_RANGE,
    yearsInIndiaIncludeNull: overrides.yearsInIndiaIncludeNull ?? true,
    accountGlobalLegalNameKeywords: overrides.accountGlobalLegalNameKeywords ?? [],
    accountNameValues: overrides.accountNameValues ?? [],
    accountListValues: overrides.accountListValues ?? [],
    centerTypeValues: overrides.centerTypeValues ?? [],
    centerFocusValues: overrides.centerFocusValues ?? [],
    centerCityValues: overrides.centerCityValues ?? [],
    centerStateValues: overrides.centerStateValues ?? [],
    centerEmployeesRangeValues: overrides.centerEmployeesRangeValues ?? [],
    centerStatusValues: overrides.centerStatusValues ?? [],
    centerIncYearRange: overrides.centerIncYearRange ?? DEFAULT_CENTER_INC_YEAR_RANGE,
    centerIncYearIncludeNull: overrides.centerIncYearIncludeNull ?? true,
    functionNameValues: overrides.functionNameValues ?? [],
    techSoftwareInUseKeywords: overrides.techSoftwareInUseKeywords ?? [],
    prospectDepartmentValues: overrides.prospectDepartmentValues ?? [],
    prospectRoleValues: overrides.prospectRoleValues ?? [],
    prospectLevelValues: overrides.prospectLevelValues ?? [],
    prospectEngagedValues: overrides.prospectEngagedValues ?? [],
    prospectCityValues: overrides.prospectCityValues ?? [],
    prospectTitleKeywords: overrides.prospectTitleKeywords ?? [],
  }
}
