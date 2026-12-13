
import { NextResponse } from "next/server";
import db from "@/lib/db";


const validPriorities = ["Low", "Medium", "High"];
const validStatuses = ["To Do", "In Progress", "Completed"];

// GET: Fetch all tasks
export async function GET() {
  try {
    const tasks = db
      .prepare("SELECT * FROM tasks ORDER BY id DESC")
      .all();

    return NextResponse.json(tasks);
  } catch {
    return NextResponse.json(
      { error: "Unable to fetch tasks" },
      { status: 500 }
    );
  }
}

// POST: Create a new task
export async function POST(request: Request) {
  try {
    const body = await request.json();

    const title =
      typeof body.title === "string" ? body.title.trim() : "";

    const description =
      typeof body.description === "string"
        ? body.description.trim()
        : "";

    const priority = body.priority ?? "Low";
    const status = body.status ?? "To Do";

    if (!title || title.length > 100) {
      return NextResponse.json(
        { error: "Title is required and must be under 100 characters" },
        { status: 400 }
      );
    }

    if (description.length > 500) {
      return NextResponse.json(
        { error: "Description must be under 500 characters" },
        { status: 400 }
      );
    }

    if (!validPriorities.includes(priority)) {
      return NextResponse.json(
        { error: "Invalid priority" },
        { status: 400 }
      );
    }

    if (!validStatuses.includes(status)) {
      return NextResponse.json(
        { error: "Invalid task status" },
        { status: 400 }
      );
    }

    const result = db.prepare(`
      INSERT INTO tasks (title, description, priority, status)
      VALUES (?, ?, ?, ?)
    `).run(title, description, priority, status);

    const task = db.prepare(
      "SELECT * FROM tasks WHERE id = ?"
    ).get(result.lastInsertRowid);

    return NextResponse.json(task, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Invalid request or unable to create task" },
      { status: 400 }
    );
  }
}
