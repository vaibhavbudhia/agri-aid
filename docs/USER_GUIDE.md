# User Guide

AgriAid has four kinds of account. Pick the one that matches how you will use it — an account has a single role. The sidebar shows only the pages your role can use.

## Getting started
1. Open the app and choose **Create an account**.
2. Select **Farmer**, **Provider** or **Labourer**. Providers also choose **Equipment owner** or **Mechanic**.
3. Enter name, phone number (this is your login), password and optionally your region (e.g. "Ludhiana, Punjab").
4. You land on the **Overview** page. Log out from the bottom of the sidebar.

Administrator accounts are created by the system owner, not through this form.

Keep your **region** accurate: it drives scheme matching. Edit your name and region from **Profile details** on the Overview page.

---

## Farmers

| Page | What you can do |
|---|---|
| Overview | See active bookings, completed jobs and total spent on completed bookings; featured equipment |
| Explore equipment | Filter by type; **Book now** → pick start and end time; tick *Book as a group* and enter other farmers' user IDs to split a booking |
| My bookings | Follow each request (`pending`, `accepted`, `rejected`, `completed`) |
| Report breakdown | Describe the problem, add when you need it fixed and optional latitude/longitude; see nearby mechanics; track the request; rate the mechanic once resolved |
| Labour exchange | Post a requirement (work type, workers, start date, days, location, pay, note) and watch the number of responses |
| Farm ledger | Record expenses (seeds, fertilizer, labour, fuel, machinery, transport) and produce sales against a crop/season such as *Wheat · Rabi 2026*; see revenue, expenses and net per season; edit or delete entries. Your ledger is private to you |
| Government schemes | Read scheme summaries, what documents to keep ready, and whether your region matches; **Save my interest** records interest only — apply through the official channel |
| Insurance claims | Record crop damage (crop, date, what happened, supporting details) and watch its status. This organises your information; follow up with your insurer for the actual claim |

**Tips**
- A booking is only a *request* until the provider accepts it. Choose times inside the provider's availability.
- Two farmers can request the same slot; once the provider accepts one, the other can no longer be accepted.
- Use consistent crop/season names in the ledger so totals group together.

## Providers

| Page | What you can do |
|---|---|
| Overview | Live listings, open repair requests, active bookings |
| My listings | **+ List a resource** (type, ₹/day, description, optional coordinates); **Edit listing**; **Remove** (hides it from search); **Manage availability** to add time windows |
| My bookings | **Accept**, **Reject** or **Mark completed** requests on your equipment |
| Repair queue | Accept open repair requests, **Start job**, **Mark resolved**, or reject a job you accepted (it returns to the pool). Your average rating appears once farmers rate you |
| Labour exchange | View nearby open work |

**Tips**
- If you add no availability windows your equipment looks available at any time. Once you add one, farmers can only book inside your windows.
- To be shown as a nearby mechanic, list a resource of type **service** and give it coordinates.

## Labourers
- **Labour exchange**: see nearby open work (work type, workers needed, date, days, location, pay). Select **I'm available** to apply; the button then shows *Applied*. The farmer decides on your application.
- Labourers only see the Labour exchange in the sidebar.

## Administrators
- **Administration → Claims**: review incoming claims and set status (*Submitted*, *Under review*, *Documents needed*, *Approved*, *Rejected*). These are internal review states, not insurer decisions.
- **Administration → Schemes**: publish a scheme (name, description, eligibility rules as JSON, comma-separated documents), edit it, **Retire**/**Restore** it. Example rule: `{"regions": ["Punjab","Haryana"], "maxLandSize": 2}` — only `regions` currently affects matching.
- **Administration → Users**: see all accounts and **Deactivate** one. Deactivation is immediate; there is no reactivate button.

## Help and limits
- The **Support** page is a placeholder for this student project.
- AgriAid gives scheme and claim *guidance*; it never approves, pays or settles anything.
- Document links on claims are stored exactly as entered; do not paste links to sensitive files that anyone can open.
