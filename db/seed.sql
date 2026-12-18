-- TeamSphere seed data (fictional). Run after schema.sql:
--   psql "$DATABASE_URL" -f db/seed.sql

insert into organizations (id, name, industry, city, plan, founded) values
  ('verda', 'Verda Health', 'Digital health platform', 'Lahore, PK', 'Growth', 2021),
  ('fernway','Fernway Studio', 'Brand & product design', 'Berlin + remote EU', 'Starter', 2023)
on conflict (id) do nothing;

insert into employees (id, organization_id, name, title, department, email, location, role, status, joined_on, manager_name, attendance_pct, leave_balance) values
  ('e1','verda','Ayesha Khan','Chief Operating Officer','Operations','ayesha.khan@verdahealth.example','Lahore','Owner','Active','2021-03-01','Board',97.4,12.5),
  ('e2','verda','Bilal Ahmed','Engineering Manager','Engineering','bilal.ahmed@verdahealth.example','Lahore','Team Lead','Active','2022-01-17','Ayesha Khan',94.2,9),
  ('e5','verda','Zainab Ali','People Lead','People','zainab.ali@verdahealth.example','Lahore','People Lead','Active','2022-09-19','Ayesha Khan',98.1,16),
  ('f1','fernway','Elena Fischer','Creative Director','Design','elena@fernway.example','Berlin','Owner','Active','2023-01-09','—',96.1,17.5),
  ('f2','fernway','Omar Farooq','Lead Developer','Engineering','omar@fernway.example','Vehari (remote)','Admin','Active','2023-04-03','Elena Fischer',97.6,12),
  ('f6','fernway','Iqra Batool','Frontend Developer','Engineering','iqra@fernway.example','Lahore (remote)','Employee','Active','2025-06-16','Omar Farooq',95.8,16.5)
on conflict (id) do nothing;

insert into leave_requests (id, organization_id, employee_id, type, from_date, to_date, days, reason, status, requested_on) values
  ('l1','verda','e2','Annual','2026-12-24','2026-12-31',6,'Winter break with family.','Pending','2026-12-10'),
  ('l6','fernway','f6','Casual','2026-12-26','2026-12-26',1,'Cousin''s wedding in Lahore.','Pending','2026-12-16')
on conflict (id) do nothing;
