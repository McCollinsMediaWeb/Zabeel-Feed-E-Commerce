import type { Access, FieldAccess, PayloadRequest } from "payload";

export type Role = "admin" | "manager" | "editor" | "sales";

const staffRole = (req: PayloadRequest): Role | null =>
  req.user && req.user.collection === "users" ? ((req.user as { role?: Role }).role ?? "editor") : null;

export const has =
  (...roles: Role[]) =>
  ({ req }: { req: PayloadRequest }) => {
    const r = staffRole(req);
    return !!r && (r === "admin" || roles.includes(r));
  };

/** Any signed-in staff member. */
export const staff: Access = ({ req }) => !!staffRole(req);
export const admins: Access = has();
export const content: Access = has("manager", "editor");
export const commerce: Access = has("manager", "sales");
export const catalogEdit: Access = has("manager", "editor");
export const anyone: Access = () => true;

/** Staff see everything; a signed-in customer sees only their own records. */
export const staffOrOwnCustomer =
  (field: string): Access =>
  ({ req }) => {
    if (staffRole(req)) return true;
    if (req.user && req.user.collection === "customers")
      return { or: [{ [field]: { equals: req.user.id } }, { email: { equals: String(req.user.email ?? "").toLowerCase() } }] };
    return false;
  };

export const adminField: FieldAccess = ({ req }) => staffRole(req) === "admin";
