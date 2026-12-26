# ProjectFlow v2.0

A full-stack project management dashboard built with
Node.js, Express, MySQL, HTML, CSS and vanilla JavaScript.

## Features

- Admin authentication with JWT and bcrypt password hashing.
- Project, task and team-member CRUD.
- Dashboard statistics and charts.
- Kanban board with drag-and-drop task updates.
- Calendar-style deadline timeline.
- Team workload tracking.
- Deadline notifications.
- CSV exports and PDF printing.
- Project comments and activity entries.
- Global search.
- Admin profile and password management.
- Light and dark themes.
- Pagination and status filters.
- Responsive layout and API validation.

## Requirements

- Node.js 18+
- MySQL 8+
- npm

## Setup

1. Extract the ZIP.
2. Open the folder in VS Code.
3. Run:

   npm install

4. For a fresh database, import:

   database/schema.sql

5. For an existing ProjectFlow database, back it up
   and run only:

   database/migration_v2.sql

6. Copy .env.example to .env.
7. Update your database credentials and JWT secret.

8. Create an admin if needed:

   npm run create-admin

9. Start the application:

   npm run dev

10. Open http://localhost:3000

## Existing database upgrade

- Back up project_management first.
- Run migration_v2.sql.
- Do not re-import schema.sql into a populated database.
- Keep your existing .env and admin credentials.

## Exports

- CSV files can be opened in Excel or Google Sheets.
- PDF output uses the browser print dialog.
- Native XLSX export is not included.

## Security

- Change the sample admin password.
- Use a unique JWT_SECRET.
- Never commit .env.
- Use HTTPS in production.
- Restrict CORS to your frontend origin.

## Notes

- Chart.js and Bootstrap Icons use public CDNs.
- Calendar is a deadline timeline.
- Notifications are generated when the notifications
  page is opened, not through background email or push.
