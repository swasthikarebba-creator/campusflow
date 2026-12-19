# CampusFlow

A local, single-user academic dashboard built with React, Spring Boot and MySQL.

- **Overview** shows completion progress, open assignments, work due today, overdue work and the next deadlines.
- **Assignments** lets you add, edit, complete, delete, search and filter assignments.
- **Courses** saves course names in MySQL and shows completion progress for assignments with a matching course name.

Courses and assignments are stored in separate tables. Assignments retain their existing course text, and course cards match it by trimmed, case-insensitive name. This keeps assignments from the first version usable. Type a course name or choose one of the suggestions when adding an assignment.

## Upgrade an existing local install

1. Extract this ZIP to a new folder. Keep your old project folder while you test.
2. Stop the old frontend and backend by pressing Ctrl+C in each of their VS Code terminals. Leave MySQL running.
3. Open the extracted `CampusFlow_Upgraded` folder in VS Code. Open `backend` in a PowerShell terminal.
4. Run the commands below. Use the same `campusflow` database password that worked in the first version. The backend will create the course table on startup while using your existing assignment data.

```powershell
$env:DB_URL = 'jdbc:mysql://127.0.0.1:3306/campusflow'
$env:DB_USER = 'campusflow'
$env:DB_PASSWORD = Read-Host 'CampusFlow database password' -MaskInput
& "$env:LOCALAPPDATA\CampusFlowTools\apache-maven-3.9.11\bin\mvn.cmd" spring-boot:run
```

If you installed Maven on PATH, use `mvn spring-boot:run` for the last command. After you see `Started CampusFlowApplication`, open a second VS Code terminal in `frontend` and run:

```powershell
npm.cmd install
npm.cmd run dev
```

Open the Local URL printed by Vite. Your current assignments should appear in Overview and Assignments.

## Run locally

Install JDK 21, Maven 3.9+, Node.js 22.12+ and MySQL 8. Open the MySQL console as an administrator and run the following. Replace the example password with your own local password.

```sql
CREATE DATABASE campusflow CHARACTER SET utf8mb4;
CREATE USER 'campusflow'@'localhost' IDENTIFIED BY 'replace-with-local-password';
GRANT ALL PRIVILEGES ON campusflow.* TO 'campusflow'@'localhost';
```

In the first terminal, from the project directory, start the backend. In PowerShell:

```powershell
cd backend
$env:DB_PASSWORD = 'replace-with-local-password'
mvn spring-boot:run
```

In Bash, use `export DB_PASSWORD='replace-with-local-password'` before running Maven. Set `DB_URL` or `DB_USER` if your database settings differ from the defaults in `backend/src/main/resources/application.properties`.

From the project directory in a second terminal:

```sh
cd frontend
npm install
npm run dev
```

Open the address printed by Vite (normally http://127.0.0.1:5173). Vite forwards requests under `/api` to port 8080, so the frontend can use relative URLs. The Spring Boot backend binds to loopback. Keep the demo local because it has no accounts or authentication.

## API

| Method | Path | Successful result |
|---|---|---|
| GET | /api/courses | 200 with the saved courses |
| POST | /api/courses | 201 with the saved course |
| GET | /api/assignments | 200 with assignments sorted by due date |
| POST | /api/assignments | 201 with the saved assignment |
| PUT | /api/assignments/{id} | 200 with the updated assignment |
| DELETE | /api/assignments/{id} | 204 with no response body |

POST and PUT take a JSON body such as `{"title":"Lab report","course":"Physics","dueDate":"2027-01-10","completed":false}`. An invalid payload gets 400 and an update or delete of an unknown ID gets 404. PUT sends all four editable fields, including when changing only completion.

Courses take a JSON body such as `{"name":"Physics"}`. MySQL enforces unique course names and the API returns 409 for a duplicate.

## First demo and checks

Open **Courses**, add **Physics**, and refresh to check it persists. If your earlier **Lab report** assignment has Physics as its course, the Physics card should count it. Click **View assignments** to open the assignment list filtered to Physics. Try the title search together with that filter. Use **Assignments** for the checks below.

1. Create an overdue assignment and an upcoming assignment. Confirm that Open counts both, Overdue counts only the past-due assignment and today's date is still on time.
2. Refresh the page and confirm both records persist. Cross-check with `SELECT * FROM assignment;` in MySQL.
3. Edit the past-due assignment and check Completed. Check both the counts and the Complete filter.
4. Try to save a title containing only spaces. Confirm that the API rejects it and the form shows an error.
5. Delete an assignment, refresh and confirm it stays deleted.
6. Stop the backend and use Reload list to observe the error. Restart it and try again.

## Trace one save

Read `frontend/src/main.jsx` and find `save` and `request`. In browser DevTools, open Network before clicking Add assignment. Match the request body to `AssignmentInput.java`, then follow `AssignmentController.java` into `AssignmentRepository.java`. `Assignment.java` maps the Java fields to database columns. Follow the response back to `setAssignments` and find how React recalculates the counts.

The app uses automatic schema updates for the local demo. A deployed multi-user version would need versioned migrations, authentication, and checks that each user can access only their own assignments.


## Interview walkthrough

1. In `frontend/src/main.jsx`, start at `currentPage` and follow the URL hash to the page shown by React. Try the browser's Back button.
2. On Courses, open browser DevTools → Network. Add a course and find the POST to `/api/courses`. Inspect the JSON request and the response.
3. Trace `saveCourse` to `CourseController.create`, then to `CourseRepository` and the MySQL table mapped by `Course`.
4. In React, find the line that matches a course name to assignment text. Explain how keeping the assignment table compatible made the upgrade easier, and how a future course ID foreign key would support renaming a course.
5. For your first independent change, add a **Due today** status filter to the assignment list. Verify that a completed assignment due today is excluded.
