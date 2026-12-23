const mongoose = require("mongoose");

const Workspace = require("../models/Workspace");
const WorkspaceMember = require("../models/WorkspaceMember");
const Company = require("../models/Company");
const JobPosting = require("../models/JobPosting");
const JobApplication = require("../models/JobApplication");
const User = require("../models/User");

const {
  sameId,
  accessError,
  assertCompanyActive,
  assertWorkspaceCompany,
} = require("../services/workspaceAccessService");

const { assertRecruitmentActive } = require("../services/recruitmentService");

// Single-process workspace operation locks.
const workspaceLocks = new Set();

const withWorkspaceLock = async (id, callback) => {
  const key = String(id).toLowerCase();

  if (workspaceLocks.has(key)) {
    throw accessError(
      "Another workspace operation is in progress. Try again.",
      409,
    );
  }

  workspaceLocks.add(key);

  try {
    return await callback();
  } finally {
    workspaceLocks.delete(key);
  }
};

const fail = (res, error, fallback) => {
  console.error(fallback, error);

  if (error.code === 11000) {
    return res.status(409).json({
      success: false,
      message: "A workspace slot or membership is already occupied",
    });
  }

  if (error.name === "ValidationError" || error.name === "CastError") {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }

  return res.status(error.statusCode || 500).json({
    success: false,
    message: error.statusCode ? error.message : fallback,
  });
};

const populateWorkspace = (query) => {
  return query
    .populate("company", "name logo companyType status verificationStatus")

    .populate("owner", "name email avatar companyName")
    .populate("teamLeader", "name avatar title")
    .populate("reviewedBy", "name");
};

const populateMember = (query) => {
  return query.populate("user", "name email avatar title skills location bio");
};

const validateId = (id, label = "ID") => {
  if (!mongoose.isValidObjectId(id)) {
    throw accessError(`Invalid ${label}`, 400);
  }
};

// CHECK APPLICANT ELIGIBILITY
const getEligibleApplications = async (company, applicationIds) => {
  const applications = await JobApplication.find({
    _id: { $in: applicationIds },
    status: "accepted",
    workspace: null,
  });

  if (applications.length !== applicationIds.length) {
    throw accessError("One or more applications are unavailable", 409);
  }

  const jobs = await JobPosting.find({
    _id: {
      $in: applications.map((application) => application.job),
    },
    owner: company.owner,
  });

  const jobMap = new Map(jobs.map((job) => [String(job._id), job]));

  const applicantIds = new Set();

  for (const application of applications) {
    const job = jobMap.get(String(application.job));

    if (!job) {
      throw accessError("Application does not belong to your recruitment", 403);
    }

    if (
      company.companyType !== "independent" ||
      !sameId(job.company, company._id) ||
      !sameId(application.company, company._id)
    ) {
      throw accessError("Application belongs to another company", 403);
    }

    await assertRecruitmentActive(job);

    const applicantId = String(application.applicant);

    if (
      sameId(application.applicant, company.owner) ||
      applicantIds.has(applicantId)
    ) {
      throw accessError("Select distinct applicants other than the owner", 400);
    }

    applicantIds.add(applicantId);
  }

  const users = await User.countDocuments({
    _id: { $in: [...applicantIds] },
    role: "user",
  });

  if (users !== applicantIds.size) {
    throw accessError("An applicant account is unavailable", 409);
  }

  const locked = await WorkspaceMember.exists({
    user: { $in: [...applicantIds] },
    membershipLocked: true,
  });

  if (locked) {
    throw accessError(
      "An applicant already belongs to an active workspace",
      409,
    );
  }

  return applications;
};

