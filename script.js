const reportForm = document.querySelector("#report-form");
const formMessage = document.querySelector("#form-message");

reportForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const formData = new FormData(reportForm);
  const location = formData.get("location").trim();
  const severity = formData.get("severity");

  formMessage.textContent =
    `Demo report preview created for ${location} (${severity.toLowerCase()} severity). ` +
    "It has not been sent or saved.";
  reportForm.reset();
});
