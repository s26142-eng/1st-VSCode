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
const assistantEndpoint = document
  .querySelector('meta[name="assistant-endpoint"]')
  ?.content.trim();
const assistantForm = document.querySelector("#assistant-form");
const assistantInput = document.querySelector("#assistant-input");
const assistantMessages = document.querySelector("#assistant-messages");
const assistantStatus = document.querySelector("#assistant-status");
const assistantSubmitButton = assistantForm.querySelector('button[type="submit"]');
const assistantLanguageSelect = document.querySelector("#assistant-language");
const voiceButton = document.querySelector("#assistant-voice");
const voiceButtonLabel = document.querySelector("#assistant-voice-label");
const voiceStatus = document.querySelector("#voice-status");
const locationInput = document.querySelector("#location");
const locationMap = document.querySelector("#location-map");
const locationMapStatus = document.querySelector("#location-map-status");
const locationMapMarker = document.querySelector("#location-map-marker");
const locationSuggestions = document.querySelector("#location-suggestions");
const gpsLocationButton = document.querySelector("#use-gps-location");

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
const assistantConversation = [];
const RESPONSE_LANGUAGES = Object.freeze({
  "en-ZA": "English",
  "af-ZA": "Afrikaans",
  "nr-ZA": "isiNdebele",
  "xh-ZA": "isiXhosa",
  "zu-ZA": "isiZulu",
  "nso-ZA": "Sepedi",
  "st-ZA": "Sesotho",
  "tn-ZA": "Setswana",
  "ss-ZA": "siSwati",
  "ve-ZA": "Tshivenda",
  "ts-ZA": "Xitsonga",
});
const SpeechRecognitionConstructor =
  window.SpeechRecognition || window.webkitSpeechRecognition;
let activeRecognition = null;
let speechErrorMessage = "";

if (assistantEndpoint) {
  assistantStatus.textContent = "Assistant endpoint configured. Ask a question.";
}

if (!SpeechRecognitionConstructor) {
  voiceButton.disabled = true;
  voiceButtonLabel.textContent = "Voice input unavailable";
  voiceStatus.textContent =
    "This browser does not support speech recognition. You can still type a question.";
} else {
  voiceButton.addEventListener("click", () => {
    if (activeRecognition) {
      activeRecognition.stop();
      return;
    }

    const recognition = new SpeechRecognitionConstructor();
    recognition.lang = assistantLanguageSelect.value;
    recognition.continuous = false;
    recognition.interimResults = true;
    activeRecognition = recognition;
    speechErrorMessage = "";
    assistantLanguageSelect.disabled = true;
    voiceButton.setAttribute("aria-pressed", "true");
    voiceButtonLabel.textContent = "Stop listening";
    voiceStatus.textContent = `Listening in ${RESPONSE_LANGUAGES[recognition.lang]}. Speak your question.`;

    recognition.onresult = (event) => {
      assistantInput.value = Array.from(event.results, (result) =>
        result[0]?.transcript.trim() ?? "",
      )
        .filter(Boolean)
        .join(" ");
    };

    recognition.onerror = (event) => {
      const errorMessages = {
        "not-allowed": "Microphone permission was denied. Allow it in your browser settings or type a question.",
        "service-not-allowed": "Your browser's speech service is unavailable. Try typing your question.",
        "no-speech": "No speech was detected. Try again or type your question.",
        network: "Speech recognition needs a network connection. Try again or type your question.",
        "audio-capture": "No microphone was found. Connect one or type your question.",
        aborted: "Voice input was stopped.",
      };
      speechErrorMessage =
        errorMessages[event.error] ??
        "Voice input could not start. Try again or type your question.";
      voiceStatus.textContent = speechErrorMessage;
    };

    recognition.onend = () => {
      activeRecognition = null;
      assistantLanguageSelect.disabled = false;
      voiceButton.setAttribute("aria-pressed", "false");
      voiceButtonLabel.textContent = "Speak question";

      if (speechErrorMessage) return;
      voiceStatus.textContent = assistantInput.value.trim()
        ? "Speech added to your question. Review it, then select Ask assistant."
        : "No speech was detected. Try again or type your question.";
    };

    try {
      recognition.start();
    } catch (error) {
      console.error("Could not start browser speech recognition.", error);
      activeRecognition = null;
      assistantLanguageSelect.disabled = false;
      voiceButton.setAttribute("aria-pressed", "false");
      voiceButtonLabel.textContent = "Speak question";
      voiceStatus.textContent =
        "Voice input could not start. Check microphone permission or type your question.";
    }
  });
}

