# CampusFlow

CampusFlow is a full-stack academic planner for university students. It brings courses, assignments, deadlines, and completion progress into one dashboard.

## Features

| Page | What you can do |
| --- | --- |
| Overview | See overall completion, assignments due today, overdue work, and upcoming deadlines. |
| Assignments | Create, edit, complete, and delete assignments. Search by title or course and combine course and status filters. |
| Courses | Add courses, see assignment completion for each course, and open its filtered assignment list. |

## How it works

The React frontend calls a Spring Boot REST API. Spring Data JPA stores courses and assignments in MySQL. The dashboard calculates progress from assignment completion and uses the browser's local date to identify overdue work.

Course cards match assignments by course name, ignoring case and surrounding whitespace. This lets existing assignments appear under a course when it is added to the Courses page.

## Run locally

**Requirements:** JDK 21, Maven 3.9+, Node.js 22.12+ with npm, and MySQL 8.

1. In MySQL, create the database and a local application user. Replace the password placeholder with a local password. If the database and user already exist, reuse them.

   ```sql
   CREATE DATABASE campusflow CHARACTER SET utf8mb4;
   CREATE USER 'campusflow'@'localhost' IDENTIFIED BY 'replace-with-your-password';
   GRANT ALL PRIVILEGES ON campusflow.* TO 'campusflow'@'localhost';
   ```

2. From the repository root, start the backend in PowerShell.

   ```powershell
   cd backend
   $env:DB_PASSWORD = Read-Host 'MySQL campusflow password' -MaskInput
   mvn spring-boot:run
   ```

   The default connection is `jdbc:mysql://localhost:3306/campusflow` with user `campusflow`. Set `DB_URL` or `DB_USER` in the same terminal if your setup differs.

3. From the repository root in a second terminal, start the frontend.

   ```powershell
   cd frontend
   npm.cmd install
   npm.cmd run dev
   ```

   On macOS or Linux, export `DB_PASSWORD` in the backend shell and use `npm` in place of `npm.cmd`.

4. Open the local URL printed by Vite, usually [http://127.0.0.1:5173](http://127.0.0.1:5173).

Add a course, create an assignment for it, and mark the assignment complete. The course card and overview update, and the data remains after a page refresh.

CampusFlow runs locally as a single-user app.
