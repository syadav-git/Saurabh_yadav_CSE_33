
const express = require("express");
const app = express();

app.use(express.json());

// 1. Initial Data
let enrollments = [
    {
        id: 601,
        studentName: "Aarav Gupta",
        courseCode: "CS301",
        courseName: "Data Structures",
        semester: 3,
        attendance: 82
    },
    {
        id: 602,
        studentName: "Meera Joshi",
        courseCode: "CS305",
        courseName: "Database Systems",
        semester: 3,
        attendance: 74
    },
    {
        id: 603,
        studentName: "Kabir Khan",
        courseCode: "CS310",
        courseName: "Computer Networks",
        semester: 3,
        attendance: 91
    }
];

// 2. Validation Function
function validateEnrollment(data) {
    const { studentName, courseCode, courseName, semester, attendance } = data;

    if (
        typeof studentName !== "string" || !studentName.trim() ||
        typeof courseCode !== "string" || !courseCode.trim() ||
        typeof courseName !== "string" || !courseName.trim() ||
        typeof semester !== "number" ||
        !Number.isInteger(semester) || semester <= 0 ||
        typeof attendance !== "number" ||
        attendance < 0 || attendance > 100
    ) {
        return false;
    }

    return true;
}

// 3. GET All Enrollments
app.get("/api/enrollments", (req, res) => {
    res.status(200).json(enrollments);
});

// 4. POST New Enrollment
app.post("/api/enrollments", (req, res) => {
    const data = req.body;

    if (!validateEnrollment(data)) {
        return res.status(400).json({
            message: "Invalid enrollment data"
        });
    }

    // Check unique course code
    const exists = enrollments.some(
        e => e.courseCode === data.courseCode
    );

    if (exists) {
        return res.status(400).json({
            message: "Course code already exists"
        });
    }

    // Generate unique ID
    const newId = Math.max(...enrollments.map(e => e.id)) + 1;

    const newEnrollment = {
        id: newId,
        studentName: data.studentName.trim(),
        courseCode: data.courseCode.trim(),
        courseName: data.courseName.trim(),
        semester: data.semester,
        attendance: data.attendance
    };

    enrollments.push(newEnrollment);

    res.status(201).json(newEnrollment);
});

// 5. Filter Enrollments by Semester
// Keep specific routes before /:id
app.get("/api/enrollments/filter", (req, res) => {
    const semester = Number(req.query.semester);

    if (
        req.query.semester === undefined ||
        !Number.isInteger(semester) ||
        semester <= 0
    ) {
        return res.status(400).json({
            message: "Please provide a valid semester"
        });
    }

    const result = enrollments.filter(
        e => e.semester === semester
    );

    res.status(200).json(result);
});

// 6. GET Low Attendance (Below 75)
app.get("/api/enrollments/low-attendance", (req, res) => {
    const result = enrollments.filter(
        e => e.attendance < 75
    );

    res.status(200).json(result);
});

// 7. GET Enrollment by ID
app.get("/api/enrollments/:id", (req, res) => {
    const id = Number(req.params.id);

    const enrollment = enrollments.find(
        e => e.id === id
    );

    if (!enrollment) {
        return res.status(404).json({
            message: "Enrollment not found"
        });
    }

    res.status(200).json(enrollment);
});

// 8. PUT Update Enrollment
app.put("/api/enrollments/:id", (req, res) => {
    const id = Number(req.params.id);

    const index = enrollments.findIndex(
        e => e.id === id
    );

    if (index === -1) {
        return res.status(404).json({
            message: "Enrollment not found"
        });
    }

    const data = req.body;

    if (!validateEnrollment(data)) {
        return res.status(400).json({
            message: "Invalid enrollment data"
        });
    }

    // Check duplicate course code
    const exists = enrollments.some(
        e => e.courseCode === data.courseCode && e.id !== id
    );

    if (exists) {
        return res.status(400).json({
            message: "Course code already exists"
        });
    }

    enrollments[index] = {
        id: id,
        studentName: data.studentName.trim(),
        courseCode: data.courseCode.trim(),
        courseName: data.courseName.trim(),
        semester: data.semester,
        attendance: data.attendance
    };

    res.status(200).json(enrollments[index]);
});

// 9. DELETE Enrollment
app.delete("/api/enrollments/:id", (req, res) => {
    const id = Number(req.params.id);

    const index = enrollments.findIndex(
        e => e.id === id
    );

    if (index === -1) {
        return res.status(404).json({
            message: "Enrollment not found"
        });
    }

    enrollments.splice(index, 1);

    res.status(200).json({
        message: "Enrollment deleted successfully"
    });
});

// 10. Start Server
const PORT = 3000;

app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