function appendAssistantMessage(role, text) {
  const message = document.createElement("li");
  message.className =
    role === "user"
      ? "assistant-message assistant-message-user"
      : "assistant-message assistant-message-bot";

  const speaker = document.createElement("span");
  speaker.className = "assistant-speaker";
  speaker.textContent = role === "user" ? "You" : "RoadReady assistant";

  const content = document.createElement("p");
  content.textContent = text;
  message.append(speaker, content);
  assistantMessages.append(message);

  while (assistantMessages.children.length > 13) {
    assistantMessages.firstElementChild.remove();
  }
  assistantMessages.scrollTop = assistantMessages.scrollHeight;
}

assistantForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  if (activeRecognition) {
    assistantStatus.textContent =
      "Wait for voice input to finish before sending your question.";
    activeRecognition.stop();
    return;
  }

  const question = assistantInput.value.trim();
  if (!question) return;

  if (!assistantEndpoint) {
    assistantStatus.textContent =
      "The assistant is not connected yet. Deploy the Cloudflare Worker and set its endpoint in the page configuration.";
    return;
  }

  appendAssistantMessage("user", question);
  assistantForm.setAttribute("aria-busy", "true");
  assistantSubmitButton.disabled = true;
  assistantStatus.textContent = "Getting a reply…";

  try {
    const response = await fetch(assistantEndpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        messages: [
          ...assistantConversation.slice(-8),
          { role: "user", content: question },
        ],
        language: assistantLanguageSelect.value,
      }),
    });
    const result = await response.json();

    if (!response.ok) {
      assistantStatus.textContent =
        response.status === 429
          ? "Too many questions just now. Please wait a minute and try again."
          : typeof result.error === "string"
            ? result.error
            : "The assistant could not answer right now. Please try again.";
      return;
    }

    if (typeof result.answer !== "string" || !result.answer.trim()) {
      console.error("The assistant endpoint returned no answer text.");
      assistantStatus.textContent =
        "The assistant returned an empty reply. Please try again.";
      return;
    }

    const answer = result.answer.trim();
    assistantConversation.push(
      { role: "user", content: question },
      { role: "assistant", content: answer },
    );
    if (assistantConversation.length > 8) {
      assistantConversation.splice(0, assistantConversation.length - 8);
    }
    appendAssistantMessage("assistant", answer);
    assistantInput.value = "";
    assistantStatus.textContent =
      "Reply received. Verify important information with an official source.";
  } catch (error) {
    console.error("Could not reach the RoadReady assistant endpoint.", error);
    assistantStatus.textContent =
      "Could not reach the assistant service. Check the connection and endpoint, then try again.";
  } finally {
    assistantForm.removeAttribute("aria-busy");
    assistantSubmitButton.disabled = false;
  }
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

