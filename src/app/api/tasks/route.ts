
import { NextResponse } from "next/server";
import sql, { initializeDatabase } from "@/lib/db";

const validPriorities = ["Low", "Medium", "High"];
const validStatuses = ["To Do", "In Progress", "Completed"];

// GET: Fetch all tasks
export async function GET() {
  try {
    await initializeDatabase();

    const tasks = await sql`
      SELECT * FROM tasks ORDER BY id DESC
    `;

    return NextResponse.json(tasks);
  } catch (error) {
    console.error("GET tasks error:", error);

    return NextResponse.json(
      { error: "Unable to fetch tasks" },
      { status: 500 }
    );
  }
}

// POST: Create a new task
export async function POST(request: Request) {
  try {
    await initializeDatabase();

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

    const tasks = await sql`
      INSERT INTO tasks (title, description, priority, status)
      VALUES (${title}, ${description}, ${priority}, ${status})
      RETURNING *
    `;

    return NextResponse.json(tasks[0], { status: 201 });
  } catch (error) {
    console.error("POST task error:", error);

    return NextResponse.json(
      { error: "Invalid request or unable to create task" },
      { status: 400 }
    );
  }
}
