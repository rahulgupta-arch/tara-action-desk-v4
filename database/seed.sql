insert into departments (name, description) values
('Personal', 'Rahul personal tasks'),
('Rays Sales', 'Sales and client proposal tasks'),
('Rays Projects / Execution', 'Project execution and site actions'),
('Rays Finance', 'Finance, payments and invoices'),
('Legal / CS / IPO', 'Legal, company secretary and IPO tasks'),
('Regulatory / RERC / GOAR', 'Regulatory interpretation and filings'),
('TARA Product', 'TARA product development'),
('TARA Sales', 'TARA Sales module'),
('TARA O&M', 'TARA O&M module'),
('Noor Ride', 'Noor Ride operations'),
('Arin Power', 'Arin Power UK'),
('BESS Factory', 'Battery energy storage system factory'),
('HR / Recruitment', 'Hiring and HR'),
('Family / Personal', 'Family related tasks')
on conflict do nothing;

insert into people (name, role_title, email) values
('Rahul', 'Admin', 'rahul@example.com'),
('Harish', 'PA', 'harish@example.com'),
('Prachi', 'Operations', 'prachi@example.com'),
('Babulal', 'Company Secretary', 'babulal@example.com'),
('Stephen', 'Arin Power CEO', 'stephen@example.com'),
('Finance Team', 'Team', 'finance@example.com'),
('Sales Team', 'Team', 'sales@example.com'),
('O&M Team', 'Team', 'om@example.com')
on conflict do nothing;

insert into projects (name, company, notes) values
('Borosil', 'Rays Experts', 'GOER proposal and regulatory work'),
('Panchu Park', 'Rays Experts', 'Solar park and project actions'),
('Noor Ride Dubai Ops', 'Noor Ride', 'Dubai operations'),
('TARA Sales', 'TARA', 'Sales automation module'),
('TARA O&M', 'TARA', 'O&M automation module'),
('BESS Factory', 'Rays Experts', 'Battery factory project')
on conflict do nothing;
