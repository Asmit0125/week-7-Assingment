import { Router } from "express";
import asyncHandler from "../utils/asyncHandler.js";
import {
  createTask,
  getTasks,
  getTaskById,
  replaceTask,
  updateTask,
  deleteTask
} from "../controllers/taskController.js";

const router = Router();

router.route("/")
  .post(asyncHandler(createTask))
  .get(asyncHandler(getTasks));

router.route("/:id")
  .get(asyncHandler(getTaskById))
  .put(asyncHandler(replaceTask))
  .patch(asyncHandler(updateTask))
  .delete(asyncHandler(deleteTask));

export default router;
