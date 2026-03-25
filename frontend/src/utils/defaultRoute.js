/** @param {string} role */
export function defaultRoute(role) {
  if (role === "admin") return "/admin/dashboard";
  if (role === "manager") return "/admin/analytics";
  return "/user/create-order";
}

export const STAFF_ROLES = ["staff", "user"];