// REQUEST WORKSPACE
const requestWorkspace = async (req, res) => {
  try {
    const { companyId, name, description = "", applicationIds } = req.body;

    validateId(companyId, "company ID");

    if (typeof name !== "string" || !name.trim() || name.trim().length > 100) {
      throw accessError("A valid workspace name is required", 400);
    }

    if (typeof description !== "string" || description.length > 2000) {
      throw accessError("Invalid workspace description", 400);
    }

    if (
      !Array.isArray(applicationIds) ||
      applicationIds.length < 1 ||
      applicationIds.length > 100
    ) {
      throw accessError("Select between 1 and 100 accepted applicants", 400);
    }

    applicationIds.forEach((id) => validateId(id, "application ID"));

    const uniqueIds = [
      ...new Set(applicationIds.map((id) => String(id).toLowerCase())),
    ];

    if (uniqueIds.length !== applicationIds.length) {
      throw accessError("Duplicate applications are not allowed", 400);
    }

    const workspace = await withWorkspaceLock(
      `company:${companyId}`,
      async () => {
        const company = await Company.findOne({
          _id: companyId,
          owner: req.user._id,
          companyType: "independent",
        });

        if (!company) {
          throw accessError("Company not found", 404);
        }

        await assertCompanyActive(company);

        await getEligibleApplications(company, uniqueIds);

        const occupied = await Workspace.find({
          company: company._id,
          occupiesSlot: true,
        }).select("slot");

        const usedSlots = new Set(occupied.map((item) => item.slot));

        const slot = [1, 2].find((value) => !usedSlots.has(value));

        if (!slot) {
          throw accessError("Maximum two workspaces allowed", 409);
        }

        return Workspace.create({
          company: company._id,

          owner: req.user._id,
          teamLeader: req.user._id,
          name: name.trim(),
          description: description.trim(),
          slot,
          requestedApplications: uniqueIds,
          status: "pending",
          occupiesSlot: true,
        });
      },
    );

    return res.status(201).json({
      success: true,
      message: "Workspace request submitted",
      workspace,
    });
  } catch (error) {
    return fail(res, error, "Unable to request workspace");
  }
};

// MY WORKSPACES
const getMyWorkspaces = async (req, res) => {
  try {
    const companyIds = await Company.distinct("_id", {
      companyType: "independent",
    });
    const memberships = await WorkspaceMember.find({
      user: req.user._id,
      status: {
        $in: ["active", "leave_requested"],
      },
    }).select("workspace");

    const workspaces = await populateWorkspace(
      Workspace.find({
        company: { $in: companyIds },
        $or: [
          { owner: req.user._id },
          {
            _id: {
              $in: memberships.map((membership) => membership.workspace),
            },
            status: {
              $in: ["active", "suspended"],
            },
          },
        ],
      }).sort({ createdAt: -1 }),
    );

    return res.json({
      success: true,
      workspaces,
    });
  } catch (error) {
    return fail(res, error, "Unable to load workspaces");
  }
};

// WORKSPACE DETAILS
const getWorkspace = async (req, res) => {
  try {
    const workspace = await populateWorkspace(
      Workspace.findById(req.workspace._id),
    );

    if (!workspace) {
      throw accessError("Workspace not found", 404);
    }

    const members = await populateMember(
      WorkspaceMember.find({
        workspace: workspace._id,
        status: {
          $in: ["active", "leave_requested"],
        },
      }).sort({ joinedAt: 1 }),
    );

    return res.json({
      success: true,
      workspace,
      members,
      myRole: req.workspaceAccess.myRole,
    });
  } catch (error) {
    return fail(res, error, "Unable to load workspace");
  }
};

// ADMIN WORKSPACE LIST
const getAdminWorkspaces = async (req, res) => {
  try {
    const filter = {};
    const { status } = req.query;

    if (status && status !== "all") {
      if (
        !["pending", "active", "rejected", "suspended", "closed"].includes(
          status,
        )
      ) {
        throw accessError("Invalid workspace status", 400);
      }

      filter.status = status;
    }

    const workspaces = await populateWorkspace(
      Workspace.find(filter).sort({
        createdAt: -1,
      }),
    );

    return res.json({
      success: true,
      workspaces,
    });
  } catch (error) {
    return fail(res, error, "Unable to load admin workspaces");
  }
};

