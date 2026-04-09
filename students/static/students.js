const API_URL = "http://127.0.0.1:8000/api/students/";
const searchInput = document.querySelector(".search");

let editStudentId = null;

searchInput.addEventListener("input", function () {
    const searchValue = this.value.toLowerCase();
    document.querySelectorAll("#studentTable tr").forEach(function (row) {
        const rowText = row.textContent.toLowerCase();
        row.style.display = rowText.includes(searchValue) ? "" : "none";
    });
});

async function loadStudents() {
    try {
        const response = await fetch(API_URL);
        const students = await response.json();
        const tableBody = document.getElementById("studentTable");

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
                    <button class="edit" onclick="editStudent('${s.id}', '${s.name}', '${s.course}', '${s.duration}', '${s.phone}', '${s.email}', '${s.status}')">Edit</button>
                    <button class="delete" onclick="deleteStudent('${s.id}')">Delete</button>
                </td>
            </tr>
            `;
        });

        tableBody.innerHTML = htmlRows;

    } catch (error) {
        console.error("Error loading students:", error);
        alert("Could not load student data.");
    }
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

    const studentData = { name, course, duration, phone, email, status };

    try {
        let response;
        if (editStudentId) {
            response = await fetch(`${API_URL}${editStudentId}/`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    "X-CSRFToken": getCSRFToken()
                },
                body: JSON.stringify(studentData)
            });
            if (!response.ok) throw new Error("Update failed");
            alert("Student updated successfully!");
        } else {
            response = await fetch(API_URL, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "X-CSRFToken": getCSRFToken()
                },
                body: JSON.stringify(studentData)
            });
            if (!response.ok) throw new Error("Add failed");
            alert("Student added successfully!");
        }

        closeForm();
        resetForm();
        loadStudents();
        editStudentId = null;

    } catch (error) {
        console.error(error);
        alert("Server error");
    }
}

function editStudent(id, name, course, duration, phone, email, status) {
    editStudentId = id;
    document.getElementById("name").value = name;
    document.getElementById("course").value = course;
    document.getElementById("duration").value = duration;
    document.getElementById("phone").value = phone;
    document.getElementById("email").value = email;
    document.getElementById("status").value = status;
    openForm();
}

async function deleteStudent(id) {
    if (!confirm("Delete this student?")) return;

    try {
        const response = await fetch(`${API_URL}${id}/`, {
            method: "DELETE",
            headers: { "X-CSRFToken": getCSRFToken() }
        });
        if (!response.ok) throw new Error("Delete failed");
        loadStudents();
    } catch (error) {
        console.error(error);
        alert("Server error");
    }
}

function openForm() {
    document.getElementById("studentForm").style.display = "flex";
}

function closeForm() {
    document.getElementById("studentForm").style.display = "none";
    resetForm();
    editStudentId = null;
}

function resetForm() {
    document.getElementById("name").value = "";
    document.getElementById("course").value = "";
    document.getElementById("duration").value = "";
    document.getElementById("phone").value = "";
    document.getElementById("email").value = "";
    document.getElementById("status").value = "";
}

window.onload = loadStudents;

document.getElementById("saveButton").addEventListener("click", saveStudent);