import type {
  AppNotification, ChangeLogEntry, Employee, LeaveRequest, Organization, PermissionMatrix,
} from "./types";

export const organizations: Organization[] = [
  {
    id: "verda", name: "Verda Health", industry: "Telehealth for smaller cities", city: "Lahore, PK",
    plan: "Growth", founded: 2021, leavePolicyDays: 18,
    story: "Started in a two-room office above a pharmacy in Gulberg. Twelve people now, half of them never in the same room — clinics in Faisalabad and Multan log in before the Lahore office kettle boils.",
  },
  {
    id: "fernway", name: "Fernway Studio", industry: "Brand & product design", city: "Berlin + remote EU",
    plan: "Starter", founded: 2023, leavePolicyDays: 24,
    story: "Elena left a big Berlin agency with one client and a borrowed desk. Three years on the studio is eight people in five cities, and the Friday critique still runs on whoever's kitchen table is free.",
  },
];

export const seedEmployees: Employee[] = [
  // ---- Verda Health, Lahore ----
  { id: "e1", orgId: "verda", name: "Ayesha Khan", title: "Chief Operating Officer", department: "Operations", email: "ayesha@verdahealth.example", location: "Lahore", role: "Owner", status: "Active", joined: "2021-03-01", manager: "Board", attendance: 97.4, leaveBalance: 12.5, birthday: "04-14", pronouns: "she/her", presence: "In office", presenceNote: "in since 8:31, clinic calls till 11", note: "Still answers the support line on Eid rota." },
  { id: "e2", orgId: "verda", name: "Bilal Ahmed", title: "Engineering Manager", department: "Engineering", email: "bilal@verdahealth.example", location: "Lahore", role: "Team Lead", status: "Active", joined: "2022-01-17", manager: "Ayesha Khan", attendance: 94.2, leaveBalance: 9, birthday: "12-29", presence: "In office", presenceNote: "in since 9:02, standup at 9:30", note: "Keeps a paper notebook for every release." },
  { id: "e3", orgId: "verda", name: "Fatima Noor", title: "Senior Product Designer", department: "Design", email: "fatima@verdahealth.example", location: "Karachi (remote)", role: "Employee", status: "Active", joined: "2023-06-05", manager: "Bilal Ahmed", attendance: 96.8, leaveBalance: 14.5, birthday: "01-09", pronouns: "she/her", presence: "WFH", presenceNote: "online 9:14, load-shedding backup on", note: "Designed the appointment flow clinics actually use." },
  { id: "e4", orgId: "verda", name: "Hamza Tariq", title: "Full-Stack Developer", department: "Engineering", email: "hamza@verdahealth.example", location: "Islamabad (remote)", role: "Employee", status: "Active", joined: "2024-02-12", manager: "Bilal Ahmed", attendance: 92.6, leaveBalance: 7.5, birthday: "08-23", presence: "WFH", presenceNote: "online 8:58, Murree trip from 24th", note: "On-call hero, twice last month." },
  { id: "e5", orgId: "verda", name: "Zainab Ali", title: "People Lead", department: "People", email: "zainab@verdahealth.example", location: "Lahore", role: "HR Manager", status: "Active", joined: "2022-09-19", manager: "Ayesha Khan", attendance: 98.1, leaveBalance: 16, birthday: "12-21", pronouns: "she/her", presence: "In office", presenceNote: "in since 8:47, interviews at noon", note: "Runs the Friday chai rota. Non-negotiable." },
  { id: "e6", orgId: "verda", name: "Usman Sheikh", title: "Clinical Operations Lead", department: "Operations", email: "usman@verdahealth.example", location: "Faisalabad", role: "Team Lead", status: "On leave", joined: "2021-11-08", manager: "Ayesha Khan", attendance: 90.3, leaveBalance: 3.5, birthday: "02-17", presence: "On leave", presenceNote: "back Thu 24th, Hira covering clinics", note: "Knows every clinic receptionist by name." },
  { id: "e7", orgId: "verda", name: "Mahnoor Aslam", title: "QA Engineer", department: "Engineering", email: "mahnoor@verdahealth.example", location: "Lahore", role: "Employee", status: "Probation", joined: "2026-10-05", manager: "Bilal Ahmed", attendance: 99.2, leaveBalance: 17, birthday: "05-30", presence: "In office", presenceNote: "in since 9:11, probation review 5 Jan", note: "Found the double-booking bug in week two." },
  { id: "e8", orgId: "verda", name: "Ruth Callaghan", title: "Partnerships Manager", department: "Growth", email: "ruth@verdahealth.example", location: "Dublin (remote)", role: "Employee", status: "Active", joined: "2024-07-22", manager: "Ayesha Khan", attendance: 93.7, leaveBalance: 11, birthday: "10-02", pronouns: "she/her", presence: "WFH", presenceNote: "online 10:30 PKT, school run first", note: "Four hours behind Lahore, somehow always first to reply." },
  { id: "e9", orgId: "verda", name: "Ali Raza", title: "Data Analyst", department: "Growth", email: "ali@verdahealth.example", location: "Multan (remote)", role: "Employee", status: "Active", joined: "2025-03-03", manager: "Ruth Callaghan", attendance: 91.8, leaveBalance: 13, birthday: "01-26", presence: "WFH", presenceNote: "online 9:26, flu last week", note: "Built the no-show report clinics ask for by name." },
  { id: "e10", orgId: "verda", name: "Hira Shahid", title: "Support Specialist", department: "Operations", email: "hira@verdahealth.example", location: "Lahore", role: "Employee", status: "Active", joined: "2025-08-18", manager: "Usman Sheikh", attendance: 95.5, leaveBalance: 15.5, birthday: "07-11", presence: "In office", presenceNote: "in since 8:39, covering Faisalabad desk", note: "Switches Urdu/English mid-sentence, patients love it." },
  { id: "e11", orgId: "verda", name: "Shanza Iqbal", title: "Finance Officer (part-time)", department: "Finance", email: "shanza@verdahealth.example", location: "Lahore", role: "Employee", status: "Active", joined: "2023-11-13", manager: "Ayesha Khan", attendance: 88.9, leaveBalance: 6, birthday: "03-08", presence: "Off today", presenceNote: "Tue/Thu only — payroll runs tomorrow", note: "Part-time, full-time memory for invoice numbers." },
  { id: "e12", orgId: "verda", name: "Daniyal Raza", title: "Android Developer", department: "Engineering", email: "daniyal@verdahealth.example", location: "Rawalpindi (remote)", role: "Employee", status: "Probation", joined: "2026-11-16", manager: "Bilal Ahmed", attendance: 97.9, leaveBalance: 18, birthday: "12-19", presence: "WFH", presenceNote: "online 9:05, first release Friday", note: "Birthday this Saturday — cake fund is short 400 rupees." },

  // ---- Fernway Studio, Berlin + remote ----
  { id: "f1", orgId: "fernway", name: "Elena Fischer", title: "Creative Director", department: "Design", email: "elena@fernway.example", location: "Berlin", role: "Owner", status: "Active", joined: "2023-01-09", manager: "—", attendance: 96.1, leaveBalance: 17.5, birthday: "06-15", pronouns: "she/her", presence: "In office", presenceNote: "studio since 8:52, client crit at 14:00", note: "Still sketches first drafts on paper." },
  { id: "f2", orgId: "fernway", name: "Omar Farooq", title: "Lead Developer", department: "Engineering", email: "omar@fernway.example", location: "Vehari (remote)", role: "Admin", status: "Active", joined: "2023-04-03", manager: "Elena Fischer", attendance: 97.6, leaveBalance: 12, birthday: "09-27", presence: "WFH", presenceNote: "online 12:40 PKT, deploys after lunch", note: "Four time zones of patience." },
  { id: "f3", orgId: "fernway", name: "Felix Brandt", title: "Brand Designer", department: "Design", email: "felix@fernway.example", location: "Hamburg", role: "Employee", status: "Active", joined: "2024-05-13", manager: "Elena Fischer", attendance: 91.4, leaveBalance: 8.5, birthday: "01-18", presence: "WFH", presenceNote: "online 9:47 CET, train wifi survived", note: "Ski trip in January, already counting." },
  { id: "f4", orgId: "fernway", name: "Anouk Vermeer", title: "Project Manager", department: "Operations", email: "anouk@fernway.example", location: "Amsterdam (remote)", role: "Team Lead", status: "Active", joined: "2024-09-02", manager: "Elena Fischer", attendance: 98.4, leaveBalance: 14, birthday: "12-23", pronouns: "she/her", presence: "WFH", presenceNote: "online 9:03 CET, planning board updated", note: "The only person who reads the whole brief." },
  { id: "f5", orgId: "fernway", name: "Tomás Rivera", title: "Motion Designer", department: "Design", email: "tomas@fernway.example", location: "Madrid (remote)", role: "Employee", status: "On leave", joined: "2025-01-20", manager: "Elena Fischer", attendance: 89.7, leaveBalance: 5, birthday: "04-06", presence: "On leave", presenceNote: "back 30th, Christmas at home", note: "Renders overnight, answers at noon." },
  { id: "f6", orgId: "fernway", name: "Iqra Batool", title: "Frontend Developer", department: "Engineering", email: "iqra@fernway.example", location: "Lahore (remote)", role: "Employee", status: "Active", joined: "2025-06-16", manager: "Omar Farooq", attendance: 95.8, leaveBalance: 16.5, birthday: "11-12", presence: "WFH", presenceNote: "online 13:15 PKT, cousin's wedding 26th", note: "CSS whisperer, unofficially." },
  { id: "f7", orgId: "fernway", name: "Lucas Meyer", title: "Account Manager", department: "Growth", email: "lucas@fernway.example", location: "Munich", role: "Employee", status: "Probation", joined: "2026-11-02", manager: "Anouk Vermeer", attendance: 99.5, leaveBalance: 22, birthday: "02-28", presence: "In office", presenceNote: "Berlin studio this week, in since 9:18", note: "Probation review mid-January." },
  { id: "f8", orgId: "fernway", name: "Greta Lindqvist", title: "Copywriter (freelance, 3 days)", department: "Design", email: "greta@fernway.example", location: "Gothenburg (remote)", role: "Employee", status: "Active", joined: "2025-09-08", manager: "Elena Fischer", attendance: 87.3, leaveBalance: 9.5, birthday: "01-04", pronouns: "she/her", presence: "Off today", presenceNote: "Mon/Wed/Fri only — back tomorrow", note: "Kills every exclamation mark on sight." },
];

