const express = require("express");
const { MongoClient, ObjectId } = require("mongodb");
require("dotenv").config();
const cors = require("cors");
const jwt = require("jsonwebtoken");

const app = express();
app.use(cors());
app.use(express.json());

const port = process.env.PORT || 4000;
const uri = process.env.MONGODB_URI;
const dbName = process.env.DB_NAME || "campus_kitchen";
const JWT_SECRET = process.env.JWT_SECRET || "supersecretkey";

let db;
MongoClient.connect(uri, { useUnifiedTopology: true })
  .then((client) => {
    db = client.db(dbName);
    console.log(`✅ Connected to MongoDB: ${dbName}`);
  })
  .catch((err) => {
    console.error("❌ MongoDB connection failed:", err);
    process.exit(1);
  });

// --- Admin Login ---
app.post("/api/admin/login", async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password)
    return res.status(400).json({ error: "Email and password required" });

  if (
    email === process.env.DEFAULT_ADMIN_EMAIL &&
    password === process.env.DEFAULT_ADMIN_PASSWORD
  ) {
    const token = jwt.sign({ email }, JWT_SECRET, { expiresIn: "2d" });
    return res.json({ success: true, token });
  } else {
    return res.status(401).json({ error: "Invalid credentials" });
  }
});

// --- Middleware to protect admin routes ---
const authenticateAdmin = (req, res, next) => {
  const token = req.headers.authorization?.split(" ")[1];
  if (!token) return res.status(401).json({ error: "Unauthorized" });

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.admin = decoded;
    next();
  } catch (err) {
    return res.status(401).json({ error: "Invalid token" });
  }
};

app.use("/api/admin-protected", authenticateAdmin);

// --- Get initial data ---
app.get("/api/admin-protected/data", async (req, res) => {
  try {
    const savedStudents = await db.collection("savedStudents").find().toArray();
    const menu = await db.collection("menu").find().toArray();
    const teams = await db.collection("teams").find().toArray();
    res.json({ savedStudents, menu, teams });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

// --- CRUD for Students ---
app.post("/api/admin-protected/students", async (req, res) => {
  try {
    const { name, discordId, status } = req.body;
    if (!name || !discordId)
      return res.status(400).json({ error: "Name and Discord ID required" });

    const result = await db.collection("savedStudents").insertOne({ name, discordId, status });
    res.json({ insertedId: result.insertedId });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to add student" });
  }
});

app.put("/api/admin-protected/students/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { name, discordId, status } = req.body;

    if (!name || !discordId || !status) {
      return res.status(400).json({ error: "Name, Discord ID, and status required" });
    }

    // Make sure ObjectId conversion is valid
    const studentId = new ObjectId(id);

    const result = await db.collection("savedStudents").updateOne(
      { _id: studentId },
      { $set: { name, discordId, status } }
    );

    if (result.matchedCount === 0) {
      return res.status(404).json({ error: "Student not found" });
    }

    res.json({ success: true });
  } catch (err) {
    console.error("❌ Error updating student:", err);
    res.status(500).json({ error: "Failed to update student" });
  }
});


app.delete("/api/admin-protected/students/:id", async (req, res) => {
  try {
    const { id } = req.params;
    await db.collection("savedStudents").deleteOne({ _id: new ObjectId(id) });
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to delete student" });
  }
});

// --- CRUD for Menu ---
app.put("/api/admin-protected/menu/:day", async (req, res) => {
  try {
    const { day } = req.params;
    const { breakfast, lunch, dinner } = req.body;

    await db.collection("menu").updateOne(
      { day: Number(day) },
      { $set: { breakfast, lunch, dinner } },
      { upsert: true }
    );

    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to update menu" });
  }
});

// --- CRUD for Teams ---
app.put("/api/admin-protected/teams/:teamNumber", async (req, res) => {
  try {
    const { teamNumber } = req.params;
    const { members } = req.body;

    if (!members || !Array.isArray(members))
      return res.status(400).json({ error: "Members array required" });

    await db.collection("teams").updateOne(
      { teamNumber: Number(teamNumber) },
      { $set: { members } },
      { upsert: true }
    );

    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to save team" });
  }
});

// --- Public fallback route ---
app.get("/api/initialData", async (req, res) => {
  try {
    const savedStudents = await db.collection("savedStudents").find().toArray();
    const menu = await db.collection("menu").find().toArray();
    const teams = await db.collection("teams").find().toArray();
    res.json({ savedStudents, menu, teams });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

app.listen(port, () => console.log(`🚀 Server running on http://localhost:${port}`));
