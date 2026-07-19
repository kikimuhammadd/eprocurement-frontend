export const PR_STATUS = {
  DRAFT: "draft",
  PENDING: "pending",
  APPROVED: "approved",
  REJECTED: "rejected",
} as const;

export const URGENCY_LEVELS = {
  NORMAL: "normal",
  URGENT: "urgent",
  CRITICAL: "critical",
} as const;

export const USER_ROLES = {
  REQUESTER: "requester",
  MANAGER: "manager",
  ADMIN: "admin",
} as const;

export const ROUTES = {
  HOME: "/",
  LOGIN: "/login",
  DASHBOARD: "/dashboard",
  CREATE_PR: "/pr/create",
  PR_LIST: "/pr/list",
  APPROVALS: "/approvals",
  BUDGET: "/budget",
  REPORTS: "/reports",
} as const;
