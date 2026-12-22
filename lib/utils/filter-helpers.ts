import type { FilterValue } from "@/lib/types"

type CompiledValueFilter = {
  includeSet: Set<string>
  excludeSet: Set<string>
}

type CompiledKeywordFilter = {
  includeKeywords: string[]
  excludeKeywords: string[]
}

const valueFilterCache = new WeakMap<FilterValue[], CompiledValueFilter>()
const keywordFilterCache = new WeakMap<FilterValue[], CompiledKeywordFilter>()

const getCompiledValueFilter = (filterArray: FilterValue[]): CompiledValueFilter => {
  const cached = valueFilterCache.get(filterArray)
  if (cached) return cached

  const includeSet = new Set<string>()
  const excludeSet = new Set<string>()

  for (const filter of filterArray) {
    if (filter.mode === "exclude") {
      excludeSet.add(filter.value)
    } else {
      includeSet.add(filter.value)
    }
  }

  const compiled = { includeSet, excludeSet }
  valueFilterCache.set(filterArray, compiled)
  return compiled
}

const getCompiledKeywordFilter = (filterArray: FilterValue[]): CompiledKeywordFilter => {
  const cached = keywordFilterCache.get(filterArray)
  if (cached) return cached

  const includeKeywords: string[] = []
  const excludeKeywords: string[] = []

  for (const filter of filterArray) {
    const value = filter.value.toLowerCase()
    if (filter.mode === "exclude") {
      excludeKeywords.push(value)
    } else {
      includeKeywords.push(value)
    }
  }

  const compiled = { includeKeywords, excludeKeywords }
  keywordFilterCache.set(filterArray, compiled)
  return compiled
}

export function createValueMatcher(filterArray: FilterValue[]) {
  if (filterArray.length === 0) {
    return () => true
  }

  const { includeSet, excludeSet } = getCompiledValueFilter(filterArray)

  return (value: string | null | undefined): boolean => {
    if (value == null) {
      return includeSet.size === 0
    }

    if (excludeSet.size > 0 && excludeSet.has(value)) {
      return false
    }

    if (includeSet.size > 0) {
      return includeSet.has(value)
    }

    return true
  }
}

/**
 * Lowercased forms an account-name pick can match (#308): the raw value, plus
 * the value with whitespace runs and zero-width spaces collapsed, so picks
 * saved with line breaks still match the warehouse name. Shared by the client
 * matcher and the SQL clause (lib/dashboard/filtering-sql.ts) to keep them equal.
 */
export function accountNameMatchForms(value: string): string[] {
  const lower = value.toLowerCase()
  const collapsed = lower.replace(/[\s\u200B-\u200D\uFEFF]+/g, " ").trim()
  return collapsed === lower ? [lower] : [lower, collapsed]
}

/**
 * Account Name filter: whole-name, case-insensitive match against picked names
 * (#308). A NULL name is treated as "", so it passes excludes and fails includes.
 */
export function createAccountNameMatcher(filterArray: FilterValue[]) {
  if (filterArray.length === 0) {
    return () => true
  }

  const include = new Set(filterArray.filter((f) => f.mode !== "exclude").flatMap((f) => accountNameMatchForms(f.value)))
  const exclude = new Set(filterArray.filter((f) => f.mode === "exclude").flatMap((f) => accountNameMatchForms(f.value)))

  return (value: string | null | undefined): boolean => {
    const lowerValue = (value ?? "").toLowerCase()
    if (exclude.has(lowerValue)) return false
    if (include.size > 0) return include.has(lowerValue)
    return true
  }
}

/**
 * Whether the account name filters look for specific accounts. Only included
 * names or keywords do: those skip the GCC visibility setting so a named
 * account is found whichever group it is in. Excluded names only remove
 * accounts, so the visibility setting still applies (GCCs minus a list, not
 * every account minus it).
 */
export function hasAccountNameSearch(keywords: FilterValue[], names: FilterValue[]): boolean {
  return keywords.some((v) => v.mode !== "exclude") || names.some((v) => v.mode !== "exclude")
}

export function createKeywordMatcher(filterArray: FilterValue[]) {
  if (filterArray.length === 0) {
    return () => true
  }

  const { includeKeywords, excludeKeywords } = getCompiledKeywordFilter(filterArray)

  return (value: string | null | undefined): boolean => {
    const lowerValue = (value ?? "").toLowerCase()

    if (excludeKeywords.length > 0 && excludeKeywords.some((keyword) => lowerValue.includes(keyword))) {
      return false
    }

    if (includeKeywords.length > 0) {
      return includeKeywords.some((keyword) => lowerValue.includes(keyword))
    }

    return true
  }
}
