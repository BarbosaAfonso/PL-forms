// Client-side validation for #myform
const form = document.getElementById("myform");

// Turn off the browser's default bubbles: errors are shown inline instead
form.noValidate = true;

// Validation rules: each one returns an error message, or "" when the value is valid
const namePattern = /^[A-Za-zÀ-ÖØ-öø-ÿ' -]{2,}$/;
const emailPattern = /^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/;
const postcodePattern = /^\d{4}-\d{3}$/;
const cardPattern = /^\d{13,19}$/;
const cvvPattern = /^\d{3,4}$/;

const rules = {
  firstname: value => {
    if (value === "") return "Please enter your first name.";
    if (!namePattern.test(value)) return "Use at least 2 letters (no numbers or symbols).";
    return "";
  },
  lastname: value => {
    if (value === "") return "Please enter your last name.";
    if (!namePattern.test(value)) return "Use at least 2 letters (no numbers or symbols).";
    return "";
  },
  email: value => {
    if (value === "") return "Please enter your email.";
    if (!emailPattern.test(value)) return "Use the format username@domain.com.";
    return "";
  },
  street: value => value === "" ? "Please enter your street." : "",
  city: value => value === "" ? "Please enter your city." : "",
  postcode: value => {
    if (value === "") return "Please enter your postal code.";
    if (!postcodePattern.test(value)) return "Use the format DDDD-DDD (e.g. 4900-348).";
    return "";
  },
  country: value => value === "" ? "Please select your country." : "",
  cardtype: () => form.querySelector('input[name="cardtype"]:checked') ? "" : "Please choose a card type.",
  cardnumber: value => {
    const digits = value.replace(/[\s-]/g, "");
    if (digits === "") return "Please enter your card number.";
    if (!cardPattern.test(digits)) return "The card number must have 13 to 19 digits.";
    return "";
  },
  expiry: value => {
    if (value === "") return "Please enter the expiry date.";
    const date = parseMonth(value);
    if (!date) return "Use the format MM/YYYY.";
    const now = new Date();
    const thisMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    if (date < thisMonth) return "This card has expired.";
    return "";
  },
  cvv: value => {
    if (value === "") return "Please enter the CVV.";
    if (!cvvPattern.test(value)) return "The CVV must have 3 or 4 digits.";
    return "";
  },
  terms: () => document.getElementById("terms").checked ? "" : "You must agree to the terms and conditions."
};

// Accepts "YYYY-MM" (input type="month") or "MM/YYYY" (browsers without the month picker)
function parseMonth(value) {
  let match = value.match(/^(\d{4})-(\d{2})$/);
  if (match) return makeDate(match[1], match[2]);
  match = value.match(/^(\d{2})\/(\d{4})$/);
  if (match) return makeDate(match[2], match[1]);
  return null;
}

function makeDate(year, month) {
  const m = Number(month);
  if (m < 1 || m > 12) return null;
  return new Date(Number(year), m - 1, 1);
}

// The element after which the error message is shown, for each field
function getAnchor(name) {
  if (name === "cardtype") return form.querySelector('input[name="cardtype"]').closest("fieldset");
  if (name === "terms") return document.getElementById("terms").closest(".option");
  return form.elements[name];
}

// The elements that get the valid/invalid style
function getInputs(name) {
  if (name === "cardtype") return [...form.querySelectorAll('input[name="cardtype"]')];
  return [form.elements[name]];
}

// Create one error message element per field
const errors = {};
for (const name in rules) {
  const message = document.createElement("span");
  message.className = "error-message";
  message.id = name + "-error";
  message.setAttribute("aria-live", "polite");
  getAnchor(name).insertAdjacentElement("afterend", message);
  errors[name] = message;
  getInputs(name).forEach(input => input.setAttribute("aria-describedby", message.id));
}

function getValue(name) {
  const field = form.elements[name];
  return field && field.value !== undefined ? field.value.trim() : "";
}

// Validate one field and update its message and style; returns true if valid
function validateField(name) {
  const message = rules[name](getValue(name));
  errors[name].textContent = message;
  getInputs(name).forEach(input => {
    input.classList.toggle("invalid", message !== "");
    input.classList.toggle("valid", message === "");
    input.setAttribute("aria-invalid", message !== "");
  });
  return message === "";
}

// Live validation: check a field when the user leaves it,
// and keep checking while typing once it has been visited
const touched = new Set();

for (const name in rules) {
  getInputs(name).forEach(input => {
    input.addEventListener("blur", () => {
      touched.add(name);
      validateField(name);
    });
    input.addEventListener("input", () => {
      if (touched.has(name)) validateField(name);
    });
    input.addEventListener("change", () => {
      touched.add(name);
      validateField(name);
    });
  });
}

// Hide the success message when the user edits the form again
const success = document.createElement("p");
success.className = "success-message";
success.setAttribute("role", "status");
form.querySelector('input[type="submit"]').insertAdjacentElement("afterend", success);
form.addEventListener("input", () => { success.textContent = ""; });

// Validate everything on submit
form.addEventListener("submit", event => {
  // There is no server to receive the data, so the form is never actually sent
  event.preventDefault();

  let firstInvalid = null;
  for (const name in rules) {
    touched.add(name);
    if (!validateField(name) && !firstInvalid) firstInvalid = getInputs(name)[0];
  }

  if (firstInvalid) {
    success.textContent = "";
    firstInvalid.focus();
    return;
  }

  success.textContent = "Thank you! Your details were submitted successfully.";
});