// CLEAN UP AN INTERRUPTED PENDING APPROVAL
const cleanupPendingApproval = async (workspaceId) => {
  const pending = await Workspace.exists({
    _id: workspaceId,
    status: "pending",
  });

  if (!pending) {
    throw accessError("Workspace is no longer pending", 409);
  }

  await JobApplication.updateMany(
    {
      workspace: workspaceId,
    },
    {
      $set: {
        workspace: null,
      },
    },
  );

  await WorkspaceMember.deleteMany({
    workspace: workspaceId,
  });
};

// ADMIN APPROVAL OR REJECTION
const reviewWorkspace = async (req, res) => {
  try {
    validateId(req.params.id, "workspace ID");

    const { status, adminNote = "" } = req.body;

    if (!["active", "rejected"].includes(status)) {
      throw accessError("Invalid workspace decision", 400);
    }

    if (typeof adminNote !== "string" || adminNote.length > 1000) {
      throw accessError("Invalid admin note", 400);
    }

    if (status === "rejected" && !adminNote.trim()) {
      throw accessError("Rejection reason is required", 400);
    }

    await withWorkspaceLock(req.params.id, async () => {
      const workspace = await Workspace.findOne({
        _id: req.params.id,
        status: "pending",
      });

      if (!workspace) {
        throw accessError("Pending workspace not found", 404);
      }

      // Recover any incomplete previous approval.
      await cleanupPendingApproval(workspace._id);

      try {
        if (status === "active") {
          const company = await assertWorkspaceCompany(workspace);

          const applications = await getEligibleApplications(
            company,
            workspace.requestedApplications,
          );

          if (!applications.length) {
            throw accessError("At least one applicant is required", 400);
          }

          // Create owner membership.
          await WorkspaceMember.create({
            workspace: workspace._id,
            user: workspace.owner,
            role: "owner",
            status: "active",
            membershipLocked: false,
            joinedAt: new Date(),
          });

          // Create each membership separately.
          // Unique membership indexes prevent
          // a user joining two active workspaces.
          for (const application of applications) {
            await WorkspaceMember.create({
              workspace: workspace._id,
              user: application.applicant,
              application: application._id,
              role: "member",
              status: "active",
              membershipLocked: true,
              joinedAt: new Date(),
            });

            const reserved = await JobApplication.updateOne(
              {
                _id: application._id,
                status: "accepted",
                workspace: null,
              },
              {
                $set: {
                  workspace: workspace._id,
                },
              },
            );

            if (reserved.modifiedCount !== 1) {
              throw accessError("Applicant availability has changed", 409);
            }
          }

          // Recheck company authorization.
          await assertWorkspaceCompany(workspace);
        }

        // Publish workspace only after every
        // required membership has been created.
        const updated = await Workspace.findOneAndUpdate(
          {
            _id: workspace._id,
            status: "pending",
            occupiesSlot: true,
          },
          {
            $set: {
              status,
              occupiesSlot: status === "active",
              reviewedBy: req.user._id,
              reviewedAt: new Date(),
              adminNote: adminNote.trim(),
            },
          },
          {
            returnDocument: "after",
            runValidators: true,
          },
        );

        if (!updated) {
          throw accessError("Workspace status has changed", 409);
        }
      } catch (error) {
        // Only roll back if approval was not
        // successfully committed.
        try {
          const current = await Workspace.findById(workspace._id).select(
            "status",
          );

          if (current?.status === "pending") {
            await cleanupPendingApproval(workspace._id);
          }
        } catch (rollbackError) {
          console.error(
            "WORKSPACE APPROVAL CLEANUP FAILED:",
            workspace._id,
            rollbackError,
          );

          throw accessError(
            "Approval interrupted. Retry the pending workspace review.",
            500,
          );
        }

        throw error;
      }
    });

    const workspace = await populateWorkspace(
      Workspace.findById(req.params.id),
    );

    return res.json({
      success: true,
      message: `Workspace ${status}`,
      workspace,
    });
  } catch (error) {
    return fail(res, error, "Unable to review workspace");
  }
};

