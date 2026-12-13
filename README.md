# Full Stack Task Board Application

## Project Overview
The Task Board is a full-stack web application designed to organize tasks and track their progress. Users can create, view, edit, delete, and move tasks between different workflow stages.

## Technologies Used

- **Frontend:** Next.js, React, TypeScript, Tailwind CSS
- **Backend:** Node.js, Next.js API Routes
- **Database:** SQLite
- **SQL Library:** better-sqlite3
- **Version Control:** Git and GitHub

## Main Features

- Create new tasks.
- View all tasks.
- Edit task titles.
- Delete tasks.
- Set task priorities: Low, Medium, High.
- Move tasks between To Do, In Progress, and Completed.
- Search tasks.
- Validate task inputs.
- Store task records in SQLite.
- Preserve tasks after refreshing the page.

## Application Architecture

1. Frontend: Provides the user interface.
2. Backend: Handles API requests and business logic.
3. Database: SQLite stores task records persistently.

## API Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | /api/tasks | Retrieve tasks |
| POST | /api/tasks | Create a task |
| PATCH | /api/tasks/[id] | Update a task |
| DELETE | /api/tasks/[id] | Delete a task |

## Database Structure

Table: `tasks`

- id
- title
- description
- priority
- status
- created_at

## Installation and Setup

1. Install Node.js.
2. Clone this repository.
3. Open the project folder in VS Code.
4. Install dependencies:

   `npm install`

5. Start the development server:

   `npm run dev`

6. Open http://localhost:3000 in your browser.

The SQLite database is automatically created in the local `data` folder when the application starts.

## Testing

The following workflows have been tested:

- Task creation
- Task editing
- Task deletion
- Task status updates
- Database persistence after refresh
- Empty-title validation

## Project Type

Full Stack Development – Individual Assessment

**Note:** This version uses a local SQLite database for demonstration. A hosted database is needed for persistent storage in a public serverless deployment.