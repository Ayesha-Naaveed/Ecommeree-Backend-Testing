import request from "supertest";
import app from "../src/app.js";
import pool from "../config/db.js";

const email = `test_${Date.now()}@example.com`;

describe("POST /users Integration Test", () => {

    afterAll(async () => {
        await pool.query(
            "DELETE FROM users WHERE email = $1",
            [email]
        );

        await pool.end();
    });

    test("should register a user successfully", async () => {

        const response = await request(app)
            .post("/users")
            .send({
                name: "Integration Test",
                email: email,
                password: "test123456"
            });

        expect(response.status).toBe(201);

        expect(response.body.message)
            .toBe("User registered successfully");

        expect(response.body.user.email).toBe(email);

        const result = await pool.query(
            "SELECT * FROM users WHERE email = $1",
            [email]
        );

        expect(result.rows).toHaveLength(1);

        expect(result.rows[0].name).toBe("Integration Test");

        expect(result.rows[0].password)
            .not.toBe("test123456");
    });

});