// SYNCHRONIZE LEADER MEMBERSHIP ROLES
const synchronizeLeader = async (workspace) => {
  await WorkspaceMember.updateMany(
    {
      workspace: workspace._id,
      role: "leader",
    },
    {
      $set: {
        role: "member",
      },
    },
  );

  if (!sameId(workspace.teamLeader, workspace.owner)) {
    const result = await WorkspaceMember.updateOne(
      {
        workspace: workspace._id,
        user: workspace.teamLeader,
        status: {
          $in: ["active", "leave_requested"],
        },
      },
      {
        $set: {
          role: "leader",
        },
      },
    );

    if (result.matchedCount !== 1) {
      await Workspace.updateOne(
        {
          _id: workspace._id,
          teamLeader: workspace.teamLeader,
        },
        {
          $set: {
            teamLeader: workspace.owner,
          },
        },
      );
    }
  }
};

// APPOINT TEAM LEADER
const appointLeader = async (req, res) => {
  try {
    const { userId } = req.body;

    validateId(userId, "user ID");

    await withWorkspaceLock(req.workspace._id, async () => {
      const workspace = await Workspace.findOne({
        _id: req.workspace._id,
        owner: req.user._id,
        status: "active",
      });

      if (!workspace) {
        throw accessError("Workspace unavailable", 409);
      }

      await assertWorkspaceCompany(workspace);

      const member = await WorkspaceMember.findOne({
        workspace: workspace._id,
        user: userId,
        status: "active",
      });

      if (!member) {
        throw accessError("Select an active workspace member", 400);
      }

      const previousLeader = workspace.teamLeader;

      // Remove previous leader permissions first.
      await WorkspaceMember.updateMany(
        {
          workspace: workspace._id,
          role: "leader",
        },
        {
          $set: {
            role: "member",
          },
        },
      );

      try {
        const updated = await Workspace.findOneAndUpdate(
          {
            _id: workspace._id,
            status: "active",
            owner: req.user._id,
            teamLeader: previousLeader,
          },
          {
            $set: {
              teamLeader: userId,
            },
          },
          {
            returnDocument: "after",
          },
        );

        if (!updated) {
          throw accessError("Workspace leadership changed", 409);
        }

        await synchronizeLeader(updated);
      } catch (error) {
        try {
          const current = await Workspace.findById(workspace._id);

          if (current?.status === "active") {
            await synchronizeLeader(current);
          }
        } catch (repairError) {
          console.error("LEADER SYNCHRONIZATION FAILED:", repairError);
        }

        throw error;
      }
    });

    return res.json({
      success: true,
      message: "Team leader updated",
      workspace: await populateWorkspace(Workspace.findById(req.workspace._id)),
    });
  } catch (error) {
    return fail(res, error, "Unable to appoint team leader");
  }
};

// REQUEST LEAVE
const requestLeave = async (req, res) => {
  try {
    const { reason = "" } = req.body;

    if (typeof reason !== "string" || !reason.trim() || reason.length > 1000) {
      throw accessError("A valid leave reason is required", 400);
    }

    const membership = await withWorkspaceLock(req.workspace._id, async () => {
      const workspace = await Workspace.findOne({
        _id: req.workspace._id,
        status: "active",
      });

      if (!workspace) {
        throw accessError("Workspace unavailable", 409);
      }

      if (sameId(workspace.owner, req.user._id)) {
        throw accessError("Workspace owners cannot request leave", 400);
      }

      await assertWorkspaceCompany(workspace);

      const updated = await WorkspaceMember.findOneAndUpdate(
        {
          workspace: workspace._id,
          user: req.user._id,
          status: "active",
        },
        {
          $set: {
            status: "leave_requested",
            leaveReason: reason.trim(),
            leaveRequestedAt: new Date(),
          },
        },
        {
          returnDocument: "after",
          runValidators: true,
        },
      );

      if (!updated) {
        throw accessError(
          "Active membership not found or leave is already pending",
          409,
        );
      }

      return updated;
    });

    return res.json({
      success: true,
      message: "Leave request submitted",
      membership,
    });
  } catch (error) {
    return fail(res, error, "Unable to request leave");
  }
};

