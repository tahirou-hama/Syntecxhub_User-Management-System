import mongoose from "mongoose";
import User from "../models/User.js";

const getSafeUser = (user) => ({
  _id: user._id,
  firstName: user.firstName,
  lastName: user.lastName,
  email: user.email,
  role: user.role,
  status: user.status,
  createdAt: user.createdAt,
  updatedAt: user.updatedAt,
});

// Create a new user.
export const createUser = async (req, res) => {
  try {
    const user = await User.create(req.body);

    return res.status(201).json({
      success: true,
      message: "User created successfully.",
      data: {
        user: getSafeUser(user),
      },
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "A user with this email address already exists.",
      });
    }

    if (error.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        message: "User validation failed.",
        errors: Object.values(error.errors).map((item) => item.message),
      });
    }

    return res.status(500).json({
      success: false,
      message: "Unable to create user.",
    });
  }
};

// Retrieve users with search, filtering, sorting, and pagination.
export const getUsers = async (req, res) => {
  try {
    const {
      search = "",
      role,
      status,
      page = "1",
      limit = "20",
      sortBy = "createdAt",
      order = "desc",
    } = req.query;

    // Validate pagination parameters.
    const pageNumber = Number(page);
    const limitNumber = Number(limit);

    if (
      !/^\d+$/.test(String(page)) ||
      !Number.isSafeInteger(pageNumber) ||
      pageNumber < 1 ||
      pageNumber > 1000000
    ) {
      return res.status(400).json({
        success: false,
        message: "Page must be a positive integer not exceeding 1000000.",
      });
    }

    if (
      !/^\d+$/.test(String(limit)) ||
      !Number.isSafeInteger(limitNumber) ||
      limitNumber < 1
    ) {
      return res.status(400).json({
        success: false,
        message: "Limit must be a positive integer.",
      });
    }

    // Restrict page size to a maximum of 100.
    const pageSize = Math.min(limitNumber, 100);

    // Validate search input.
    if (typeof search !== "string" || search.trim().length > 100) {
      return res.status(400).json({
        success: false,
        message: "Search must not exceed 100 characters.",
      });
    }

    // Validate role and status filters.
    if (role && !["user", "admin"].includes(role)) {
      return res.status(400).json({
        success: false,
        message: "Role must be either user or admin.",
      });
    }

    if (status && !["active", "inactive", "suspended"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid account status filter.",
      });
    }

    // Restrict sorting to approved fields.
    const allowedSortFields = [
      "createdAt",
      "firstName",
      "lastName",
      "email",
      "role",
      "status",
    ];

    if (!allowedSortFields.includes(sortBy)) {
      return res.status(400).json({
        success: false,
        message: "Invalid sorting field.",
      });
    }

    if (!["asc", "desc"].includes(order)) {
      return res.status(400).json({
        success: false,
        message: "Sort order must be asc or desc.",
      });
    }

    // Build MongoDB filters.
    const filter = {};

    if (role) {
      filter.role = role;
    }

    if (status) {
      filter.status = status;
    }

    if (search.trim()) {
      // Escape regular expression characters supplied by users.
      const escapedSearch = search
        .trim()
        .replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

      const searchRegex = new RegExp(escapedSearch, "i");

      filter.$or = [
        { firstName: searchRegex },
        { lastName: searchRegex },
        { email: searchRegex },
      ];
    }

    // Apply sorting and pagination in MongoDB.
    const skip = (pageNumber - 1) * pageSize;

    const sortDirection = order === "asc" ? 1 : -1;

    const sortOptions = {
      [sortBy]: sortDirection,
      _id: sortDirection,
    };

    const [users, totalUsers] = await Promise.all([
      User.find(filter).sort(sortOptions).skip(skip).limit(pageSize),

      User.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      data: {
        users: users.map(getSafeUser),
        pagination: {
          totalUsers,
          currentPage: pageNumber,
          totalPages: Math.ceil(totalUsers / pageSize),
          pageSize,
        },
        filters: {
          search: search.trim(),
          role: role || null,
          status: status || null,
        },
        sorting: {
          sortBy,
          order,
        },
      },
    });
  } catch {
    return res.status(500).json({
      success: false,
      message: "Unable to retrieve users.",
    });
  }
};

// Retrieve one user by MongoDB ID.
export const getUserById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID.",
      });
    }

    const user = await User.findById(id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    return res.status(200).json({
      success: true,
      data: {
        user: getSafeUser(user),
      },
    });
  } catch {
    return res.status(500).json({
      success: false,
      message: "Unable to retrieve user.",
    });
  }
};

// Update an existing user.
export const updateUser = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID.",
      });
    }

    const user = await User.findById(id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    // Prevent administrators from removing their own access.
    const isUpdatingOwnAccount =
      user._id.toString() === req.user._id.toString();

    if (
      isUpdatingOwnAccount &&
      ((req.body.role && req.body.role !== "admin") ||
        (req.body.status && req.body.status !== "active"))
    ) {
      return res.status(403).json({
        success: false,
        message: "You cannot remove your own administrator access.",
      });
    }
    Object.assign(user, req.body);

    // save() runs Mongoose validation and the password hashing hook.
    await user.save();

    return res.status(200).json({
      success: true,
      message: "User updated successfully.",
      data: {
        user: getSafeUser(user),
      },
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "A user with this email address already exists.",
      });
    }

    if (error.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        message: "User validation failed.",
        errors: Object.values(error.errors).map((item) => item.message),
      });
    }

    return res.status(500).json({
      success: false,
      message: "Unable to update user.",
    });
  }
};

// Delete an existing user.
export const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID.",
      });
    }

    // Prevent administrators from deleting their own account.
    if (id === req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "You cannot delete your own administrator account.",
      });
    }

    const user = await User.findByIdAndDelete(id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "User deleted successfully.",
    });
  } catch {
    return res.status(500).json({
      success: false,
      message: "Unable to delete user.",
    });
  }
};
