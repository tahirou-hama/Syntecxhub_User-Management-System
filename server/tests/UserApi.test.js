import { before, after, beforeEach, describe, it } from "node:test";

import assert from "node:assert/strict";
import mongoose from "mongoose";
import request from "supertest";
import { MongoMemoryServer } from "mongodb-memory-server";

import app from "../src/app.js";
import User from "../src/models/User.js";
import { generateToken } from "../src/utils/jwt.js";

let mongoServer;
let adminToken;

const validUser = {
  firstName: "Jane",
  lastName: "Tester",
  email: "jane@example.com",
  password: "SecurePass123!",
};

const adminRequest = (requestBuilder) => {
  return requestBuilder.set("Cookie", `token=${adminToken}`);
};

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

  const admin = await User.create({
    firstName: "System",
    lastName: "Administrator",
    email: "admin@example.com",
    password: "AdminPassword123!",
    role: "admin",
  });

  adminToken = generateToken(admin._id);
});

describe("User Management API", () => {
  describe("Authorization", () => {
    it("should reject requests without authentication", async () => {
      const response = await request(app).get("/api/users");

      assert.equal(response.status, 401);
      assert.equal(response.body.success, false);
    });

    it("should deny regular users access to user management", async () => {
      const regularUser = await User.create({
        ...validUser,
        email: "regular@example.com",
      });

      const regularToken = generateToken(regularUser._id);

      const response = await request(app)
        .get("/api/users")
        .set("Cookie", `token=${regularToken}`);

      assert.equal(response.status, 403);
      assert.equal(response.body.success, false);
    });
  });

  describe("POST /api/users", () => {
    it("should create a user successfully", async () => {
      const response = await adminRequest(request(app).post("/api/users")).send(
        validUser,
      );

      assert.equal(response.status, 201);
      assert.equal(response.body.success, true);
      assert.equal(response.body.data.user.email, validUser.email);
      assert.equal(response.body.data.user.role, "user");
      assert.equal(response.body.data.user.status, "active");
    });

    it("should never expose a user's password hash", async () => {
      const response = await adminRequest(request(app).post("/api/users")).send(
        validUser,
      );

      assert.equal(response.status, 201);

      assert.equal(Object.hasOwn(response.body.data.user, "password"), false);
    });

    it("should allow administrators to assign roles and statuses", async () => {
      const response = await adminRequest(request(app).post("/api/users")).send(
        {
          ...validUser,
          role: "admin",
          status: "inactive",
        },
      );

      assert.equal(response.status, 201);
      assert.equal(response.body.data.user.role, "admin");
      assert.equal(response.body.data.user.status, "inactive");
    });

    it("should reject missing required fields", async () => {
      const response = await adminRequest(request(app).post("/api/users")).send(
        {
          firstName: "Jane",
          email: "incomplete@example.com",
        },
      );

      assert.equal(response.status, 400);
      assert.equal(response.body.success, false);
      assert.ok(Array.isArray(response.body.errors));
    });

    it("should reject invalid roles", async () => {
      const response = await adminRequest(request(app).post("/api/users")).send(
        {
          ...validUser,
          role: "superadmin",
        },
      );

      assert.equal(response.status, 400);
    });

    it("should reject invalid account statuses", async () => {
      const response = await adminRequest(request(app).post("/api/users")).send(
        {
          ...validUser,
          status: "deleted",
        },
      );

      assert.equal(response.status, 400);
    });

    it("should reject unexpected request fields", async () => {
      const response = await adminRequest(request(app).post("/api/users")).send(
        {
          ...validUser,
          isVerified: true,
        },
      );

      assert.equal(response.status, 400);
    });

    it("should reject duplicate email addresses", async () => {
      await User.create(validUser);

      const response = await adminRequest(request(app).post("/api/users")).send(
        {
          ...validUser,
          firstName: "Another",
        },
      );

      assert.equal(response.status, 409);
    });
  });

  describe("GET /api/users", () => {
    it("should retrieve users with pagination metadata", async () => {
      await User.create([
        {
          ...validUser,
          email: "user1@example.com",
        },
        {
          ...validUser,
          email: "user2@example.com",
        },
        {
          ...validUser,
          email: "user3@example.com",
        },
      ]);

      const response = await adminRequest(
        request(app).get("/api/users?page=1&limit=2"),
      );

      assert.equal(response.status, 200);
      assert.equal(response.body.success, true);
      assert.equal(response.body.data.users.length, 2);

      assert.equal(response.body.data.pagination.totalUsers, 4);

      assert.equal(response.body.data.pagination.currentPage, 1);

      assert.equal(response.body.data.pagination.totalPages, 2);

      assert.equal(response.body.data.pagination.pageSize, 2);
    });

    it("should cap the requested page size at 100", async () => {
      const response = await adminRequest(
        request(app).get("/api/users?limit=500"),
      );

      assert.equal(response.status, 200);
      assert.equal(response.body.data.pagination.pageSize, 100);
    });

    it("should never include password hashes in the user list", async () => {
      await User.create(validUser);

      const response = await adminRequest(request(app).get("/api/users"));

      assert.equal(response.status, 200);

      for (const user of response.body.data.users) {
        assert.equal(Object.hasOwn(user, "password"), false);
      }
    });
  });

  it("should search users by first name", async () => {
    await User.create([
      {
        ...validUser,
        firstName: "Jonathan",
        email: "jonathan@example.com",
      },
      {
        ...validUser,
        firstName: "Alice",
        email: "alice@example.com",
      },
    ]);

    const response = await adminRequest(
      request(app).get("/api/users?search=jonathan"),
    );

    assert.equal(response.status, 200);
    assert.equal(response.body.data.users.length, 1);
    assert.equal(response.body.data.users[0].firstName, "Jonathan");
    assert.equal(response.body.data.pagination.totalUsers, 1);
  });

  it("should search users by last name", async () => {
    await User.create([
      {
        ...validUser,
        lastName: "Johnson",
        email: "johnson@example.com",
      },
      {
        ...validUser,
        lastName: "Smith",
        email: "smith@example.com",
      },
    ]);

    const response = await adminRequest(
      request(app).get("/api/users?search=johnson"),
    );

    assert.equal(response.status, 200);
    assert.equal(response.body.data.users.length, 1);
    assert.equal(response.body.data.users[0].lastName, "Johnson");
  });

  it("should search users by email address", async () => {
    await User.create([
      {
        ...validUser,
        email: "contact@example.com",
      },
      {
        ...validUser,
        email: "another@example.com",
      },
    ]);

    const response = await adminRequest(
      request(app).get("/api/users?search=contact"),
    );

    assert.equal(response.status, 200);
    assert.equal(response.body.data.users.length, 1);
    assert.equal(response.body.data.users[0].email, "contact@example.com");
  });

  it("should perform case-insensitive searches", async () => {
    await User.create({
      ...validUser,
      firstName: "Jonathan",
      email: "jonathan@example.com",
    });

    const response = await adminRequest(
      request(app).get("/api/users?search=JONATHAN"),
    );

    assert.equal(response.status, 200);
    assert.equal(response.body.data.users.length, 1);
  });

  it("should filter users by role", async () => {
    await User.create([
      {
        ...validUser,
        email: "regular@example.com",
        role: "user",
      },
      {
        ...validUser,
        email: "administrator@example.com",
        role: "admin",
      },
    ]);

    const response = await adminRequest(
      request(app).get("/api/users?role=user"),
    );

    assert.equal(response.status, 200);

    assert.ok(response.body.data.users.every((user) => user.role === "user"));

    assert.equal(response.body.data.pagination.totalUsers, 1);
  });

  it("should filter users by account status", async () => {
    await User.create([
      {
        ...validUser,
        email: "active@example.com",
        status: "active",
      },
      {
        ...validUser,
        email: "inactive@example.com",
        status: "inactive",
      },
      {
        ...validUser,
        email: "suspended@example.com",
        status: "suspended",
      },
    ]);

    const response = await adminRequest(
      request(app).get("/api/users?status=suspended"),
    );

    assert.equal(response.status, 200);

    assert.ok(
      response.body.data.users.every((user) => user.status === "suspended"),
    );

    assert.equal(response.body.data.pagination.totalUsers, 1);
  });

  it("should combine search, role, and status filters", async () => {
    await User.create([
      {
        ...validUser,
        firstName: "Jane",
        email: "jane.active@example.com",
        role: "user",
        status: "active",
      },
      {
        ...validUser,
        firstName: "Jane",
        email: "jane.inactive@example.com",
        role: "user",
        status: "inactive",
      },
      {
        ...validUser,
        firstName: "Jane",
        email: "jane.admin@example.com",
        role: "admin",
        status: "active",
      },
      {
        ...validUser,
        firstName: "Alice",
        email: "alice@example.com",
        role: "user",
        status: "active",
      },
    ]);

    const response = await adminRequest(
      request(app).get("/api/users?search=jane&role=user&status=active"),
    );

    assert.equal(response.status, 200);
    assert.equal(response.body.data.users.length, 1);

    assert.equal(response.body.data.users[0].email, "jane.active@example.com");

    assert.equal(response.body.data.pagination.totalUsers, 1);
  });

  it("should sort users by first name in ascending order", async () => {
    await User.create([
      {
        ...validUser,
        firstName: "Charlie",
        email: "charlie@example.com",
      },
      {
        ...validUser,
        firstName: "Alice",
        email: "alice@example.com",
      },
      {
        ...validUser,
        firstName: "Bob",
        email: "bob@example.com",
      },
    ]);

    const response = await adminRequest(
      request(app).get("/api/users?sortBy=firstName&order=asc"),
    );

    assert.equal(response.status, 200);

    const names = response.body.data.users.map((user) => user.firstName);

    assert.deepEqual(names, ["Alice", "Bob", "Charlie", "System"]);
  });

  it("should sort users by email in descending order", async () => {
    await User.create([
      {
        ...validUser,
        email: "alice@example.com",
      },
      {
        ...validUser,
        email: "charlie@example.com",
      },
      {
        ...validUser,
        email: "bob@example.com",
      },
    ]);

    const response = await adminRequest(
      request(app).get("/api/users?sortBy=email&order=desc"),
    );

    assert.equal(response.status, 200);

    const emails = response.body.data.users.map((user) => user.email);

    assert.deepEqual(emails, [
      "charlie@example.com",
      "bob@example.com",
      "alice@example.com",
      "admin@example.com",
    ]);
  });

  it("should return pagination metadata for filtered results", async () => {
    await User.create([
      {
        ...validUser,
        email: "user1@example.com",
        role: "user",
      },
      {
        ...validUser,
        email: "user2@example.com",
        role: "user",
      },
      {
        ...validUser,
        email: "user3@example.com",
        role: "user",
      },
      {
        ...validUser,
        email: "admin2@example.com",
        role: "admin",
      },
    ]);

    const response = await adminRequest(
      request(app).get("/api/users?role=user&page=1&limit=2"),
    );

    assert.equal(response.status, 200);
    assert.equal(response.body.data.users.length, 2);
    assert.equal(response.body.data.pagination.totalUsers, 3);
    assert.equal(response.body.data.pagination.totalPages, 2);
    assert.equal(response.body.data.pagination.currentPage, 1);
  });

  it("should reject invalid role filters", async () => {
    const response = await adminRequest(
      request(app).get("/api/users?role=superadmin"),
    );

    assert.equal(response.status, 400);
  });

  it("should reject invalid status filters", async () => {
    const response = await adminRequest(
      request(app).get("/api/users?status=deleted"),
    );

    assert.equal(response.status, 400);
  });

  it("should reject unsupported sorting fields", async () => {
    const response = await adminRequest(
      request(app).get("/api/users?sortBy=password"),
    );

    assert.equal(response.status, 400);
  });

  it("should reject invalid sort directions", async () => {
    const response = await adminRequest(
      request(app).get("/api/users?order=random"),
    );

    assert.equal(response.status, 400);
  });

  it("should reject invalid page numbers", async () => {
    const response = await adminRequest(request(app).get("/api/users?page=-1"));

    assert.equal(response.status, 400);
  });

  it("should reject zero page size", async () => {
    const response = await adminRequest(request(app).get("/api/users?limit=0"));

    assert.equal(response.status, 400);
  });

  it("should reject search strings exceeding 100 characters", async () => {
    const longSearch = "a".repeat(101);

    const response = await adminRequest(
      request(app).get(`/api/users?search=${longSearch}`),
    );

    assert.equal(response.status, 400);
  });

  it("should safely handle regular expression characters in search", async () => {
    await User.create({
      ...validUser,
      firstName: "Jane",
      email: "jane@example.com",
    });

    const response = await adminRequest(
      request(app).get("/api/users?search=.*"),
    );

    assert.equal(response.status, 200);
    assert.equal(response.body.data.users.length, 0);
    assert.equal(response.body.data.pagination.totalUsers, 0);
  });

  describe("GET /api/users/:id", () => {
    it("should retrieve a user by ID", async () => {
      const user = await User.create(validUser);

      const response = await adminRequest(
        request(app).get(`/api/users/${user._id}`),
      );

      assert.equal(response.status, 200);
      assert.equal(response.body.data.user.email, validUser.email);
      assert.equal(Object.hasOwn(response.body.data.user, "password"), false);
    });

    it("should reject an invalid MongoDB ID", async () => {
      const response = await adminRequest(
        request(app).get("/api/users/invalid-id"),
      );

      assert.equal(response.status, 400);
    });

    it("should return 404 when the user does not exist", async () => {
      const missingId = "507f1f77bcf86cd799439011";

      const response = await adminRequest(
        request(app).get(`/api/users/${missingId}`),
      );

      assert.equal(response.status, 404);
    });
  });

  describe("PUT /api/users/:id", () => {
    it("should update user information", async () => {
      const user = await User.create(validUser);

      const response = await adminRequest(
        request(app).put(`/api/users/${user._id}`),
      ).send({
        firstName: "Updated",
        email: "UPDATED@example.com",
      });

      assert.equal(response.status, 200);
      assert.equal(response.body.data.user.firstName, "Updated");
      assert.equal(response.body.data.user.email, "updated@example.com");
    });

    it("should hash a new password when updating a user", async () => {
      const user = await User.create(validUser);
      const newPassword = "NewSecurePass456!";

      const response = await adminRequest(
        request(app).put(`/api/users/${user._id}`),
      ).send({
        password: newPassword,
      });

      assert.equal(response.status, 200);

      const updatedUser = await User.findById(user._id).select("+password");

      assert.ok(updatedUser);
      assert.notEqual(updatedUser.password, newPassword);

      assert.equal(await updatedUser.comparePassword(newPassword), true);

      assert.equal(
        await updatedUser.comparePassword(validUser.password),
        false,
      );
    });

    it("should reject duplicate email addresses during update", async () => {
      await User.create({
        ...validUser,
        email: "existing@example.com",
      });

      const anotherUser = await User.create({
        ...validUser,
        email: "another@example.com",
      });

      const response = await adminRequest(
        request(app).put(`/api/users/${anotherUser._id}`),
      ).send({
        email: "existing@example.com",
      });

      assert.equal(response.status, 409);
    });

    it("should reject empty update requests", async () => {
      const user = await User.create(validUser);

      const response = await adminRequest(
        request(app).put(`/api/users/${user._id}`),
      ).send({});

      assert.equal(response.status, 400);
    });

    it("should return 404 when updating a nonexistent user", async () => {
      const missingId = "507f1f77bcf86cd799439011";

      const response = await adminRequest(
        request(app).put(`/api/users/${missingId}`),
      ).send({
        firstName: "Updated",
      });

      assert.equal(response.status, 404);
    });

    it("should prevent an administrator from demoting their own account", async () => {
      const admin = await User.findOne({ email: "admin@example.com" });

      const response = await adminRequest(
        request(app).put(`/api/users/${admin._id}`),
      ).send({
        role: "user",
      });

      assert.equal(response.status, 403);

      const unchangedAdmin = await User.findById(admin._id);

      assert.equal(unchangedAdmin.role, "admin");
    });

    it("should prevent an administrator from deactivating their own account", async () => {
      const admin = await User.findOne({ email: "admin@example.com" });

      const response = await adminRequest(
        request(app).put(`/api/users/${admin._id}`),
      ).send({
        status: "inactive",
      });

      assert.equal(response.status, 403);

      const unchangedAdmin = await User.findById(admin._id);

      assert.equal(unchangedAdmin.status, "active");
    });
  });

  describe("DELETE /api/users/:id", () => {
    it("should delete an existing user", async () => {
      const user = await User.create(validUser);

      const response = await adminRequest(
        request(app).delete(`/api/users/${user._id}`),
      );

      assert.equal(response.status, 200);
      assert.equal(response.body.success, true);

      const deletedUser = await User.findById(user._id);

      assert.equal(deletedUser, null);
    });

    it("should return 404 when deleting a nonexistent user", async () => {
      const missingId = "507f1f77bcf86cd799439011";

      const response = await adminRequest(
        request(app).delete(`/api/users/${missingId}`),
      );

      assert.equal(response.status, 404);
    });

    it("should reject an invalid MongoDB ID", async () => {
      const response = await adminRequest(
        request(app).delete("/api/users/invalid-id"),
      );

      assert.equal(response.status, 400);
    });
  });

  it("should prevent an administrator from deleting their own account", async () => {
    const admin = await User.findOne({ email: "admin@example.com" });

    const response = await adminRequest(
      request(app).delete(`/api/users/${admin._id}`),
    );

    assert.equal(response.status, 403);

    const unchangedAdmin = await User.findById(admin._id);

    assert.ok(unchangedAdmin);
    assert.equal(unchangedAdmin.role, "admin");
  });
});
