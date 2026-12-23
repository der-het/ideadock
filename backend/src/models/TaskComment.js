const mongoose = require("mongoose");

const taskCommentSchema = new mongoose.Schema(
  {
    workspace: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Workspace",
      required: true,
    },

    task: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Task",
      required: true,
    },

    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    content: {
      type: String,
      required: true,
      trim: true,
      maxlength: 3000,
    },
  },
  {
    timestamps: true,
  },
);

taskCommentSchema.index({
  workspace: 1,
  task: 1,
  createdAt: -1,
});

module.exports = mongoose.model("TaskComment", taskCommentSchema);