const LOCATION_PLACES = [
  { name: "Bloemfontein", province: "Free State", x: 170, y: 167, aliases: ["mangaung"] },
  { name: "Cape Town", province: "Western Cape", x: 112, y: 201 },
  { name: "Durban", province: "KwaZulu-Natal", x: 263, y: 178, aliases: ["kwazulu", "kzn"] },
  { name: "East London", province: "Eastern Cape", x: 220, y: 218 },
  { name: "George", province: "Western Cape", x: 155, y: 211 },
  { name: "Gqeberha", province: "Eastern Cape", x: 205, y: 224, aliases: ["port elizabeth"] },
  { name: "Johannesburg", province: "Gauteng", x: 181, y: 133 },
  { name: "Kimberley", province: "Northern Cape", x: 145, y: 169 },
  { name: "Mahikeng", province: "North West", x: 142, y: 128, aliases: ["mafikeng"] },
  { name: "Mbombela", province: "Mpumalanga", x: 241, y: 112, aliases: ["nelspruit"] },
  { name: "Pietermaritzburg", province: "KwaZulu-Natal", x: 250, y: 162 },
  { name: "Polokwane", province: "Limpopo", x: 212, y: 70 },
  { name: "Pretoria", province: "Gauteng", x: 186, y: 126, aliases: ["tshwane"] },
  { name: "Rustenburg", province: "North West", x: 155, y: 125 },
  { name: "Soweto", province: "Gauteng", x: 175, y: 138 },
  { name: "Stellenbosch", province: "Western Cape", x: 116, y: 194 },
  { name: "Upington", province: "Northern Cape", x: 105, y: 125 },
  { name: "Welkom", province: "Free State", x: 161, y: 158 },
  { name: "Paarl", province: "Western Cape", x: 115, y: 190 },
  { name: "Potchefstroom", province: "North West", x: 158, y: 139 },
  { name: "Benoni", province: "Gauteng", x: 190, y: 133 },
  { name: "Boksburg", province: "Gauteng", x: 186, y: 137 },
  { name: "Centurion", province: "Gauteng", x: 180, y: 127 },
  { name: "Umhlanga", province: "KwaZulu-Natal", x: 265, y: 173 },
];
const MIN_LOCATION_SEARCH_LENGTH = 3;
let activeSuggestionIndex = -1;

function updateLocationPreview() {
  const location = locationInput.value.trim();
  locationMap.classList.toggle("is-visible", locationInput === document.activeElement || location.length > 0);

  if (!location) {
    locationMapStatus.textContent = "Start typing a town or province";
    locationMapMarker.setAttribute("transform", "translate(181 133)");
    locationMapMarker.style.display = "";
    return;
  }

  const coordinates = location.match(/^GPS:\s*(-?\d+(?:\.\d+)?),\s*(-?\d+(?:\.\d+)?)$/i);
  if (coordinates) {
    const latitude = Number(coordinates[1]);
    const longitude = Number(coordinates[2]);
    const isInSouthAfrica =
      latitude >= -35.1 && latitude <= -22 && longitude >= 16 && longitude <= 33;
    locationMapStatus.textContent = isInSouthAfrica
      ? "GPS location captured — approximate map position"
      : "GPS coordinates captured — outside the South Africa map view";
    locationMapMarker.style.display = isInSouthAfrica ? "" : "none";
    if (isInSouthAfrica) {
      locationMapMarker.setAttribute("transform", getMapPosition(latitude, longitude));
    }
    return;
  }

  locationMapMarker.style.display = "";
  const normalizedLocation = location.toLowerCase();
  const place = LOCATION_PLACES.find((candidate) =>
    [candidate.name, candidate.province, ...(candidate.aliases ?? [])].some((match) =>
      normalizedLocation.includes(match.toLowerCase()),
    ),
  );

  if (place) {
    locationMapStatus.textContent = `Approximate ${place.province} area: ${location}`;
    locationMapMarker.setAttribute("transform", `translate(${place.x} ${place.y})`);
  } else {
    locationMapStatus.textContent = `Draft: ${location}`;
    locationMapMarker.setAttribute("transform", "translate(181 133)");
  }
}

function getMapPosition(latitude, longitude) {
  const x = Math.min(305, Math.max(55, 55 + ((longitude - 16) / 17) * 250));
  const y = Math.min(246, Math.max(22, 22 + ((-latitude - 22) / 13) * 224));
  return `translate(${x} ${y})`;
}

function closeLocationSuggestions() {
  locationSuggestions.hidden = true;
  locationInput.setAttribute("aria-expanded", "false");
  locationInput.removeAttribute("aria-activedescendant");
  activeSuggestionIndex = -1;
}

function selectLocationSuggestion(place) {
  locationInput.value = `${place.name}, ${place.province}`;
  closeLocationSuggestions();
  updateLocationPreview();
  locationInput.focus();
}

