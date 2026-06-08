document.addEventListener("DOMContentLoaded", () => {
  Profile.render();
  Dashboard.render();
  HealthTools.init();
  UI.renderSymptoms();
  UI.renderSpecialViews();
  UI.renderDepartments();
  UI.renderAssessment(MedicalAgent.getSummary());
  UI.addMessage("আসসালামু আলাইকুম। আমি হাসপাতাল-ভাই। আমি সরাসরি রোগ নির্ণয় করি না, কিন্তু আপনার লক্ষণ শুনে ঝুঁকি, সম্ভাব্য কারণ, করণীয় এবং প্রয়োজন হলে কাছের হাসপাতালের দিকনির্দেশ দিতে পারি। আপনার সমস্যা কী?");

  const savedTheme = StorageService.getTheme();
  document.body.classList.toggle("dark-theme", savedTheme === "dark");

  function showAgentResponse(response) {
    UI.addMessage(response.text, "ai", response.clarification?.options || []);
    UI.setEmergency(response.emergency);
    UI.renderAssessment(MedicalAgent.getSummary());
  }

  function sendChatAnswer(text) {
    UI.addMessage(text, "user");
    showAgentResponse(MedicalAgent.respond(text));
  }

  document.querySelectorAll(".nav-item").forEach((button) => {
    button.addEventListener("click", () => {
      document.querySelectorAll(".nav-item").forEach((item) => item.classList.remove("active"));
      document.querySelectorAll(".view").forEach((view) => view.classList.remove("active-view"));
      button.classList.add("active");
      document.getElementById(button.dataset.view).classList.add("active-view");
    });
  });

  document.querySelectorAll("[data-open-modal]").forEach((button) => {
    button.addEventListener("click", () => document.getElementById(button.dataset.openModal).showModal());
  });

  document.getElementById("profileForm").addEventListener("submit", () => {
    Profile.saveFromForm();
  });

  document.getElementById("themeToggle").addEventListener("click", () => {
    const dark = !document.body.classList.contains("dark-theme");
    document.body.classList.toggle("dark-theme", dark);
    StorageService.setTheme(dark ? "dark" : "light");
  });

  document.getElementById("chatForm").addEventListener("submit", (event) => {
    event.preventDefault();
    const input = document.getElementById("chatInput");
    const text = input.value.trim();
    if (!text) return;
    sendChatAnswer(text);
    input.value = "";
  });

  document.getElementById("chatWindow").addEventListener("click", (event) => {
    const option = event.target.closest("[data-option]");
    if (!option) return;
    const group = option.closest(".message-options");
    group.querySelectorAll(".option-btn").forEach((button) => {
      button.disabled = true;
      button.classList.toggle("selected", button === option);
    });
    sendChatAnswer(option.dataset.option);
  });

  document.getElementById("symptomCards").addEventListener("click", (event) => {
    const card = event.target.closest("[data-symptom]");
    if (!card) return;
    const symptom = card.dataset.symptom;
    UI.addMessage(card.textContent.trim(), "user");
    showAgentResponse(MedicalAgent.quickSymptom(symptom));
  });

  document.getElementById("resetConsultation").addEventListener("click", () => {
    MedicalAgent.reset();
    UI.setEmergency(false);
    document.getElementById("chatWindow").innerHTML = "";
    UI.addMessage("নতুন করে শুরু করছি। আপনার প্রধান সমস্যা কী?", "ai");
    UI.renderAssessment(MedicalAgent.getSummary());
  });

  document.getElementById("saveConsultation").addEventListener("click", () => {
    Dashboard.saveConsultation(MedicalAgent.getSummary());
    alert("Consultation saved to history.");
  });

  document.getElementById("quickEmergencyBtn").addEventListener("click", () => {
    UI.setEmergency(true);
    UI.addMessage("Emergency Mode Activated: 999 এ কল করুন এবং নিকটস্থ হাসপাতালের জরুরি বিভাগে যান।", "ai");
  });

  document.getElementById("showEmergencyGuide").addEventListener("click", () => {
    document.querySelector('[data-view="tools"]').click();
  });

  document.getElementById("voiceBtn").addEventListener("click", () => {
    const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!Recognition) {
      alert("Voice input is not supported in this browser.");
      return;
    }
    const recognition = new Recognition();
    recognition.lang = document.getElementById("languageSelect").value === "en" ? "en-US" : "bn-BD";
    recognition.onresult = (event) => {
      document.getElementById("chatInput").value = event.results[0][0].transcript;
    };
    recognition.start();
  });

  document.getElementById("locationForm").addEventListener("submit", async (event) => {
    event.preventDefault();
    const status = document.getElementById("finderStatus");
    status.textContent = "Searching nearby hospital data...";
    const hospitals = await MapsService.search({
      location: document.getElementById("locationInput").value,
      department: document.getElementById("departmentSelect").value
    });
    UI.renderHospitals(hospitals);
    status.textContent = "Results include prototype hospital contacts and free Google Maps links.";
  });

  document.getElementById("useMyLocationBtn").addEventListener("click", () => {
    const status = document.getElementById("finderStatus");
    if (!navigator.geolocation) {
      status.textContent = "Geolocation is not supported in this browser.";
      return;
    }
    status.textContent = "Requesting your current location...";
    navigator.geolocation.getCurrentPosition(async (position) => {
      const hospitals = await MapsService.search({
        department: document.getElementById("departmentSelect").value,
        coords: { lat: position.coords.latitude, lon: position.coords.longitude }
      });
      UI.renderHospitals(hospitals);
      status.textContent = "Sorted by approximate distance from your current location.";
    }, () => {
      status.textContent = "Location permission was not granted.";
    });
  });

  document.querySelectorAll(".special-view").forEach((view) => {
    view.addEventListener("click", (event) => {
      const topic = event.target.closest("[data-topic]");
      if (!topic) return;
      document.querySelector('[data-view="consultation"]').click();
      UI.addMessage(topic.dataset.topic, "user");
      showAgentResponse(MedicalAgent.respond(topic.dataset.topic));
    });
  });

  document.getElementById("addContactBtn").addEventListener("click", Dashboard.addContact);
  document.getElementById("addReminderBtn").addEventListener("click", Dashboard.addReminder);
  document.getElementById("clearHistoryBtn").addEventListener("click", Dashboard.clearHistory);
});
