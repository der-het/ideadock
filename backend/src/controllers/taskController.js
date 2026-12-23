const mongoose = require("mongoose");

const Task = require("../models/Task");
const TaskComment = require("../models/TaskComment");
const WorkspaceMember = require("../models/WorkspaceMember");

const validId = (id) => mongoose.isValidObjectId(id);

const sameId = (a, b) => String(a) === String(b);

const fail = (status, message) => {
  const error = new Error(message);
  error.statusCode = status;
  throw error;
};

const handleError = (res, error) => {
  console.error("Task error:", error);

  if (error.statusCode) {
    return res.status(error.statusCode).json({
      success: false,
      message: error.message,
    });
  }

  if (error.name === "ValidationError" || error.name === "CastError") {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }

  return res.status(500).json({
    success: false,
    message: "Task operation failed",
  });
};

const isManager = (req) =>
  sameId(req.workspace.owner, req.user._id) ||
  sameId(req.workspace.teamLeader, req.user._id);

const validateAssignee = async (workspaceId, userId) => {
  if (!validId(userId)) {
    fail(400, "Invalid assignee ID");
  }

  const member = await WorkspaceMember.exists({
    workspace: workspaceId,
    user: userId,
    status: "active",
  });

  if (!member) {
    fail(400, "Assignee must be an active workspace member");
  }
};

const parseDate = (value, field) => {
  if (!value) return null;

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    fail(400, `Invalid ${field}`);
  }

  return date;
};

const findTask = async (req) => {
  if (!validId(req.params.taskId)) {
    fail(400, "Invalid task ID");
  }

  const task = await Task.findOne({
    _id: req.params.taskId,
    workspace: req.workspace._id,
    isArchived: false,
  });

  if (!task) {
    fail(404, "Task not found");
  }

  return task;
};

const populateTask = async (task) => {
  await task.populate([
    {
      path: "createdBy",
      select: "name avatar title",
    },
    {
      path: "assignedTo",
      select: "name avatar title",
    },
    {
      path: "reviewedBy",
      select: "name avatar",
    },
  ]);

  return task;
};