// SHARED MEMBER RELEASE FUNCTION
const releaseMember = async (
  workspaceId,
  userId,
  finalStatus,
  allowedStatuses,
  ownerId = null,
) => {
  return withWorkspaceLock(workspaceId, async () => {
    const filter = {
      _id: workspaceId,
      status: {
        $in: ["active", "suspended"],
      },
    };

    if (ownerId) {
      filter.owner = ownerId;
    }

    const workspace = await Workspace.findOne(filter);

    if (!workspace) {
      throw accessError("Workspace not found", 404);
    }

    if (sameId(workspace.owner, userId)) {
      throw accessError("Workspace owner cannot be removed", 400);
    }

    const member = await WorkspaceMember.findOne({
      workspace: workspace._id,
      user: userId,
      status: {
        $in: allowedStatuses,
      },
    });

    if (!member) {
      throw accessError("Workspace member not found", 404);
    }

    // Restore owner leadership before releasing
    // a departing team leader.
    if (sameId(workspace.teamLeader, userId)) {
      await WorkspaceMember.updateOne(
        {
          _id: member._id,
        },
        {
          $set: {
            role: "member",
          },
        },
      );

      await Workspace.updateOne(
        {
          _id: workspace._id,
          teamLeader: userId,
        },
        {
          $set: {
            teamLeader: workspace.owner,
          },
        },
      );
    }

    const membership = await WorkspaceMember.findOneAndUpdate(
      {
        _id: member._id,
        status: {
          $in: allowedStatuses,
        },
      },
      {
        $set: {
          status: finalStatus,
          role: "member",
          membershipLocked: false,
          leftAt: new Date(),
        },
      },
      {
        returnDocument: "after",
        runValidators: true,
      },
    );

    if (!membership) {
      throw accessError("Membership status has changed", 409);
    }

    if (membership.application) {
      await JobApplication.updateOne(
        {
          _id: membership.application,
          applicant: membership.user,
          workspace: workspace._id,
        },
        {
          $set: {
            workspace: null,
          },
        },
      );
    }

    return membership;
  });
};

// OWNER REVIEWS LEAVE REQUEST
const reviewLeave = async (req, res) => {
  try {
    const { userId } = req.params;

    validateId(userId, "user ID");

    const decision = req.body.decision || req.body.status;

    if (["approve", "approved"].includes(decision)) {
      const membership = await releaseMember(
        req.workspace._id,
        userId,
        "left",
        ["leave_requested"],
        req.user._id,
      );

      return res.json({
        success: true,
        message: "Leave request approved",
        membership,
      });
    }

    if (["reject", "rejected"].includes(decision)) {
      const membership = await withWorkspaceLock(
        req.workspace._id,
        async () => {
          const workspace = await Workspace.findOne({
            _id: req.workspace._id,
            owner: req.user._id,
            status: "active",
          });

          if (!workspace) {
            throw accessError("Workspace unavailable", 409);
          }

          await assertWorkspaceCompany(workspace);

          const updated = await WorkspaceMember.findOneAndUpdate(
            {
              workspace: workspace._id,
              user: userId,
              status: "leave_requested",
            },
            {
              $set: {
                status: "active",
                leaveReason: "",
                leaveRequestedAt: null,
              },
            },
            {
              returnDocument: "after",
            },
          );

          if (!updated) {
            throw accessError("Leave request not found", 404);
          }

          return updated;
        },
      );

      return res.json({
        success: true,
        message: "Leave request rejected",
        membership,
      });
    }

    throw accessError("Invalid leave decision", 400);
  } catch (error) {
    return fail(res, error, "Unable to review leave request");
  }
};

