let isLogin = true; // Toggle state

const heading = document.getElementById("form-heading");
const subText = document.getElementById("form-sub");
const submitBtn = document.getElementById("submit-btn");
const toggleLink = document.getElementById("toggle-link");
const toggleText = document.getElementById("toggle-text");
const rememberRow = document.getElementById("remember-row");

toggleLink.addEventListener("click", e => {
  e.preventDefault();
  isLogin = !isLogin;

  if (isLogin) {
    heading.textContent = "Welcome back";
    subText.textContent = "Sign in to manage student records";
    submitBtn.textContent = "Sign in";
    toggleText.textContent = "Don't have an account?";
    toggleLink.textContent = "Sign up";
    rememberRow.style.display = "flex";
  } else {
    heading.textContent = "Create an account";
    subText.textContent = "Sign up to start managing students";
    submitBtn.textContent = "Sign up";
    toggleText.textContent = "Already have an account?";
    toggleLink.textContent = "Sign in";
    rememberRow.style.display = "none";
  }
});

async function handleForm() {
  const emailEl = document.getElementById('email');
  const passEl = document.getElementById('password');

  let valid = true;
  [emailEl, passEl].forEach(el => {
    el.classList.remove('error');
    if (!el.value.trim()) {
      el.classList.add('error');
      valid = false;
    }
  });
  if (!valid) return;

  const btn = submitBtn;
  btn.textContent = isLogin ? "Signing in..." : "Signing up...";
  btn.disabled = true;

  const csrfToken = document.querySelector('[name=csrfmiddlewaretoken]').value;

  try {
    const url = isLogin ? "/login/" : "/signup";
    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
        "X-CSRFToken": csrfToken
      },
      body: new URLSearchParams({
        email: emailEl.value,
        password: passEl.value,
        username: emailEl.value
      })
    });

    const data = await response.json();

    if (data.success) {
      if (isLogin) {
        window.location.href = "/dashboard/";
      } else {
        alert("User registered! You can login now.");
        isLogin = true;
        toggleLink.click();
      }
    } else {
      alert(data.message || "Invalid email or password");
    }

  } catch (error) {
    alert("Server error");
  }

  btn.textContent = isLogin ? "Sign in" : "Sign up";
  btn.disabled = false;
}

document.addEventListener('keydown', e => {
  if (e.key === 'Enter') handleForm();
});