const API_URL = "http://127.0.0.1:8000/api/students/";

let editingStudentId = null;

async function loadStudents() {
    try {
        const response = await fetch(API_URL);
        if (!response.ok) throw new Error("Failed to fetch student data");

        const students = await response.json();
        const table = document.getElementById("studentTable");
        let htmlRows = "";

        students.forEach((s, i) => {
            htmlRows += `
            <tr>
                <td>${i + 1}</td>
                <td>${s.name}</td>
                <td>${s.course}</td>
                <td>${s.duration}</td>
                <td>${s.phone}</td>
                <td>${s.email}</td>
                <td>${s.status}</td>
                <td>
                    <button class="edit" onclick="editStudent('${s.id}')">Edit</button>
                    <button class="delete" onclick="deleteStudent('${s.id}')">Delete</button>
                </td>
            </tr>`;
        });

        table.innerHTML = htmlRows;
        document.getElementById("studentCount").innerText = students.length;
    } catch (error) {
        console.error("Error loading students:", error);
        alert("Could not load student data.");
    }
}

function openForm() {
    document.getElementById("studentForm").style.display = "block";
}

function closeForm() {
    document.getElementById("studentForm").style.display = "none";
    resetForm();
}

function resetForm() {
    document.getElementById("name").value = "";
    document.getElementById("course").value = "";
    document.getElementById("duration").value = "";
    document.getElementById("phone").value = "";
    document.getElementById("email").value = "";
    document.getElementById("status").value = "Active";
    editingStudentId = null;
    document.querySelector(".save-btn").textContent = "Save";
}

async function saveStudent() {
    const name = document.getElementById("name").value;
    const course = document.getElementById("course").value;
    const duration = document.getElementById("duration").value;
    const phone = document.getElementById("phone").value;
    const email = document.getElementById("email").value;
    const status = document.getElementById("status").value;

    if (!name || !course || !duration || !phone || !email || !status) {
        alert("Please fill all fields");
        return;
    }

    try {
        const payload = { name, course, duration, phone, email, status };
        let response;

        if (editingStudentId) {
            response = await fetch(`${API_URL}${editingStudentId}/`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload)
            });
        } else {
            response = await fetch(API_URL, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload)
            });
        }

        if (!response.ok) throw new Error("Failed to save student");

        alert(editingStudentId ? "Student updated!" : "Student added!");
        closeForm();
        loadStudents();

    } catch (error) {
        console.error("Error saving student:", error);
        alert("Could not save student.");
    }
}

async function editStudent(id) {
    try {
        const response = await fetch(API_URL);
        const students = await response.json();
        const student = students.find(s => s.id == id);
        if (!student) throw new Error("Student not found");

        document.getElementById("name").value = student.name;
        document.getElementById("course").value = student.course;
        document.getElementById("duration").value = student.duration;
        document.getElementById("phone").value = student.phone;
        document.getElementById("email").value = student.email;
        document.getElementById("status").value = student.status;

        editingStudentId = id;
        document.querySelector(".save-btn").textContent = "Update";
        openForm();
    } catch (error) {
        console.error("Error editing student:", error);
        alert("Could not edit student.");
    }
}

async function deleteStudent(id) {
    if (!confirm("Delete student?")) return;
    try {
        const response = await fetch(`${API_URL}${id}/`, { method: "DELETE" });
        if (!response.ok) throw new Error("Failed to delete student");
        loadStudents();
    } catch (error) {
        console.error("Error deleting student:", error);
        alert("Could not delete student.");
    }
}

window.onload = loadStudents;

document.querySelector(".save-btn").addEventListener("click", saveStudent);