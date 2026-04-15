async function handleForm() {
  const email = document.getElementById("email").value;
  const password = document.getElementById("password").value;

  const url = isLogin ? "/api/login/" : "/api/signup/";

  const res = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ email, password })
  });

  const data = await res.json();

  if (data.access) {
    localStorage.setItem("token", data.access);
    window.location.href = "/dashboard/";
  } else {
    alert(data.error || data.message);
  }
}