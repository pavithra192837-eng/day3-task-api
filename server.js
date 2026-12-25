const cors = require("cors");
const express = require("express");
const { z } = require("zod");
const prisma = require("./db");
const authRoutes = require("./authRoutes");
const authMiddleware = require("./middleware/authMiddleware");
const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors({
    origin: process.env.FRONTEND_URL || "http://localhost:5173"
}));
// Global middleware
app.use(express.json());

// Authentication routes
app.use("/api/auth", authRoutes);

// Protect all task routes
app.use("/api/tasks", authMiddleware);

// Task validation schema
const taskSchema = z.object({
    title: z.string().trim().min(1, "Task title is required"),
    description: z.string().optional().default(""),
    completed: z.boolean().optional().default(false)
});

// Partial schema for updating tasks
const updateTaskSchema = taskSchema.partial();

// Home route
app.get("/", (req, res) => {
    res.send("Task Management API is running!");
});

// GET all tasks belonging to logged-in user
app.get("/api/tasks", async (req, res) => {
    try {
        const tasks = await prisma.task.findMany({
            where: {
                userId: req.user.id
            },
            orderBy: {
                createdAt: "desc"
            }
        });

        res.json(tasks);

    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: "Failed to fetch tasks"
        });
    }
});

// GET a single task by ID
app.get("/api/tasks/:id", async (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                message: "Invalid task ID"
            });
        }

        const task = await prisma.task.findFirst({
            where: {
                id,
                userId: req.user.id
            }
        });

        if (!task) {
            return res.status(404).json({
                message: "Task not found"
            });
        }

        res.json(task);

    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: "Failed to fetch task"
        });
    }
});

// POST a new task
app.post("/api/tasks", async (req, res) => {
    try {
        const result = taskSchema.safeParse(req.body);

        if (!result.success) {
            return res.status(400).json({
                errors: result.error.issues
            });
        }

        const task = await prisma.task.create({
            data: {
                ...result.data,
                userId: req.user.id
            }
        });

        res.status(201).json(task);

    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: "Failed to create task"
        });
    }
});

// PUT update an existing task
app.put("/api/tasks/:id", async (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                message: "Invalid task ID"
            });
        }

        const result = updateTaskSchema.safeParse(req.body);

        if (!result.success) {
            return res.status(400).json({
                errors: result.error.issues
            });
        }

        if (Object.keys(result.data).length === 0) {
            return res.status(400).json({
                message: "No fields to update"
            });
        }

        // Update only if the task belongs to the logged-in user
        const updateResult = await prisma.task.updateMany({
            where: {
                id,
                userId: req.user.id
            },
            data: result.data
        });

        if (updateResult.count === 0) {
            return res.status(404).json({
                message: "Task not found"
            });
        }

        // Retrieve the updated task
        const updatedTask = await prisma.task.findFirst({
            where: {
                id,
                userId: req.user.id
            }
        });

        res.json(updatedTask);

    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: "Failed to update task"
        });
    }
});

// DELETE a task
app.delete("/api/tasks/:id", async (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                message: "Invalid task ID"
            });
        }

        const result = await prisma.task.deleteMany({
            where: {
                id,
                userId: req.user.id
            }
        });

        if (result.count === 0) {
            return res.status(404).json({
                message: "Task not found"
            });
        }

        res.json({
            message: "Task deleted successfully"
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: "Failed to delete task"
        });
    }
});

// Handle unknown routes
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: "API endpoint not found"
    });
});

// Global error-handling middleware
app.use((err, req, res, next) => {
    console.error(err.message);

    // Handle invalid JSON
    if (
        err instanceof SyntaxError &&
        err.status === 400 &&
        "body" in err
    ) {
        return res.status(400).json({
            success: false,
            message: "Invalid JSON format"
        });
    }

    // Handle unexpected errors
    res.status(500).json({
        success: false,
        message: "Internal server error"
    });
});

// Test database connection
async function testDatabaseConnection() {
    try {
        await prisma.$connect();
        console.log("PostgreSQL connected successfully!");
    } catch (error) {
        console.error("Database connection failed:", error);
    }
}

testDatabaseConnection();

// Start server
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
