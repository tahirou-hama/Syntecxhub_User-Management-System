import { before, after, beforeEach, describe, it } from "node:test";

import assert from "node:assert/strict";
import express from "express";
import mongoose from "mongoose";
import jwt from "jsonwebtoken";
import request from "supertest";
import { MongoMemoryServer } from "mongodb-memory-server";

import app from "../src/app.js";
import User from "../src/models/User.js";
import { env } from "../src/config/env.js";
import { protect, authorize } from "../src/middleware/authMiddleware.js";
import { generateToken } from "../src/utils/jwt.js";

let mongoServer;

// Separate application to test role-based authorization.
const authorizationApp = express();

authorizationApp.get("/admin", protect, authorize("admin"), (req, res) => {
  res.status(200).json({
    success: true,
    message: "Admin access granted.",
  });
});

before(async () => {
  mongoServer = await MongoMemoryServer.create();

  await mongoose.connect(mongoServer.getUri());

  await User.syncIndexes();
});

after(async () => {
  await mongoose.disconnect();

  if (mongoServer) {
    await mongoServer.stop();
  }
});

beforeEach(async () => {
  await User.deleteMany({});
});

const validUser = {
  firstName: "John",
  lastName: "Tester",
  email: "john@example.com",
  password: "SecurePass123!",
};

const createBasicHeader = (email, password) => {
  const credentials = Buffer.from(`${email}:${password}`, "utf8").toString(
    "base64",
  );

  return `Basic ${credentials}`;
};