export const seedLeave: LeaveRequest[] = [
  { id: "l1", orgId: "verda", employeeId: "e4", type: "Annual", from: "2026-12-24", to: "2026-12-31", days: 6, reason: "Family trip to Murree — father's 60th, booked since October. Daniyal covers on-call.", status: "Pending", requestedOn: "2026-12-10" },
  { id: "l2", orgId: "verda", employeeId: "e3", type: "Casual", from: "2026-12-19", to: "2026-12-19", days: 1, reason: "NADRA office run in Karachi, appointment finally came through.", status: "Pending", requestedOn: "2026-12-15" },
  { id: "l3", orgId: "verda", employeeId: "e6", type: "Annual", from: "2026-12-14", to: "2026-12-23", days: 8, reason: "Visiting family in Faisalabad. Hira has the clinic desk.", status: "Approved", requestedOn: "2026-11-28", decisionComment: "Enjoy — Hira's briefed, phone stays off.", decidedBy: "Zainab Ali" },
  { id: "l4", orgId: "verda", employeeId: "e9", type: "Sick", from: "2026-12-08", to: "2026-12-09", days: 2, reason: "Seasonal flu, note from the Multan clinic attached.", status: "Approved", requestedOn: "2026-12-08", decisionComment: "Rest up, report can wait.", decidedBy: "Zainab Ali" },
  { id: "l8", orgId: "verda", employeeId: "e10", type: "Casual", from: "2027-01-02", to: "2027-01-02", days: 1, reason: "Sister's nikah in Sheikhupura.", status: "Pending", requestedOn: "2026-12-16" },
  { id: "l5", orgId: "fernway", employeeId: "f3", type: "Annual", from: "2027-01-05", to: "2027-01-12", days: 6, reason: "Ski trip with old uni friends in Austria — hut is booked, no refunds.", status: "Pending", requestedOn: "2026-12-12" },
  { id: "l6", orgId: "fernway", employeeId: "f6", type: "Casual", from: "2026-12-26", to: "2026-12-26", days: 0, reason: "Cousin's wedding in Lahore (Saturday — logging it anyway so the calendar is honest).", status: "Pending", requestedOn: "2026-12-16" },
  { id: "l7", orgId: "fernway", employeeId: "f5", type: "Annual", from: "2026-12-15", to: "2026-12-29", days: 11, reason: "Christmas at home in Madrid, first time in two years.", status: "Approved", requestedOn: "2026-11-20", decisionComment: "Feliz Navidad — renders can wait.", decidedBy: "Elena Fischer" },
  { id: "l9", orgId: "fernway", employeeId: "f7", type: "Annual", from: "2026-12-28", to: "2026-12-31", days: 4, reason: "Between Christmas and New Year with family in Munich.", status: "Rejected", requestedOn: "2026-12-09", decisionComment: "Probation + two client launches that week — take the same days in February instead?", decidedBy: "Anouk Vermeer" },
];

