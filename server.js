const express = require("express");
const { z } = require("zod");
const app = express();
const PORT = 3000;

// Middleware
app.use(express.json());

const taskSchema = z.object({
    title: z.string().trim().min(1, "Task title is required"),
    description: z.string().optional().default(""),
    completed: z.boolean().optional().default(false)
});
const updateTaskSchema = taskSchema.partial();

// In-memory task storage
let tasks = [
    {
        id: 1,
        title: "Learn Node.js",
        description: "Understand backend development",
        completed: false
    },
    {
        id: 2,
        title: "Learn Express.js",
        description: "Build REST APIs using Express",
        completed: true
    },
    {
        id: 3,
        title: "Practice JavaScript",
        description: "Practice arrays and objects",
        completed: false
    }
];

// Home route
app.get("/", (req, res) => {
    res.send("Task Management API is running!");
});

app.get("/api/tasks", (req, res) => {

    // Get completed value from query parameter
    const completed = req.query.completed;

    // Initially, consider all tasks
    let filteredTasks = tasks;

    // Check whether completed parameter is provided
    if (completed !== undefined) {

        // Validate query parameter
        if (completed !== "true" && completed !== "false") {
            return res.status(400).json({
                success: false,
                message: "Completed must be true or false"
            });
        }

        // Filter tasks based on completion status
        filteredTasks = tasks.filter(
            task => task.completed === (completed === "true")
        );
    }

    // Send response
    res.status(200).json({
        success: true,
        message: "Tasks retrieved successfully",
        data: filteredTasks
    });

});

// GET task by ID
app.get("/api/tasks/:id", (req, res) => {
    const taskId = Number(req.params.id);

    const task = tasks.find((t) => t.id === taskId);

    if (!task) {
        return res.status(404).json({
            success: false,
            message: "Task not found"
        });
    }

    res.status(200).json({
        success: true,
        message: "Task retrieved successfully",
        data: task
    });
});



// POST - Create a new task
app.post("/api/tasks", (req, res) => {

    // Validate incoming request data
    const validation = taskSchema.safeParse(req.body);

    // Check whether validation failed
    if (!validation.success) {
        return res.status(400).json({
            success: false,
            message: validation.error.issues[0].message
        });
    }

    // Get validated data
    const { title, description, completed } = validation.data;

    // Create a new task
    const newTask = {
        id: tasks.length > 0
            ? Math.max(...tasks.map(task => task.id)) + 1
            : 1,
        title,
        description,
        completed
    };

    // Store the task
    tasks.push(newTask);

    // Send success response
    res.status(201).json({
        success: true,
        message: "Task created successfully",
        data: newTask
    });

});

// PUT - Update an existing task
app.put("/api/tasks/:id", (req, res) => {

    // Get task ID from URL
    const taskId = Number(req.params.id);

    // Find the task
    const task = tasks.find((t) => t.id === taskId);

    // Check whether task exists
    if (!task) {
        return res.status(404).json({
            success: false,
            message: "Task not found"
        });
    }

    // Validate incoming update data
    const validation = updateTaskSchema.safeParse(req.body);

    // Handle validation errors
    if (!validation.success) {
        return res.status(400).json({
            success: false,
            message: validation.error.issues[0].message
        });
    }

    // Get validated update data
    const { title, description, completed } = validation.data;

    // Update existing task
    task.title = title ?? task.title;
    task.description = description ?? task.description;
    task.completed = completed ?? task.completed;

    // Send response
    res.status(200).json({
        success: true,
        message: "Task updated successfully",
        data: task
    });

});

// DELETE - Remove an existing task
app.delete("/api/tasks/:id", (req, res) => {

    const taskId = Number(req.params.id);

    const taskIndex = tasks.findIndex((t) => t.id === taskId);

    if (taskIndex === -1) {
        return res.status(404).json({
            success: false,
            message: "Task not found"
        });
    }

    const deletedTask = tasks.splice(taskIndex, 1);

    res.status(200).json({
        success: true,
        message: "Task deleted successfully",
        data: deletedTask[0]
    });

});
// Handle unknown API routes
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: "API endpoint not found"
    });
});

// Global error handling middleware
app.use((err, req, res, next) => {

    console.error(err.message);

    // Handle invalid JSON
    if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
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

// Start server
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