describe("Authentication API", () => {
  describe("POST /api/auth/register", () => {
    it("should register a new user successfully", async () => {
      const response = await request(app)
        .post("/api/auth/register")
        .send(validUser);

      assert.equal(response.status, 201);
      assert.equal(response.body.success, true);
      assert.equal(response.body.data.user.email, validUser.email);
      assert.equal(response.body.data.user.role, "user");
      assert.equal(response.body.data.user.status, "active");

      assert.ok(
        response.headers["set-cookie"]?.some((cookie) =>
          cookie.includes("HttpOnly"),
        ),
      );
    });

    it("should never expose the password hash in registration response", async () => {
      const response = await request(app)
        .post("/api/auth/register")
        .send(validUser);

      assert.equal(response.status, 201);
      assert.equal(Object.hasOwn(response.body.data.user, "password"), false);
    });

    it("should not allow public registration as an administrator", async () => {
      const response = await request(app)
        .post("/api/auth/register")
        .send({
          ...validUser,
          role: "admin",
          status: "suspended",
        });

      assert.equal(response.status, 201);
      assert.equal(response.body.data.user.role, "user");
      assert.equal(response.body.data.user.status, "active");
    });

    it("should reject duplicate email addresses", async () => {
      await User.create(validUser);

      const response = await request(app)
        .post("/api/auth/register")
        .send(validUser);

      assert.equal(response.status, 409);
      assert.equal(response.body.success, false);
    });

    it("should reject invalid registration data", async () => {
      const response = await request(app).post("/api/auth/register").send({
        firstName: "J",
        lastName: "Tester",
        email: "invalid-email",
        password: "short",
      });

      assert.equal(response.status, 400);
      assert.equal(response.body.success, false);
    });
  });

  describe("POST /api/auth/login", () => {
    beforeEach(async () => {
      await User.create(validUser);
    });

    it("should authenticate a user with valid credentials", async () => {
      const response = await request(app).post("/api/auth/login").send({
        email: validUser.email,
        password: validUser.password,
      });

      assert.equal(response.status, 200);
      assert.equal(response.body.success, true);
      assert.equal(response.body.data.user.email, validUser.email);
      assert.equal(Object.hasOwn(response.body.data.user, "password"), false);

      assert.ok(response.headers["set-cookie"]);
    });

    it("should reject an incorrect password", async () => {
      const response = await request(app).post("/api/auth/login").send({
        email: validUser.email,
        password: "WrongPassword123!",
      });

      assert.equal(response.status, 401);
    });

    it("should reject an unknown email address", async () => {
      const response = await request(app).post("/api/auth/login").send({
        email: "unknown@example.com",
        password: validUser.password,
      });

      assert.equal(response.status, 401);
    });

    it("should reject missing login credentials", async () => {
      const response = await request(app).post("/api/auth/login").send({});

      assert.equal(response.status, 400);
    });

    it("should reject login for suspended accounts", async () => {
      await User.updateOne({ email: validUser.email }, { status: "suspended" });

      const response = await request(app).post("/api/auth/login").send({
        email: validUser.email,
        password: validUser.password,
      });

      assert.equal(response.status, 403);
    });
  });

  describe("POST /api/auth/basic-login", () => {
    it("should authenticate a user using valid Basic credentials", async () => {
      await User.create(validUser);

      const response = await request(app)
        .post("/api/auth/basic-login")
        .set(
          "Authorization",
          createBasicHeader(validUser.email, validUser.password),
        );

      assert.equal(response.status, 200);
      assert.equal(response.body.success, true);
      assert.equal(response.body.data.user.email, validUser.email);
      assert.equal(Object.hasOwn(response.body.data.user, "password"), false);

      assert.ok(
        response.headers["set-cookie"]?.some((cookie) =>
          cookie.includes("HttpOnly"),
        ),
      );
    });

    it("should reject requests without Basic credentials", async () => {
      const response = await request(app).post("/api/auth/basic-login");

      assert.equal(response.status, 401);
    });

    it("should reject malformed Basic credentials", async () => {
      const response = await request(app)
        .post("/api/auth/basic-login")
        .set("Authorization", "Basic !!!");

      assert.equal(response.status, 401);
    });

    it("should reject incorrect Basic credentials", async () => {
      await User.create(validUser);

      const response = await request(app)
        .post("/api/auth/basic-login")
        .set(
          "Authorization",
          createBasicHeader(validUser.email, "WrongPassword123!"),
        );

      assert.equal(response.status, 401);
    });

    it("should reject Basic authentication for inactive accounts", async () => {
      await User.create({
        ...validUser,
        status: "inactive",
      });

      const response = await request(app)
        .post("/api/auth/basic-login")
        .set(
          "Authorization",
          createBasicHeader(validUser.email, validUser.password),
        );

      assert.equal(response.status, 403);
    });

    it("should support passwords containing colons", async () => {
      const passwordWithColon = "Secure:Pass123!";

      await User.create({
        ...validUser,
        password: passwordWithColon,
      });

      const response = await request(app)
        .post("/api/auth/basic-login")
        .set(
          "Authorization",
          createBasicHeader(validUser.email, passwordWithColon),
        );

      assert.equal(response.status, 200);
      assert.equal(response.body.success, true);
    });
  });

  describe("GET /api/auth/me", () => {
    it("should reject requests without an authentication token", async () => {
      const response = await request(app).get("/api/auth/me");

      assert.equal(response.status, 401);
    });

    it("should return the authenticated user using a cookie", async () => {
      const user = await User.create(validUser);
      const agent = request.agent(app);

      const loginResponse = await agent.post("/api/auth/login").send({
        email: validUser.email,
        password: validUser.password,
      });

      assert.equal(loginResponse.status, 200);

      const response = await agent.get("/api/auth/me");

      assert.equal(response.status, 200);
      assert.equal(response.body.success, true);
      assert.equal(response.body.data.user.email, user.email);
    });

    it("should accept a valid Bearer token", async () => {
      const user = await User.create(validUser);
      const token = generateToken(user._id);

      const response = await request(app)
        .get("/api/auth/me")
        .set("Authorization", `Bearer ${token}`);

      assert.equal(response.status, 200);
      assert.equal(response.body.data.user.email, validUser.email);
    });

    it("should reject an invalid token", async () => {
      const response = await request(app)
        .get("/api/auth/me")
        .set("Authorization", "Bearer invalid.token.value");

      assert.equal(response.status, 401);
    });

    it("should reject an expired token", async () => {
      const user = await User.create(validUser);

      const expiredToken = jwt.sign({}, env.JWT_SECRET, {
        subject: String(user._id),
        expiresIn: -1,
        algorithm: "HS256",
      });

      const response = await request(app)
        .get("/api/auth/me")
        .set("Authorization", `Bearer ${expiredToken}`);

      assert.equal(response.status, 401);
    });

    it("should reject authentication for inactive accounts", async () => {
      const user = await User.create({
        ...validUser,
        status: "inactive",
      });

      const token = generateToken(user._id);

      const response = await request(app)
        .get("/api/auth/me")
        .set("Authorization", `Bearer ${token}`);

      assert.equal(response.status, 403);
    });

    it("should reject tokens belonging to deleted users", async () => {
      const user = await User.create(validUser);
      const token = generateToken(user._id);

      await User.deleteOne({ _id: user._id });

      const response = await request(app)
        .get("/api/auth/me")
        .set("Authorization", `Bearer ${token}`);

      assert.equal(response.status, 401);
    });
  });

  describe("POST /api/auth/logout", () => {
    it("should clear the authentication cookie", async () => {
      await User.create(validUser);
      const agent = request.agent(app);

      const loginResponse = await agent.post("/api/auth/login").send({
        email: validUser.email,
        password: validUser.password,
      });

      assert.equal(loginResponse.status, 200);

      const logoutResponse = await agent.post("/api/auth/logout");

      assert.equal(logoutResponse.status, 200);
      assert.equal(logoutResponse.body.success, true);

      const meResponse = await agent.get("/api/auth/me");

      assert.equal(meResponse.status, 401);
    });
  });

  describe("Role-based authorization", () => {
    it("should deny regular users access to admin routes", async () => {
      const user = await User.create(validUser);
      const token = generateToken(user._id);

      const response = await request(authorizationApp)
        .get("/admin")
        .set("Authorization", `Bearer ${token}`);

      assert.equal(response.status, 403);
    });

    it("should allow administrators to access admin routes", async () => {
      const admin = await User.create({
        ...validUser,
        email: "admin@example.com",
        role: "admin",
      });

      const token = generateToken(admin._id);

      const response = await request(authorizationApp)
        .get("/admin")
        .set("Authorization", `Bearer ${token}`);

      assert.equal(response.status, 200);
      assert.equal(response.body.success, true);
    });
  });
});