export const seedNotifications: AppNotification[] = [
  { id: "n1", orgId: "verda", text: "Hamza's Murree leave (24–31 Dec) is still waiting on you", when: "10 Dec", read: false },
  { id: "n2", orgId: "verda", text: "Daniyal's birthday is Saturday — cake fund is 400 short", when: "16 Dec", read: false },
  { id: "n3", orgId: "verda", text: "Mahnoor's probation review is due 5 Jan", when: "15 Dec", read: true },
  { id: "n4", orgId: "fernway", text: "Felix's Austria ski leave needs a decision before the hut deadline", when: "12 Dec", read: false },
  { id: "n5", orgId: "fernway", text: "Tomás is on leave until 30 Dec — motion work routes to Elena", when: "15 Dec", read: false },
  { id: "n6", orgId: "fernway", text: "Lucas's probation review lands mid-January", when: "14 Dec", read: true },
];

export const seedChangeLog: ChangeLogEntry[] = [
  { id: "c1", orgId: "verda", text: "Zainab Ali gave HR Manager the export-data switch", when: "2 Dec" },
  { id: "c2", orgId: "verda", text: "Ayesha Khan turned off billing for Admin", when: "18 Nov" },
  { id: "c3", orgId: "fernway", text: "Elena Fischer let Team Leads invite members", when: "27 Nov" },
];

