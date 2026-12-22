import { zodResolver } from "@hookform/resolvers/zod"
import { describe, expect, it } from "vitest"
import type { FieldValues, Resolver } from "react-hook-form"
import { forgotPasswordSchema, signInSchema, updatePasswordSchema } from "@/lib/validators/auth"

// Runs each schema through the same resolver the sign-in pages use, so a zod or
// resolver upgrade that stops field messages from reaching the form fails here.
async function validate<TIn extends FieldValues, TOut>(resolver: Resolver<TIn, unknown, TOut>, values: TIn) {
  return resolver(values, undefined, { fields: {}, shouldUseNativeValidation: false })
}

describe("auth form validation", () => {
  it("shows a message on each bad sign-in field", async () => {
    const { errors } = await validate(zodResolver(signInSchema), { email: "nope", password: "123", rememberMe: true })
    expect(errors).toMatchObject({
      email: { message: "Enter a valid email." },
      password: { message: "Password must be at least 6 characters." },
    })
  })

  it("trims the email and defaults rememberMe to true", async () => {
    const { values, errors } = await validate(zodResolver(signInSchema), { email: " a@example.com ", password: "secret1" })
    expect(errors).toEqual({})
    expect(values).toEqual({ email: "a@example.com", password: "secret1", rememberMe: true })
  })

  it("rejects a bad email on the forgot password form", async () => {
    const { errors } = await validate(zodResolver(forgotPasswordSchema), { email: "" })
    expect(errors).toMatchObject({ email: { message: "Enter a valid email." } })
  })

  it("puts the mismatch message on the confirm password field", async () => {
    const { errors } = await validate(zodResolver(updatePasswordSchema), {
      password: "longenough1",
      confirmPassword: "longenough2",
    })
    expect(errors).toMatchObject({ confirmPassword: { message: "Passwords do not match." } })
    expect(errors).not.toHaveProperty("password")
  })
})
