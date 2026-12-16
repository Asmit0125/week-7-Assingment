const allowedFields = ["title", "description", "isCompleted", "dueDate"];

// Validate request data before it reaches the database model.
export function validateTask(body, { partial = false } = {}) {
  const errors = [];

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return ["Request body must be a JSON object."];
  }

  const fields = Object.keys(body);
  if (fields.length === 0) errors.push("Provide at least one task field.");

  for (const field of fields) {
    if (!allowedFields.includes(field)) errors.push(`Unknown field: ${field}.`);
  }

  if (!partial && !Object.hasOwn(body, "title")) {
    errors.push("Task title is required.");
  }

  if (Object.hasOwn(body, "title")) {
    if (typeof body.title !== "string" || body.title.trim() === "") {
      errors.push("Title must be a non-empty string.");
    } else if (body.title.trim().length > 100) {
      errors.push("Title cannot exceed 100 characters.");
    }
  }

  if (Object.hasOwn(body, "description") && typeof body.description !== "string") {
    errors.push("Description must be a string.");
  }

  if (Object.hasOwn(body, "isCompleted") && typeof body.isCompleted !== "boolean") {
    errors.push("isCompleted must be true or false.");
  }

  if (Object.hasOwn(body, "dueDate") && body.dueDate !== null &&
      (typeof body.dueDate !== "string" || Number.isNaN(Date.parse(body.dueDate)))) {
    errors.push("dueDate must be a valid date string or null.");
  }

  return errors;
}
