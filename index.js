// 1. MUST BE THE ABSOLUTE FIRST LINE OF CODE
require('dotenv').config(); 

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dns = require('dns');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Static uploads folder
app.use('/uploads', express.static('uploads'));

dns.setServers(["1.1.1.1","8.8.8.8"])

// 2. Connect to MongoDB Atlas (Now it can safely read process.env.MONGO_URI)
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("🚀 Success! Connected to MongoDB Atlas."))
  .catch(err => {
    console.error("❌ Connection failed. Check Atlas Network Access / IP Whitelist.");
    console.error(err);
  });

// Schema and Model
const studentSchema = new mongoose.Schema({
  name: String,
  age: Number,
  cgpa: Number
});

const Student = mongoose.model('Student', studentSchema);

// --- ROUTES ---

// Get all students
app.get('/students', async (req, res) => {
  try {
    const allStudents = await Student.find(); 
    res.json(allStudents);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch data" });
  }
});

// Add a student
app.post('/add-student', async (req, res) => {
  try {
    const newStudent = new Student(req.body);
    await newStudent.save();
    res.status(201).json(newStudent);
  } catch (err) {
    res.status(400).json({ error: "Failed to add student" });
  }
});

// Delete a student
app.delete('/delete-student/:id', async (req, res) => {
  try {
    const deletedStudent = await Student.findByIdAndDelete(req.params.id);
    if (!deletedStudent) {
      return res.status(404).json({ error: "Student not found" });
    }
    res.json({ message: "Student deleted successfully" });
  } catch (err) {
    res.status(500).json({ error: "Failed to delete student" });
  }
});

// Get single student by ID
app.get('/students/:id', async (req, res) => {
  try {
    const student = await Student.findById(req.params.id);
    if (!student) {
      return res.status(404).json({ error: "Student not found" });
    }
    res.json(student); 
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch student" });
  }
});

// Update a student
app.put('/update-student/:id', async (req, res) => {
  try {
    const updatedStudent = await Student.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!updatedStudent) {
      return res.status(404).json({ error: "Student not found" });
    }
    res.json(updatedStudent);
  } catch (err) {
    res.status(500).json({ error: "Failed to update student" });
  }
});

// Base path test for Vercel
app.get('/', (req, res) => {
  res.json({ message: "Student API is running smoothly!" });
});

// 3. ONLY ONE app.listen instance here
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`🚀 Server is running on port ${PORT}`);
});

// 4. Export the app for Vercel Serverless environment
module.exports = app;