// Create task
const createTask = async (req, res) => {
  try {
    const { title, description, assignedTo, priority, startDate, dueDate } =
      req.body;

    if (typeof title !== "string" || !title.trim()) {
      fail(400, "Task title is required");
    }

    await validateAssignee(req.workspace._id, assignedTo);

    const start = parseDate(startDate, "start date") || new Date();

    const due = parseDate(dueDate, "due date");

    if (due && due < start) {
      fail(400, "Due date cannot be before start date");
    }

    const task = await Task.create({
      workspace: req.workspace._id,
      title: title.trim(),

      description: typeof description === "string" ? description.trim() : "",

      createdBy: req.user._id,
      assignedTo,
      priority: priority || "medium",
      startDate: start,
      dueDate: due,
      status: "todo",
    });

    await populateTask(task);

    return res.status(201).json({
      success: true,
      message: "Task created successfully",
      task,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

// Get workspace tasks
const getTasks = async (req, res) => {
  try {
    const filter = {
      workspace: req.workspace._id,
      isArchived: false,
    };

    if (req.query.status) {
      filter.status = req.query.status;
    }

    if (req.query.priority) {
      filter.priority = req.query.priority;
    }

    if (req.query.mine === "true") {
      filter.assignedTo = req.user._id;
    } else if (req.query.assignedTo) {
      if (!validId(req.query.assignedTo)) {
        fail(400, "Invalid assignee ID");
      }

      filter.assignedTo = req.query.assignedTo;
    }

    const tasks = await Task.find(filter)
      .populate("createdBy", "name avatar")
      .populate("assignedTo", "name avatar title")
      .populate("reviewedBy", "name avatar")
      .sort({ createdAt: -1 });

    return res.json({
      success: true,
      count: tasks.length,
      tasks,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

// Get single task
const getTaskById = async (req, res) => {
  try {
    const task = await findTask(req);

    await populateTask(task);

    return res.json({
      success: true,
      task,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

// Owner or leader updates task details
const updateTask = async (req, res) => {
  try {
    const task = await findTask(req);

    if (task.status === "completed") {
      fail(409, "Reopen the task before editing it");
    }

    const updates = {};

    for (const field of ["title", "description", "priority"]) {
      if (req.body[field] !== undefined) {
        if (typeof req.body[field] !== "string") {
          fail(400, `Invalid ${field}`);
        }

        updates[field] = req.body[field].trim();
      }
    }

    if (req.body.assignedTo !== undefined) {
      await validateAssignee(req.workspace._id, req.body.assignedTo);

      updates.assignedTo = req.body.assignedTo;

      if (!sameId(task.assignedTo, req.body.assignedTo)) {
        updates.status = "todo";
        updates.reviewNote = "";
        updates.reviewedBy = null;
        updates.completedAt = null;
      }
    }

    if (req.body.startDate !== undefined) {
      updates.startDate = parseDate(req.body.startDate, "start date");

      if (!updates.startDate) {
        fail(400, "Start date is required");
      }
    }

    if (req.body.dueDate !== undefined) {
      updates.dueDate = parseDate(req.body.dueDate, "due date");
    }

    const start = updates.startDate ?? task.startDate;

    const due = updates.dueDate !== undefined ? updates.dueDate : task.dueDate;

    if (due && due < start) {
      fail(400, "Due date cannot be before start date");
    }

    const updated = await Task.findOneAndUpdate(
      {
        _id: task._id,
        workspace: req.workspace._id,
        isArchived: false,
        updatedAt: task.updatedAt,
      },
      {
        $set: updates,
      },
      {
        returnDocument: "after",
        runValidators: true,
      },
    );

    if (!updated) {
      fail(409, "Task changed. Refresh and try again");
    }

    await populateTask(updated);

    return res.json({
      success: true,
      message: "Task updated successfully",
      task: updated,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

// Change task status
const updateTaskStatus = async (req, res) => {
  try {
    const task = await findTask(req);

    const { status, reviewNote } = req.body;

    const manager = isManager(req);

    const assignee = sameId(task.assignedTo, req.user._id);

    if (!manager && !assignee) {
      fail(403, "You cannot update this task");
    }

    const memberTransitions = {
      todo: ["in_progress"],
      in_progress: ["under_review"],
      under_review: [],
      completed: [],
    };

    const managerTransitions = {
      todo: ["in_progress"],
      in_progress: ["todo", "under_review"],
      under_review: ["completed", "in_progress"],
      completed: ["todo"],
    };

    const allowed = manager
      ? managerTransitions[task.status]
      : memberTransitions[task.status];

    if (!allowed?.includes(status)) {
      fail(400, "Invalid task status transition");
    }

    const updates = {
      status,
    };

    if (manager && task.status === "under_review") {
      updates.reviewedBy = req.user._id;

      updates.reviewNote =
        typeof reviewNote === "string" ? reviewNote.trim().slice(0, 2000) : "";
    }

    if (status === "completed") {
      updates.completedAt = new Date();
    }

    if (task.status === "completed" && status === "todo") {
      updates.completedAt = null;
      updates.reviewedBy = null;
      updates.reviewNote = "";
    }

    const updated = await Task.findOneAndUpdate(
      {
        _id: task._id,
        workspace: req.workspace._id,
        status: task.status,
        updatedAt: task.updatedAt,
        isArchived: false,
      },
      {
        $set: updates,
      },
      {
        returnDocument: "after",
        runValidators: true,
      },
    );

    if (!updated) {
      fail(409, "Task changed. Refresh and try again");
    }

    await populateTask(updated);

    return res.json({
      success: true,
      message: "Task status updated",
      task: updated,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

// Archive task instead of deleting history
const archiveTask = async (req, res) => {
  try {
    const task = await findTask(req);

    const result = await Task.updateOne(
      {
        _id: task._id,
        workspace: req.workspace._id,
        updatedAt: task.updatedAt,
        isArchived: false,
      },
      {
        $set: {
          isArchived: true,
        },
      },
    );

    if (!result.modifiedCount) {
      fail(409, "Task changed. Refresh and try again");
    }

    return res.json({
      success: true,
      message: "Task archived successfully",
    });
  } catch (error) {
    return handleError(res, error);
  }
};

// Add task comment
const addComment = async (req, res) => {
  try {
    const task = await findTask(req);

    const { content } = req.body;

    if (typeof content !== "string" || !content.trim()) {
      fail(400, "Comment cannot be empty");
    }

    const comment = await TaskComment.create({
      workspace: req.workspace._id,
      task: task._id,
      author: req.user._id,
      content: content.trim(),
    });

    await comment.populate("author", "name avatar title");

    return res.status(201).json({
      success: true,
      message: "Comment added",
      comment,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

// Get task comments
const getComments = async (req, res) => {
  try {
    const task = await findTask(req);

    const page = Math.max(1, parseInt(req.query.page, 10) || 1);

    const limit = Math.min(
      100,
      Math.max(1, parseInt(req.query.limit, 10) || 50),
    );

    const filter = {
      workspace: req.workspace._id,
      task: task._id,
    };

    const [comments, total] = await Promise.all([
      TaskComment.find(filter)
        .populate("author", "name avatar title")
        .sort({ createdAt: -1, _id: -1 })
        .skip((page - 1) * limit)
        .limit(limit),

      TaskComment.countDocuments(filter),
    ]);

    return res.json({
      success: true,
      comments: comments.reverse(),
      total,
      page,
      hasMore: page * limit < total,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

// Delete own comment
const deleteComment = async (req, res) => {
  try {
    const task = await findTask(req);

    if (!validId(req.params.commentId)) {
      fail(400, "Invalid comment ID");
    }

    const comment = await TaskComment.findOneAndDelete({
      _id: req.params.commentId,
      workspace: req.workspace._id,
      task: task._id,
      author: req.user._id,
    });

    if (!comment) {
      fail(404, "Comment not found or access denied");
    }

    return res.json({
      success: true,
      message: "Comment deleted",
    });
  } catch (error) {
    return handleError(res, error);
  }
};

// Workspace progress statistics
const getTaskStats = async (req, res) => {
  try {
    const filter = {
      workspace: req.workspace._id,
      isArchived: false,
    };

    const [
      total,
      todo,
      inProgress,
      underReview,
      completed,
      overdue,
      myTasks,
      myCompleted,
    ] = await Promise.all([
      Task.countDocuments(filter),

      Task.countDocuments({
        ...filter,
        status: "todo",
      }),

      Task.countDocuments({
        ...filter,
        status: "in_progress",
      }),

      Task.countDocuments({
        ...filter,
        status: "under_review",
      }),

      Task.countDocuments({
        ...filter,
        status: "completed",
      }),

      Task.countDocuments({
        ...filter,
        status: { $ne: "completed" },
        dueDate: {
          $ne: null,
          $lt: new Date(),
        },
      }),

      Task.countDocuments({
        ...filter,
        assignedTo: req.user._id,
      }),

      Task.countDocuments({
        ...filter,
        assignedTo: req.user._id,
        status: "completed",
      }),
    ]);

    return res.json({
      success: true,

      stats: {
        total,
        todo,
        inProgress,
        underReview,
        completed,
        overdue,
        myTasks,
        myCompleted,

        progress: total > 0 ? Math.round((completed / total) * 100) : 0,

        myProgress: myTasks > 0 ? Math.round((myCompleted / myTasks) * 100) : 0,
      },
    });
  } catch (error) {
    return handleError(res, error);
  }
};

module.exports = {
  createTask,
  getTasks,
  getTaskById,
  updateTask,
  updateTaskStatus,
  archiveTask,
  addComment,
  getComments,
  deleteComment,
  getTaskStats,
};
