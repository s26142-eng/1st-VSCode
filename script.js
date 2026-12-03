const STORAGE_KEY = "roadready-sa-reports";
const MAX_SAVED_REPORTS = 50;
const ALLOWED_SEVERITIES = new Set(["Small", "Medium", "Large"]);

const reportForm = document.querySelector("#report-form");
const formMessage = document.querySelector("#form-message");
const reportList = document.querySelector("#report-list");
const reportCount = document.querySelector("#report-count");
const storageMessage = document.querySelector("#storage-message");
const clearReportsButton = document.querySelector("#clear-reports");
const welcomeForm = document.querySelector("#welcome-form");
const visitorNameInput = document.querySelector("#visitor-name");
const welcomeTitle = document.querySelector("#welcome-title");
const welcomeMessage = document.querySelector("#welcome-message");
const welcomeDate = document.querySelector("#welcome-date");
const welcomeTime = document.querySelector("#welcome-time");

const dateFormatter = new Intl.DateTimeFormat("en-ZA", {
  weekday: "long",
  year: "numeric",
  month: "long",
  day: "numeric",
});
const timeFormatter = new Intl.DateTimeFormat("en-ZA", {
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hourCycle: "h23",
});

function updateWelcomeClock() {
  const now = new Date();
  const localDate = [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, "0"),
    String(now.getDate()).padStart(2, "0"),
  ].join("-");

  welcomeDate.dateTime = localDate;
  welcomeDate.textContent = dateFormatter.format(now);
  welcomeTime.dateTime = `${String(now.getHours()).padStart(2, "0")}:${String(
    now.getMinutes(),
  ).padStart(2, "0")}:${String(now.getSeconds()).padStart(2, "0")}`;
  welcomeTime.textContent = timeFormatter.format(now);
}

updateWelcomeClock();
setInterval(updateWelcomeClock, 1000);

welcomeForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const name = visitorNameInput.value.trim();
  if (!name) {
    welcomeMessage.textContent = "Enter a name to personalize your greeting.";
    return;
  }

  welcomeTitle.textContent = `Welcome, ${name}!`;
  welcomeMessage.textContent = `Have a safer journey, ${name}. Your name is not saved.`;
});

function isSavedReport(report) {
  return (
    report !== null &&
    typeof report === "object" &&
    typeof report.id === "string" &&
    typeof report.location === "string" &&
    ALLOWED_SEVERITIES.has(report.severity) &&
    typeof report.details === "string" &&
    typeof report.createdAt === "string" &&
    !Number.isNaN(Date.parse(report.createdAt))
  );
}

function readSavedReports() {
  const savedReports = window.localStorage.getItem(STORAGE_KEY);
  if (savedReports === null) {
    return [];
  }

  const reports = JSON.parse(savedReports);
  if (!Array.isArray(reports) || !reports.every(isSavedReport)) {
    throw new Error("Saved report data has an unexpected format.");
  }

  return reports;
}

function createReportElement(report) {
  const item = document.createElement("li");
  item.className = "saved-report";

  const header = document.createElement("div");
  header.className = "saved-report-header";

  const severity = document.createElement("span");
  severity.className = `severity-badge severity-${report.severity.toLowerCase()}`;
  severity.textContent = `${report.severity} severity`;

  const date = document.createElement("time");
  date.dateTime = report.createdAt;
  date.textContent = new Date(report.createdAt).toLocaleString("en-ZA", {
    dateStyle: "medium",
    timeStyle: "short",
  });

  const location = document.createElement("h3");
  location.textContent = report.location;

  header.append(severity, date);
  item.append(header, location);

  if (report.details) {
    const details = document.createElement("p");
    details.textContent = report.details;
    item.append(details);
  }

  return item;
}

function renderSavedReports(reports) {
  reportList.replaceChildren();
  clearReportsButton.hidden = reports.length === 0;
  reportCount.textContent =
    reports.length === 1
      ? "1 report saved in this browser."
      : `${reports.length} reports saved in this browser.`;

  if (reports.length === 0) {
    const emptyMessage = document.createElement("li");
    emptyMessage.className = "report-empty";
    emptyMessage.textContent = "No reports saved on this browser yet.";
    reportList.append(emptyMessage);
    return;
  }

  reports.slice(0, 5).forEach((report) => {
    reportList.append(createReportElement(report));
  });
}

try {
  renderSavedReports(readSavedReports());
} catch (error) {
  console.error("Could not load reports from browser storage.", error);
  reportCount.textContent = "Saved reports could not be loaded.";
  reportList.replaceChildren();
  storageMessage.textContent =
    "This browser could not access saved reports. You can still try to submit a report.";
}

reportForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const formData = new FormData(reportForm);
  const location = String(formData.get("location") ?? "").trim();
  const severity = String(formData.get("severity") ?? "");
  const details = String(formData.get("details") ?? "").trim();

  if (!location || !ALLOWED_SEVERITIES.has(severity)) {
    formMessage.textContent =
      "Enter a location and choose a severity before saving your report.";
    return;
  }

  const report = {
    id: crypto.randomUUID(),
    location,
    severity,
    details,
    createdAt: new Date().toISOString(),
  };

  try {
    const reports = readSavedReports();
    reports.unshift(report);
    const recentReports = reports.slice(0, MAX_SAVED_REPORTS);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(recentReports));
    renderSavedReports(recentReports);
    storageMessage.textContent = "";
    formMessage.textContent =
      `Report saved in this browser for ${location}. It has not been shared.`;
    reportForm.reset();
  } catch (error) {
    console.error("Could not save report in browser storage.", error);
    formMessage.textContent =
      "The report could not be saved in this browser. Your form details are still here; check browser storage and try again.";
  }
});

clearReportsButton.addEventListener("click", () => {
  if (!window.confirm("Clear all reports saved in this browser?")) {
    return;
  }

  try {
    window.localStorage.removeItem(STORAGE_KEY);
    renderSavedReports([]);
    formMessage.textContent = "";
    storageMessage.textContent = "Saved reports cleared from this browser.";
  } catch (error) {
    console.error("Could not clear reports from browser storage.", error);
    storageMessage.textContent =
      "Saved reports could not be cleared. Check browser storage and try again.";
  }
});