// OWNER REMOVES MEMBER
const removeMember = async (req, res) => {
  try {
    validateId(req.params.userId, "user ID");

    const membership = await releaseMember(
      req.workspace._id,
      req.params.userId,
      "removed",
      ["active", "leave_requested"],
      req.user._id,
    );

    return res.json({
      success: true,
      message: "Member removed",
      membership,
    });
  } catch (error) {
    return fail(res, error, "Unable to remove member");
  }
};

// ADD ACCEPTED APPLICANT TO EXISTING WORKSPACE
const addMember = async (req, res) => {
  try {
    const { applicationId } = req.body || {};

    validateId(applicationId, "application ID");

    const membership = await withWorkspaceLock(req.workspace._id, async () => {
      const workspace = await Workspace.findOne({
        _id: req.workspace._id,
        owner: req.user._id,
        status: "active",
      });

      if (!workspace) {
        throw accessError("Active workspace not found", 404);
      }

      const company = await assertWorkspaceCompany(workspace);

      const [application] = await getEligibleApplications(company, [
        applicationId,
      ]);

      const existingMember = await WorkspaceMember.findOne({
        workspace: workspace._id,
        user: application.applicant,
      });

      if (
        existingMember &&
        (
          !["left", "removed"].includes(existingMember.status) ||
          existingMember.membershipLocked ||
          existingMember.role === "owner"
        )
      ) {
        throw accessError(
          "This applicant already has an active or unavailable membership",
          409,
        );
      }

      // Reserve the accepted application before granting access.
      const reserved = await JobApplication.updateOne(
        {
          _id: application._id,
          company: company._id,
          status: "accepted",
          workspace: null,
        },
        {
          $set: {
            workspace: workspace._id,
          },
        },
      );

      if (reserved.modifiedCount !== 1) {
        throw accessError("Applicant availability has changed", 409);
      }

      const membershipId = existingMember?._id || new mongoose.Types.ObjectId();

      try {
        await assertWorkspaceCompany(workspace);

        if (existingMember) {
          const reactivated = await WorkspaceMember.findOneAndUpdate(
            {
              _id: membershipId,
              workspace: workspace._id,
              user: application.applicant,
              status: { $in: ["left", "removed"] },
              membershipLocked: false,
              role: { $ne: "owner" },
            },
            {
              $set: {
                application: application._id,
                role: "member",
                status: "active",
                membershipLocked: true,
                joinedAt: new Date(),
                leftAt: null,
                leaveReason: "",
                leaveRequestedAt: null,
              },
            },
            {
              returnDocument: "after",
              runValidators: true,
            },
          );

          if (!reactivated) {
            throw accessError(
              "Membership availability has changed",
              409,
            );
          }

          return reactivated;
        }

        const member = await WorkspaceMember.create({
          _id: membershipId,
          workspace: workspace._id,
          user: application.applicant,
          application: application._id,
          role: "member",
          status: "active",
          membershipLocked: true,
          joinedAt: new Date(),
        });

        return member;
      } catch (error) {
        // Check whether membership creation actually committed
        // before releasing the application reservation.
        try {
          const committed = await WorkspaceMember.findById(membershipId);

          if (
            committed &&
            committed.status === "active" &&
            committed.membershipLocked &&
            sameId(committed.workspace, workspace._id) &&
            sameId(committed.user, application.applicant) &&
            sameId(committed.application, application._id)
          ) {
            return committed;
          }

          await JobApplication.updateOne(
            {
              _id: application._id,
              workspace: workspace._id,
            },
            {
              $set: {
                workspace: null,
              },
            },
          );
        } catch (rollbackError) {
          console.error(
            "MEMBER ENROLLMENT RECOVERY FAILED:",
            application._id,
            rollbackError,
          );

          throw accessError(
            "Enrollment interrupted. Contact the administrator.",
            500,
          );
        }

        throw error;
      }
    });

    return res.status(201).json({
      success: true,
      message: "Applicant added to workspace successfully",
      membership,
    });
  } catch (error) {
    return fail(res, error, "Unable to add workspace member");
  }
};
// ADMIN MEMBER LIST
const getAdminMembers = async (req, res) => {
  try {
    validateId(req.params.id, "workspace ID");

    const exists = await Workspace.exists({
      _id: req.params.id,
    });

    if (!exists) {
      throw accessError("Workspace not found", 404);
    }

    const members = await populateMember(
      WorkspaceMember.find({
        workspace: req.params.id,
      }).sort({
        joinedAt: 1,
      }),
    );

    return res.json({
      success: true,
      members,
    });
  } catch (error) {
    return fail(res, error, "Unable to load workspace members");
  }
};