function renderLocationSuggestions() {
  const query = locationInput.value.trim().toLowerCase();
  locationSuggestions.replaceChildren();
  activeSuggestionIndex = -1;

  if (query.length < MIN_LOCATION_SEARCH_LENGTH) {
    closeLocationSuggestions();
    return;
  }

  const matches = LOCATION_PLACES.filter((place) =>
    [place.name, place.province, ...(place.aliases ?? [])].some((term) =>
      term.toLowerCase().includes(query),
    ),
  ).slice(0, 6);

  matches.forEach((place, index) => {
    const option = document.createElement("li");
    option.id = `location-suggestion-${index}`;
    option.className = "location-suggestion";
    option.setAttribute("role", "option");
    option.setAttribute("aria-selected", "false");
    option.textContent = `${place.name}, ${place.province}`;
    option.addEventListener("mousedown", (event) => event.preventDefault());
    option.addEventListener("click", () => selectLocationSuggestion(place));
    locationSuggestions.append(option);
  });

  locationSuggestions.hidden = matches.length === 0;
  locationInput.setAttribute("aria-expanded", String(matches.length > 0));
}

function setActiveSuggestion(index) {
  const options = [...locationSuggestions.children];
  if (options.length === 0) return;

  activeSuggestionIndex = (index + options.length) % options.length;
  options.forEach((option, optionIndex) => {
    const isActive = optionIndex === activeSuggestionIndex;
    option.setAttribute("aria-selected", String(isActive));
    if (isActive) {
      locationInput.setAttribute("aria-activedescendant", option.id);
      option.scrollIntoView({ block: "nearest" });
    }
  });
}

locationInput.addEventListener("focus", updateLocationPreview);
locationInput.addEventListener("input", () => {
  updateLocationPreview();
  renderLocationSuggestions();
});
locationInput.addEventListener("keydown", (event) => {
  if (event.key === "ArrowDown" && !locationSuggestions.hidden) {
    event.preventDefault();
    setActiveSuggestion(activeSuggestionIndex + 1);
  } else if (event.key === "ArrowUp" && !locationSuggestions.hidden) {
    event.preventDefault();
    setActiveSuggestion(activeSuggestionIndex - 1);
  } else if (event.key === "Enter" && activeSuggestionIndex >= 0) {
    event.preventDefault();
    const query = locationInput.value.trim().toLowerCase();
    const matches = LOCATION_PLACES.filter((place) =>
      [place.name, place.province, ...(place.aliases ?? [])].some((term) =>
        term.toLowerCase().includes(query),
      ),
    ).slice(0, 6);
    if (matches[activeSuggestionIndex]) selectLocationSuggestion(matches[activeSuggestionIndex]);
  } else if (event.key === "Escape") {
    closeLocationSuggestions();
  }
});
locationInput.addEventListener("blur", () => {
  closeLocationSuggestions();
  if (!locationInput.value.trim()) {
    locationMap.classList.remove("is-visible");
  }
});

gpsLocationButton.addEventListener("click", () => {
  if (!("geolocation" in navigator)) {
    locationMap.classList.add("is-visible");
    locationMapStatus.textContent = "GPS is not available in this browser. Type a location instead.";
    return;
  }

  gpsLocationButton.disabled = true;
  locationMap.classList.add("is-visible");
  locationMapStatus.textContent = "Waiting for your browser's location permission…";
  navigator.geolocation.getCurrentPosition(
    ({ coords }) => {
      locationInput.value = `GPS: ${coords.latitude.toFixed(5)}, ${coords.longitude.toFixed(5)}`;
      closeLocationSuggestions();
      updateLocationPreview();
      gpsLocationButton.disabled = false;
      locationInput.focus();
    },
    (error) => {
      const message =
        error.code === error.PERMISSION_DENIED
          ? "Location permission was denied. Allow it in your browser settings or type a location."
          : error.code === error.POSITION_UNAVAILABLE
            ? "Your location could not be determined. Try again or type a location."
            : "GPS request timed out. Try again or type a location.";
      locationMapStatus.textContent = message;
      gpsLocationButton.disabled = false;
    },
    { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 },
  );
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
    locationMap.classList.remove("is-visible");
    locationMapStatus.textContent = "Start typing a town or province";
    locationMapMarker.setAttribute("transform", "translate(181 133)");
    locationMapMarker.style.display = "";
    locationSuggestions.replaceChildren();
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
