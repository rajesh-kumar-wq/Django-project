const GET_API = "http://127.0.0.1:8000/api/students/";
const ADD_API = "http://127.0.0.1:8000/api/students/add/";
const UPDATE_API = "http://127.0.0.1:8000/api/students/update/";
const DELETE_API = "http://127.0.0.1:8000/api/students/delete/";

let editStudentId = null;

async function loadStudents() {

    try {

        const response = await fetch(GET_API);

        if (!response.ok) {
            throw new Error("Failed to fetch students");
        }

        const data = await response.json();

        const students = data.students || data;

        const table = document.getElementById("studentTable");

        let html = "";

        students.forEach((s, i) => {

            html += `
            <tr>
                <td>${i + 1}</td>
                <td>${s.name}</td>
                <td>${s.course}</td>
                <td>${s.duration}</td>
                <td>${s.phone}</td>
                <td>${s.email}</td>

                <td>
                    <span class="status-badge status-${s.status.toLowerCase()}">
                        ${s.status}
                    </span>
                </td>

                <td class="action-buttons">

                    <button class="edit-btn"
                    onclick="editStudent('${s.id}','${s.name}','${s.course}','${s.duration}','${s.phone}','${s.email}','${s.status}')">
                        <i class="fa-solid fa-pen"></i> Edit
                    </button>

                    <button class="delete-btn"
                    onclick="deleteStudent('${s.id}')">
                        <i class="fa-solid fa-trash"></i> Delete
                    </button>

                </td>
            </tr>
            `;
        });

        table.innerHTML = html;

    } catch (error) {

        console.error("Error loading students:", error);
        alert("Failed to load students");

    }
}

async function saveStudent() {

    const name = document.getElementById("name").value;
    const course = document.getElementById("course").value;
    const duration = document.getElementById("duration").value;
    const phone = document.getElementById("phone").value;
    const email = document.getElementById("email").value;
    const status = document.getElementById("status").value;

    const studentData = { name, course, duration, phone, email, status };

    try {

        let response;

        if (editStudentId) {

            response = await fetch(`${UPDATE_API}${editStudentId}/`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(studentData)
            });

            alert("Student Updated");

        } else {

            response = await fetch(ADD_API, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(studentData)
            });

            alert("Student Added");
        }

        if (!response.ok) {
            throw new Error("Save failed");
        }

        closeForm();
        loadStudents();

    } catch (error) {

        console.error("Save error:", error);
        alert("Failed to save student");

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

    const confirmDelete = confirm("Are you sure you want to delete this student?");

    if (!confirmDelete) return;

    try {

        const response = await fetch(`${DELETE_API}${id}/`, {
            method: "DELETE"
        });

        if (!response.ok) {
            throw new Error("Delete failed");
        }

        loadStudents();

    } catch (error) {

        console.error("Delete error:", error);
        alert("Failed to delete student");

    }
}

function openForm() {
    document.getElementById("studentForm").style.display = "flex";
}

function closeForm() {

    document.getElementById("studentForm").style.display = "none";

    editStudentId = null;

    document.getElementById("name").value = "";
    document.getElementById("course").value = "";
    document.getElementById("duration").value = "";
    document.getElementById("phone").value = "";
    document.getElementById("email").value = "";
    document.getElementById("status").value = "Active";
}

window.onload = loadStudents;