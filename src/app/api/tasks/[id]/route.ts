
import { NextResponse } from "next/server";
import db from "@/lib/db";

const validStatuses = ["To Do", "In Progress", "Completed"];
const validPriorities = ["Low", "Medium", "High"];

type Context = {
  params: Promise<{ id: string }>;
};

// UPDATE task
export async function PATCH(
  request: Request,
  { params }: Context
) {
  try {
    const { id: idText } = await params;
    const id = Number(idText);

    if (!Number.isInteger(id) || id <= 0) {
      return NextResponse.json(
        { error: "Invalid task ID" },
        { status: 400 }
      );
    }

    const body = await request.json();

    const fields: string[] = [];
    const values: (string | number)[] = [];

    if (body.status !== undefined) {
      if (!validStatuses.includes(body.status)) {
        return NextResponse.json(
          { error: "Invalid status" },
          { status: 400 }
        );
      }
      fields.push("status = ?");
      values.push(body.status);
    }

    if (body.priority !== undefined) {
      if (!validPriorities.includes(body.priority)) {
        return NextResponse.json(
          { error: "Invalid priority" },
          { status: 400 }
        );
      }
      fields.push("priority = ?");
      values.push(body.priority);
    }

    if (body.title !== undefined) {
      if (
        typeof body.title !== "string" ||
        !body.title.trim() ||
        body.title.trim().length > 100
      ) {
        return NextResponse.json(
          { error: "Invalid title" },
          { status: 400 }
        );
      }
      fields.push("title = ?");
      values.push(body.title.trim());
    }

    if (body.description !== undefined) {
      if (
        typeof body.description !== "string" ||
        body.description.length > 500
      ) {
        return NextResponse.json(
          { error: "Invalid description" },
          { status: 400 }
        );
      }
      fields.push("description = ?");
      values.push(body.description.trim());
    }

    if (fields.length === 0) {
      return NextResponse.json(
        { error: "No valid fields provided" },
        { status: 400 }
      );
    }

    values.push(id);

    const result = db.prepare(
      `UPDATE tasks SET ${fields.join(", ")} WHERE id = ?`
    ).run(...values);

    if (result.changes === 0) {
      return NextResponse.json(
        { error: "Task not found" },
        { status: 404 }
      );
    }

    const task = db.prepare(
      "SELECT * FROM tasks WHERE id = ?"
    ).get(id);

    return NextResponse.json(task);
  } catch {
    return NextResponse.json(
      { error: "Unable to update task" },
      { status: 400 }
    );
  }
}

// DELETE task
export async function DELETE(
  request: Request,
  { params }: Context
) {
  try {
    const { id: idText } = await params;
    const id = Number(idText);

    if (!Number.isInteger(id) || id <= 0) {
      return NextResponse.json(
        { error: "Invalid task ID" },
        { status: 400 }
      );
    }

    const result = db.prepare(
      "DELETE FROM tasks WHERE id = ?"
    ).run(id);

    if (result.changes === 0) {
      return NextResponse.json(
        { error: "Task not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({ message: "Task deleted successfully" });
  } catch {
    return NextResponse.json(
      { error: "Unable to delete task" },
      { status: 500 }
    );
  }
}
