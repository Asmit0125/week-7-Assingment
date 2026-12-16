import mongoose from "mongoose";
import Task from "../models/Task.js";
import { validateTask } from "../utils/validateTask.js";

function validateId(id) {
  if (!mongoose.isValidObjectId(id)) {
    const error = new Error("Invalid task ID.");
    error.statusCode = 400;
    throw error;
  }
}

function invalidBody(res, errors) {
  return res.status(400).json({
    success: false,
    message: "Request validation failed.",
    errors
  });
}

// POST /api/tasks - create a task.
export async function createTask(req, res) {
  const errors = validateTask(req.body);
  if (errors.length) return invalidBody(res, errors);

  const task = await Task.create(req.body);
  return res.status(201).json({
    success: true,
    message: "Task created successfully.",
    data: task
  });
}

// GET /api/tasks - retrieve all tasks or filter by completion status.
export async function getTasks(req, res) {
  const filter = {};

  if (req.query.completed !== undefined) {
    if (!["true", "false"].includes(req.query.completed)) {
      return res.status(400).json({
        success: false,
        message: "completed must be true or false."
      });
    }
    filter.isCompleted = req.query.completed === "true";
  }

  const tasks = await Task.find(filter).sort({ createdAt: -1 });
  return res.status(200).json({ success: true, count: tasks.length, data: tasks });
}

// GET /api/tasks/:id - retrieve one task.
export async function getTaskById(req, res) {
  validateId(req.params.id);
  const task = await Task.findById(req.params.id);

  if (!task) {
    return res.status(404).json({ success: false, message: "Task not found." });
  }

  return res.status(200).json({ success: true, data: task });
}

// PUT /api/tasks/:id - replace the task fields.
export async function replaceTask(req, res) {
  validateId(req.params.id);
  const errors = validateTask(req.body);
  if (errors.length) return invalidBody(res, errors);

  const task = await Task.findById(req.params.id);
  if (!task) {
    return res.status(404).json({ success: false, message: "Task not found." });
  }

  task.title = req.body.title;
  task.description = req.body.description ?? "";
  task.isCompleted = req.body.isCompleted ?? false;
  task.dueDate = req.body.dueDate ?? null;
  await task.save();

  return res.status(200).json({ success: true, message: "Task replaced successfully.", data: task });
}

// PATCH /api/tasks/:id - update only the fields supplied by the client.
export async function updateTask(req, res) {
  validateId(req.params.id);
  const errors = validateTask(req.body, { partial: true });
  if (errors.length) return invalidBody(res, errors);

  const task = await Task.findById(req.params.id);
  if (!task) {
    return res.status(404).json({ success: false, message: "Task not found." });
  }

  Object.assign(task, req.body);
  await task.save();
  return res.status(200).json({ success: true, message: "Task updated successfully.", data: task });
}

// DELETE /api/tasks/:id - delete a task with an empty 204 response.
export async function deleteTask(req, res) {
  validateId(req.params.id);
  const task = await Task.findByIdAndDelete(req.params.id);

  if (!task) {
    return res.status(404).json({ success: false, message: "Task not found." });
  }

  return res.status(204).end();
}
