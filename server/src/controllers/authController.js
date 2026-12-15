import User from "../models/User.js";
import { generateToken } from "../utils/jwt.js";
import { env } from "../config/env.js";

// Cookie settings shared by login and logout.
const getCookieOptions = () => ({
  httpOnly: true,
  secure: env.COOKIE_SECURE,
  sameSite: env.COOKIE_SECURE ? "none" : "lax",
  path: "/",
});

// Send the JWT as an HTTP-only cookie.
const sendTokenCookie = (res, userId) => {
  const token = generateToken(userId);

  res.cookie("token", token, getCookieOptions());

  return token;
};

// Register a new regular user.
export const register = async (req, res) => {
  try {
    const { firstName, lastName, email, password } = req.body || {};

    const user = await User.create({
      firstName,
      lastName,
      email: typeof email === "string" ? email.trim().toLowerCase() : email,
      password,
      // Never accept role or status from public registration.
      role: "user",
      status: "active",
    });

    sendTokenCookie(res, user._id);

    return res.status(201).json({
      success: true,
      message: "Account created successfully.",
      data: {
        user: {
          _id: user._id,
          firstName: user.firstName,
          lastName: user.lastName,
          email: user.email,
          role: user.role,
          status: user.status,
          createdAt: user.createdAt,
          updatedAt: user.updatedAt,
        },
      },
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "An account with this email address already exists.",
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
      message: "Unable to create your account.",
    });
  }
};

// Authenticate an existing user.
export const login = async (req, res) => {
  try {
    const { email, password } = req.body || {};

    if (
      typeof email !== "string" ||
      typeof password !== "string" ||
      !email.trim() ||
      !password
    ) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required.",
      });
    }

    const user = await User.findOne({
      email: email.trim().toLowerCase(),
    }).select("+password");

    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    if (user.status !== "active") {
      return res.status(403).json({
        success: false,
        message: "Your account is not active.",
      });
    }

    sendTokenCookie(res, user._id);

    return res.status(200).json({
      success: true,
      message: "Login successful.",
      data: {
        user: {
          _id: user._id,
          firstName: user.firstName,
          lastName: user.lastName,
          email: user.email,
          role: user.role,
          status: user.status,
          createdAt: user.createdAt,
          updatedAt: user.updatedAt,
        },
      },
    });
  } catch {
    return res.status(500).json({
      success: false,
      message: "Unable to log in. Please try again.",
    });
  }
};

// Authenticate using the HTTP Basic Authentication scheme.
export const basicLogin = async (req, res) => {
  try {
    const authorization = req.get("authorization");

    if (!authorization?.startsWith("Basic ")) {
      return res.status(401).json({
        success: false,
        message: "Basic authentication credentials are required.",
      });
    }

    const encodedCredentials = authorization.slice(6).trim();

    // Reject malformed Base64 input.
    if (
      !encodedCredentials ||
      !/^[A-Za-z0-9+/]+={0,2}$/.test(encodedCredentials)
    ) {
      return res.status(401).json({
        success: false,
        message: "Invalid authentication credentials.",
      });
    }

    const credentials = Buffer.from(encodedCredentials, "base64").toString(
      "utf8",
    );

    // The first colon separates the email from the password.
    // This allows passwords themselves to contain colons.
    const separatorIndex = credentials.indexOf(":");

    if (separatorIndex <= 0) {
      return res.status(401).json({
        success: false,
        message: "Invalid authentication credentials.",
      });
    }

    const email = credentials.slice(0, separatorIndex).trim().toLowerCase();
    const password = credentials.slice(separatorIndex + 1);

    if (!email || !password) {
      return res.status(401).json({
        success: false,
        message: "Invalid authentication credentials.",
      });
    }

    const user = await User.findOne({ email }).select("+password");

    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    if (user.status !== "active") {
      return res.status(403).json({
        success: false,
        message: "Your account is not active.",
      });
    }

    sendTokenCookie(res, user._id);

    return res.status(200).json({
      success: true,
      message: "Basic authentication successful.",
      data: {
        user: {
          _id: user._id,
          firstName: user.firstName,
          lastName: user.lastName,
          email: user.email,
          role: user.role,
          status: user.status,
          createdAt: user.createdAt,
          updatedAt: user.updatedAt,
        },
      },
    });
  } catch {
    return res.status(500).json({
      success: false,
      message: "Unable to authenticate. Please try again.",
    });
  }
};

// Log out by clearing the authentication cookie.
export const logout = (req, res) => {
  res.clearCookie("token", getCookieOptions());

  return res.status(200).json({
    success: true,
    message: "Logout successful.",
  });
};

// Return the currently authenticated user.
export const getMe = (req, res) => {
  return res.status(200).json({
    success: true,
    data: {
      user: req.user,
    },
  });
};
