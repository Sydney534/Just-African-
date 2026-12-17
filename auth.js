import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.57.0/+esm";
import { SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY } from "./supabase-config.js";

const configured = Boolean(SUPABASE_URL && SUPABASE_PUBLISHABLE_KEY);
const supabase = configured ? createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY) : null;

function showMessage(element, message, isError = true) {
  if (!element) return;
  element.textContent = message;
  element.classList.toggle("error", isError);
  element.classList.toggle("success", !isError);
}

function setupSignup() {
  const form = document.getElementById("signupForm");
  if (!form) return;
  const message = document.getElementById("signupMessage");
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!configured) {
      showMessage(message, "Account creation is not connected yet. The Supabase project setup is the next step.");
      return;
    }
    const fullName = form.fullName.value.trim();
    const email = form.email.value.trim();
    const password = form.password.value;
    const confirmPassword = form.confirmPassword.value;
    if (password !== confirmPassword) {
      showMessage(message, "Your passwords do not match.");
      return;
    }
    const button = form.querySelector("button[type=submit]");
    button.disabled = true;
    showMessage(message, "Creating your account…", false);
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { full_name: fullName },
        emailRedirectTo: new URL("login.html", window.location.href).href
      }
    });
    button.disabled = false;
    if (error) showMessage(message, error.message);
    else {
      form.reset();
      showMessage(message, "Account created. Check your email for a confirmation link before logging in.", false);
    }
  });
}

function setupLogin() {
  const form = document.getElementById("loginForm");
  if (!form) return;
  const message = document.getElementById("loginMessage");
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!configured) {
      showMessage(message, "Login is not connected yet. The Supabase project setup is the next step.");
      return;
    }
    const email = form.email.value.trim();
    const password = form.password.value;
    const button = form.querySelector("button[type=submit]");
    button.disabled = true;
    showMessage(message, "Logging in…", false);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    button.disabled = false;
    if (error) showMessage(message, error.message);
    else {
      showMessage(message, "Login successful. Your account session is active.", false);
      window.location.href = "index.html";
    }
  });
}

setupSignup();
setupLogin();
