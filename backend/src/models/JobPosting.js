const mongoose = require("mongoose");

const jobPostingSchema = new mongoose.Schema(
  {
    company: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Company",
      default: null,
      index: true,
    },

    startup: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Startup",
      default: null,
      index: true,
      required: function () {
        return !this.company;
      },
    },

    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },

    description: {
      type: String,
      required: true,
      trim: true,
      maxlength: 5000,
    },

    requirements: {
      type: String,
      default: "",
      maxlength: 3000,
    },

    skills: [
      {
        type: String,
        trim: true,
      },
    ],

    employmentType: {
      type: String,
      enum: [
        "full-time",
        "part-time",
        "internship",
        "volunteer",
        "co-founder",
        "freelance",
      ],
      default: "full-time",
    },

    workMode: {
      type: String,
      enum: ["remote", "onsite", "hybrid"],
      default: "remote",
    },

    location: {
      type: String,
      trim: true,
      default: "",
    },

    compensation: {
      type: String,
      trim: true,
      default: "",
    },

    vacancies: {
      type: Number,
      min: 1,
      max: 100,
      default: 1,
      validate: Number.isInteger,
    },

    acceptedCount: {
      type: Number,
      min: 0,
      default: 0,
    },

    deadline: {
      type: Date,
      default: null,
    },

    status: {
      type: String,
      enum: ["open", "closed"],
      default: "open",
      index: true,
    },
  },
  {
    timestamps: true,
  },
);

jobPostingSchema.index({
  company: 1,
  status: 1,
  createdAt: -1,
});

jobPostingSchema.index({
  owner: 1,
  createdAt: -1,
});

jobPostingSchema.index({
  status: 1,
  createdAt: -1,
});

module.exports = mongoose.model("JobPosting", jobPostingSchema);