const all = (v: boolean) => ({
  viewEmployees: v, editEmployees: v, approveLeave: v, manageRoles: v,
  viewReports: v, manageBilling: v, inviteMembers: v, exportData: v,
});

export const seedPermissions: Record<string, PermissionMatrix> = {
  verda: {
    Owner: all(true),
    Admin: { ...all(true), manageBilling: false },
    "HR Manager": { viewEmployees: true, editEmployees: true, approveLeave: true, manageRoles: false, viewReports: true, manageBilling: false, inviteMembers: true, exportData: true },
    "Team Lead": { viewEmployees: true, editEmployees: false, approveLeave: true, manageRoles: false, viewReports: true, manageBilling: false, inviteMembers: false, exportData: false },
    Employee: { viewEmployees: true, editEmployees: false, approveLeave: false, manageRoles: false, viewReports: false, manageBilling: false, inviteMembers: false, exportData: false },
  },
  fernway: {
    Owner: all(true),
    Admin: { ...all(true), manageBilling: false },
    "HR Manager": { viewEmployees: true, editEmployees: true, approveLeave: true, manageRoles: false, viewReports: true, manageBilling: false, inviteMembers: true, exportData: false },
    "Team Lead": { viewEmployees: true, editEmployees: false, approveLeave: true, manageRoles: false, viewReports: false, manageBilling: false, inviteMembers: true, exportData: false },
    Employee: { viewEmployees: true, editEmployees: false, approveLeave: false, manageRoles: false, viewReports: false, manageBilling: false, inviteMembers: false, exportData: false },
  },
};

export const permissionLabels: { key: keyof PermissionMatrix["Owner"]; en: string; ur: string }[] = [
  { key: "viewEmployees", en: "View employee directory", ur: "ملازمین کی فہرست دیکھیں" },
  { key: "editEmployees", en: "Add & edit employees", ur: "ملازمین شامل/تبدیل کریں" },
  { key: "approveLeave", en: "Approve leave requests", ur: "چھٹی کی منظوری دیں" },
  { key: "manageRoles", en: "Manage roles & permissions", ur: "کردار اور اجازتیں سنبھالیں" },
  { key: "viewReports", en: "View HR reports", ur: "HR رپورٹس دیکھیں" },
  { key: "manageBilling", en: "Manage billing & plan", ur: "بلنگ اور پلان سنبھالیں" },
  { key: "inviteMembers", en: "Invite new members", ur: "نئے اراکین کو دعوت دیں" },
  { key: "exportData", en: "Export company data", ur: "کمپنی ڈیٹا ایکسپورٹ کریں" },
];
