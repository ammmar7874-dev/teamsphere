import type { Lang } from "./types";

export const dict = {
  en: {
    dashboard: "Dashboard", employees: "Employees", roles: "Roles & permissions", leave: "Leave requests",
    settings: "Settings", headcount: "People on the books", departments: "Departments",
    pendingLeave: "Leave waiting", attendance: "Attendance (30 days)",
    welcome: "Thursday morning", switchOrg: "Switch organization", signOut: "Sign out",
    searchEmployees: "Search by name, title or department…", addEmployee: "Add employee",
    allDepartments: "All departments", approve: "Approve", reject: "Reject", requestLeave: "Request leave",
    onLeaveNow: "On leave now", recentJoiners: "Recent joiners", deptBreakdown: "Headcount by department",
    pendingApprovals: "Waiting for a decision", noPending: "Nothing waiting. Every request has an answer.",
    presence: "Who's around today", birthdays: "Birthdays & work anniversaries",
    checkIn: "Check in for today", checkedIn: "You're checked in",
    exportCsv: "Export CSV", notifications: "Notifications", search: "Search people, companies…",
    archive: "Archive", archived: "Archived", edit: "Edit", undo: "Undo",
    sortBy: "Sort", clearFilters: "Clear filters",
  },
  ur: {
    dashboard: "ڈیش بورڈ", employees: "ملازمین", roles: "کردار اور اجازتیں", leave: "چھٹی کی درخواستیں",
    settings: "ترتیبات", headcount: "کل ملازمین", departments: "شعبے",
    pendingLeave: "زیر التواء چھٹیاں", attendance: "حاضری (30 دن)",
    welcome: "جمعرات کی صبح", switchOrg: "تنظیم بدلیں", signOut: "سائن آؤٹ",
    searchEmployees: "نام، عہدہ یا شعبے سے تلاش کریں…", addEmployee: "ملازم شامل کریں",
    allDepartments: "تمام شعبے", approve: "منظور کریں", reject: "مسترد کریں", requestLeave: "چھٹی کی درخواست دیں",
    onLeaveNow: "اس وقت چھٹی پر", recentJoiners: "نئے شامل ہونے والے", deptBreakdown: "شعبے کے لحاظ سے ملازمین",
    pendingApprovals: "فیصلے کے منتظر", noPending: "کچھ زیر التواء نہیں۔ ہر درخواست کا جواب مل چکا ہے۔",
    presence: "آج کون موجود ہے", birthdays: "سالگرہ اور ملازمت کی سالگرہ",
    checkIn: "آج کی حاضری لگائیں", checkedIn: "آپ کی حاضری لگ گئی",
    exportCsv: "CSV ایکسپورٹ", notifications: "اطلاعات", search: "لوگ یا کمپنی تلاش کریں…",
    archive: "محفوظ کریں", archived: "محفوظ شدہ", edit: "تبدیل کریں", undo: "واپس کریں",
    sortBy: "ترتیب", clearFilters: "فلٹر صاف کریں",
  },
} as const;

export type DictKey = keyof (typeof dict)["en"];
export const t = (lang: Lang, key: DictKey) => dict[lang][key];
