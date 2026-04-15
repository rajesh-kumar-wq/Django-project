const token = localStorage.getItem("token");

fetch("/api/students/add/", {
    method: "POST",
    headers: {
        "Content-Type": "application/json"
    },
    body: JSON.stringify({
        name: document.getElementById("name").value,
        course: document.getElementById("course").value,
        duration: document.getElementById("duration").value,
        phone: document.getElementById("phone").value,
        email: document.getElementById("email").value,
        status: document.getElementById("status").value
    })
});