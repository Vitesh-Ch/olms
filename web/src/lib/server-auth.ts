import { cookies } from "next/headers"
import type { AuthContext, Role } from "./data-adapter"

/**
 * Minimal cookie-based auth parser.
 * In production, replace this with your real auth provider and role assignment.
 *
 * Cookie name: olms_auth
 * JSON payload: { userId, role, assignedDistrict?, assignedDivision? }
 */
export async function getAuthContext(): Promise<AuthContext> {
  const c = cookies().get("olms_auth")?.value
  if (!c) {
    return {
      userId: "anon",
      role: "dept-head",
    }
  }

  try {
    const parsed = JSON.parse(c) as Partial<AuthContext>
    const role = (parsed.role || "dept-head") as Role
    return {
      userId: String(parsed.userId || "user"),
      role,
      assignedDistrict: parsed.assignedDistrict || null,
      assignedDivision: parsed.assignedDivision || null,
    }
  } catch {
    return { userId: "anon", role: "dept-head" }
  }
}
