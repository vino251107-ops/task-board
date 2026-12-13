
"use client";

import { useEffect, useState, FormEvent } from "react";

type Task = {
  id: number;
  title: string;
  description: string;
  priority: string;
  status: string;
};

const statuses = ["To Do", "In Progress", "Completed"];

export default function Home() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState("Medium");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadTasks() {
    try {
      const response = await fetch("/api/tasks", {
        cache: "no-store",
      });

      if (!response.ok) throw new Error("Could not load tasks");

      const data = await response.json();
      setTasks(data);
      setError("");
    } catch {
      setError("Unable to connect to the database.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadTasks();
  }, []);

  async function addTask(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!title.trim()) {
      setError("Please enter a task title.");
      return;
    }

    try {
      const response = await fetch("/api/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim(),
          description: description.trim(),
          priority,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || "Unable to add task.");
        return;
      }

      setTitle("");
      setDescription("");
      setPriority("Medium");
      setError("");
      await loadTasks();
    } catch {
      setError("Unable to connect to the server.");
    }
  }

  async function updateTask(id: number, changes: Partial<Task>) {
    try {
      const response = await fetch(`/api/tasks/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(changes),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || "Unable to update task.");
        return;
      }

      setError("");
      await loadTasks();
    } catch {
      setError("Unable to update task.");
    }
  }

  async function deleteTask(id: number) {
    if (!window.confirm("Delete this task?")) return;

    try {
      const response = await fetch(`/api/tasks/${id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        setError("Unable to delete task.");
        return;
      }

      setError("");
      await loadTasks();
    } catch {
      setError("Unable to delete task.");
    }
  }

  function editTask(task: Task) {
    const newTitle = window.prompt("Edit task title:", task.title);

    if (newTitle === null) return;

    if (!newTitle.trim()) {
      setError("Task title cannot be empty.");
      return;
    }

    updateTask(task.id, { title: newTitle.trim() });
  }

  const filteredTasks = tasks.filter((task) =>
    `${task.title} ${task.description}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <main className="min-h-screen bg-slate-100 p-4 md:p-8">
      <div className="mx-auto max-w-7xl">

        <header className="mb-8 rounded-2xl bg-white p-6 shadow-sm">
          <p className="text-sm font-semibold text-indigo-600">
            WORKSPACE
          </p>
          <h1 className="mt-2 text-3xl font-bold text-slate-900">
            Task Board
          </h1>
          <p className="mt-2 text-slate-500">
            Organize your work. Track your progress. Get things done.
          </p>
          <p className="mt-5 text-sm text-slate-500">
            Total tasks
          </p>
          <p className="text-3xl font-bold text-indigo-600">
            {tasks.length}
          </p>
        </header>

        <section className="mb-8 rounded-2xl bg-white p-6 shadow-sm">
          <h2 className="mb-4 text-xl font-bold text-slate-800">
            Create a new task
          </h2>

          <form onSubmit={addTask} className="space-y-4">
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Task title"
              maxLength={100}
              className="w-full rounded-lg border border-slate-300 p-3 text-slate-900"
            />

            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Long description"
              maxLength={500}
              rows={3}
              className="w-full rounded-lg border border-slate-300 p-3 text-slate-900"
            />

            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
              className="rounded-lg border border-slate-300 p-3 text-slate-900"
            >
              <option>Low</option>
              <option>Medium</option>
              <option>High</option>
            </select>

            <button
              type="submit"
              className="block rounded-lg bg-indigo-600 px-6 py-3 font-semibold text-white hover:bg-indigo-700"
            >
              + Add Task
            </button>
          </form>

          {error && (
            <p className="mt-4 text-sm text-red-600">{error}</p>
          )}
        </section>

        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search tasks..."
          className="mb-6 w-full rounded-lg border border-slate-300 bg-white p-3 text-slate-900"
        />

        {loading ? (
          <p className="text-slate-600">Loading tasks...</p>
        ) : (
          <div className="grid gap-6 md:grid-cols-3">
            {statuses.map((status) => {
              const columnTasks = filteredTasks.filter(
                (task) => task.status === status
              );

              return (
                <section
                  key={status}
                  className="min-h-64 rounded-2xl bg-slate-200 p-4"
                >
                  <div className="mb-4 flex items-center justify-between">
                    <h2 className="font-bold text-slate-800">
                      {status}
                    </h2>
                    <span className="rounded-full bg-white px-3 py-1 text-sm font-semibold">
                      {columnTasks.length}
                    </span>
                  </div>

                  {columnTasks.length === 0 && (
                    <p className="py-8 text-center text-sm text-slate-500">
                      No tasks yet
                    </p>
                  )}

                  <div className="space-y-4">
                    {columnTasks.map((task) => (
                      <article
                        key={task.id}
                        className="rounded-xl bg-white p-4 shadow-sm"
                      >
                        <h3 className="font-bold text-slate-800">
                          {task.title}
                        </h3>

                        <p className="mt-2 whitespace-pre-wrap text-sm text-slate-600">
                          {task.description}
                        </p>

                        <p className="mt-3 text-xs font-semibold text-indigo-600">
                          {task.priority} Priority
                        </p>

                        <div className="mt-4 flex flex-wrap gap-2">
                          <button
                            onClick={() => editTask(task)}
                            className="rounded bg-slate-200 px-3 py-2 text-sm text-slate-800"
                          >
                            Edit
                          </button>

                          <button
                            onClick={() => deleteTask(task.id)}
                            className="rounded bg-red-100 px-3 py-2 text-sm text-red-700"
                          >
                            Delete
                          </button>

                          {status !== "Completed" && (
                            <button
                              onClick={() =>
                                updateTask(task.id, {
                                  status:
                                    status === "To Do"
                                      ? "In Progress"
                                      : "Completed",
                                })
                              }
                              className="rounded bg-indigo-600 px-3 py-2 text-sm text-white"
                            >
                              {status === "To Do" ? "Start" : "Complete"}
                            </button>
                          )}

                          {status !== "To Do" && (
                            <button
                              onClick={() =>
                                updateTask(task.id, {
                                  status:
                                    status === "Completed"
                                      ? "In Progress"
                                      : "To Do",
                                })
                              }
                              className="rounded bg-slate-200 px-3 py-2 text-sm text-slate-800"
                            >
                              Move Back
                            </button>
                          )}
                        </div>
                      </article>
                    ))}
                  </div>
                </section>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}