// ADMIN REMOVES MEMBER
const adminRemoveMember = async (req, res) => {
  try {
    validateId(req.params.id, "workspace ID");

    validateId(req.params.userId, "user ID");

    const membership = await releaseMember(
      req.params.id,
      req.params.userId,
      "removed",
      ["active", "leave_requested"],
    );

    return res.json({
      success: true,
      message: "Member removed by administrator",
      membership,
    });
  } catch (error) {
    return fail(res, error, "Unable to remove workspace member");
  }
};

// COMPLETE CLOSED WORKSPACE CLEANUP
const cleanupClosedWorkspace = async (workspaceId) => {
  await WorkspaceMember.updateMany(
    {
      workspace: workspaceId,
      status: {
        $in: ["active", "leave_requested"],
      },
    },
    {
      $set: {
        status: "removed",
        membershipLocked: false,
        leftAt: new Date(),
      },
    },
  );

  await WorkspaceMember.updateMany(
    {
      workspace: workspaceId,
      role: "leader",
    },
    {
      $set: {
        role: "member",
      },
    },
  );

  // Release slot only after membership cleanup.
  await Workspace.updateOne(
    {
      _id: workspaceId,
      status: "closed",
    },
    {
      $set: {
        occupiesSlot: false,
      },
    },
  );
};

// ADMIN WORKSPACE STATUS
const updateWorkspaceStatus = async (req, res) => {
  try {
    validateId(req.params.id, "workspace ID");

    const { status } = req.body;

    if (!["active", "suspended", "closed"].includes(status)) {
      throw accessError("Invalid workspace status", 400);
    }

    await withWorkspaceLock(req.params.id, async () => {
      const workspace = await Workspace.findById(req.params.id);

      if (!workspace) {
        throw accessError("Workspace not found", 404);
      }

      // Retry interrupted closure cleanup.
      if (workspace.status === "closed" && status === "closed") {
        await cleanupClosedWorkspace(workspace._id);

        return;
      }

      const transitions = {
        active: ["suspended", "closed"],
        suspended: ["active", "closed"],
      };

      if (!transitions[workspace.status]?.includes(status)) {
        throw accessError("Invalid workspace status transition", 400);
      }

      if (status === "active") {
        await assertWorkspaceCompany(workspace);
      }

      const changes = {
        status,
        reviewedBy: req.user._id,
        reviewedAt: new Date(),
      };

      if (status === "closed") {
        changes.teamLeader = workspace.owner;
      }

      // Disable workspace access first.
      const updated = await Workspace.findOneAndUpdate(
        {
          _id: workspace._id,
          status: workspace.status,
        },
        {
          $set: changes,
        },
        {
          returnDocument: "after",
          runValidators: true,
        },
      );

      if (!updated) {
        throw accessError("Workspace status has changed", 409);
      }

      if (status === "closed") {
        await cleanupClosedWorkspace(workspace._id);
      }
    });

    return res.json({
      success: true,
      message: `Workspace ${status}`,
      workspace: await populateWorkspace(Workspace.findById(req.params.id)),
    });
  } catch (error) {
    return fail(res, error, "Unable to update workspace status");
  }
};

module.exports = {
  requestWorkspace,
  getMyWorkspaces,
  getWorkspace,
  getWorkspaceById: getWorkspace,
  getAdminWorkspaces,
  reviewWorkspace,
  appointLeader,
  requestLeave,
  reviewLeave,
  removeMember,
  addMember,
  getAdminMembers,
  adminRemoveMember,
  updateWorkspaceStatus,
};
