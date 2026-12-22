import { describe, expect, it } from "vitest"
import { canExportData, DEFAULT_USER_ROLE, normalizeUserRole } from "@/lib/auth/roles"

// Only the exact string "admin" may export. Anything else, whatever its type,
// has to end up as a viewer.
describe("user roles", () => {
  it("defaults to viewer, who cannot export", () => {
    expect(DEFAULT_USER_ROLE).toBe("viewer")
    expect(canExportData(DEFAULT_USER_ROLE)).toBe(false)
  })

  it.each(["superadmin", "ADMIN", " admin ", "admin,viewer", ""])("does not treat the text %j as admin", (role) => {
    expect(normalizeUserRole(role)).toBe("viewer")
    expect(canExportData(normalizeUserRole(role))).toBe(false)
  })

  it.each([null, undefined, 0, 1, true, {}, ["admin"], { role: "admin" }])("does not treat the value %j as admin", (role) => {
    expect(normalizeUserRole(role)).toBe("viewer")
  })
})
