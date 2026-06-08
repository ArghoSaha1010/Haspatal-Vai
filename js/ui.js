const UI = (() => {
  function addMessage(text, sender = "ai", options = []) {
    const chat = document.getElementById("chatWindow");
    const message = document.createElement("div");
    message.className = `message ${sender}`;

    const body = document.createElement("div");
    body.textContent = text;
    message.appendChild(body);

    if (options.length) {
      const optionList = document.createElement("div");
      optionList.className = "message-options";
      options.forEach((option) => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "option-btn";
        button.dataset.option = option;
        button.textContent = option;
        optionList.appendChild(button);
      });
      message.appendChild(optionList);
    }

    chat.appendChild(message);
    chat.scrollTop = chat.scrollHeight;
    return message;
  }

  function renderSymptoms() {
    const wrapper = document.getElementById("symptomCards");
    wrapper.innerHTML = window.HV_SYMPTOMS.map((symptom) => `
      <button class="symptom-card" data-symptom="${symptom.key}">
        <strong>${symptom.label}</strong>
        <span>${symptom.bn}</span>
      </button>
    `).join("");
  }

  function renderAssessment(summary) {
    const riskClass = summary.risk === "High" ? "risk-high" : summary.risk === "Medium" ? "risk-medium" : "risk-low";
    document.getElementById("assessmentSummary").innerHTML = `
      <div class="assessment-item"><strong>Symptoms</strong><p>${summary.symptoms.join(", ") || "Waiting for input"}</p></div>
      <div class="assessment-item"><strong>Possible Conditions</strong><p>${summary.possible.map((item) => `${item.name} (${item.confidence}%)`).join("<br>") || "Not enough data yet"}</p></div>
      <div class="assessment-item"><strong>Risk Level</strong><p class="${riskClass}">${summary.risk} Risk</p></div>
      <div class="assessment-item"><strong>Recommended Department</strong><p>${summary.department}</p></div>
      <div class="assessment-item"><strong>Home Care / Hospital Recommendation</strong><p>${summary.recommendation}</p></div>
      <div class="assessment-item"><strong>Next Steps</strong><p>${summary.homeCare.join("<br>")}</p></div>
      <p class="muted-note">এই তথ্য শুধুমাত্র প্রাথমিক স্বাস্থ্য সহায়তার জন্য। জরুরি বা গুরুতর অবস্থায় সরাসরি চিকিৎসকের পরামর্শ নিন।</p>
    `;
  }

  function setEmergency(active) {
    document.getElementById("emergencyBanner").classList.toggle("hidden", !active);
  }

  function renderSpecialViews() {
    const data = {
      women: {
        title: "Female Health Assistant",
        items: [
          ["Pregnancy", "গর্ভাবস্থায় সতর্কতা, বিপদচিহ্ন এবং গাইনি বিভাগের পরামর্শ।"],
          ["Menstrual Health", "অনিয়মিত মাসিক, অতিরিক্ত ব্যথা, অতিরিক্ত রক্তপাত নিয়ে গাইড।"],
          ["PCOS", "ওজন, ব্রণ, অনিয়মিত মাসিক ও হরমোনাল লক্ষণ পর্যবেক্ষণ।"],
          ["Breast Cancer Awareness", "গাঁট, নিপল পরিবর্তন বা ব্যথা হলে দ্রুত পরীক্ষা।"],
          ["Cervical Cancer Awareness", "স্ক্রিনিং, HPV টিকা এবং সতর্ক লক্ষণ।"]
        ]
      },
      child: {
        title: "Child Health Assistant",
        items: [
          ["Fever", "শিশুর বয়স, ওজন, তাপমাত্রা ও পানিশূন্যতার লক্ষণ অনুযায়ী সহায়তা।"],
          ["Diarrhea", "ওরস্যালাইন, বুকের দুধ চালু রাখা এবং বিপদচিহ্ন।"],
          ["Cough", "শ্বাসের গতি, বুক দেবে যাওয়া, জ্বর পর্যবেক্ষণ।"],
          ["Vaccination", "বাংলাদেশ EPI schedule অনুযায়ী স্মরণ করিয়ে দেওয়ার পরিকল্পনা।"]
        ]
      },
      elderly: {
        title: "Elderly Care Assistant",
        items: [
          ["Diabetes", "সুগার লগ, খাদ্য, পায়ের যত্ন এবং ওষুধ স্মরণ।"],
          ["Hypertension", "প্রেসার ট্র্যাকিং, লবণ কমানো এবং স্ট্রোক সতর্কতা।"],
          ["Heart Disease", "বুক ব্যথা, শ্বাসকষ্ট এবং জরুরি রেফারাল।"],
          ["Medication Reminder", "দিনের সময় অনুযায়ী ওষুধের তালিকা।"]
        ]
      },
      mental: {
        title: "Mental Health Support",
        items: [
          ["Stress", "শ্বাস-প্রশ্বাস, ঘুম, রুটিন এবং সহায়ক কথোপকথন।"],
          ["Anxiety", "প্যানিক লক্ষণ, grounding এবং সহায়তা নেওয়ার গাইড।"],
          ["Depression", "মন খারাপ, আগ্রহ কমে যাওয়া এবং নিরাপত্তা যাচাই।"],
          ["Serious Risk", "নিজেকে ক্ষতি করার চিন্তা থাকলে তাৎক্ষণিক জরুরি সহায়তা।"]
        ]
      }
    };

    Object.entries(data).forEach(([id, view]) => {
      document.getElementById(id).innerHTML = `
        <section class="panel">
          <p class="eyebrow">Dedicated support</p>
          <h2>${view.title}</h2>
          <div class="topic-grid">
            ${view.items.map(([title, body]) => `<button class="topic-card" data-topic="${title}"><strong>${title}</strong><span>${body}</span></button>`).join("")}
          </div>
        </section>
      `;
    });
  }

  function renderDepartments() {
    const select = document.getElementById("departmentSelect");
    select.innerHTML = `<option value="">Any department</option>${window.HV_DEPARTMENTS.map((dept) => `<option value="${dept}">${dept}</option>`).join("")}`;
  }

  function renderHospitals(hospitals) {
    const box = document.getElementById("hospitalResults");
    const selectedDepartment = document.getElementById("departmentSelect")?.value;
    if (!hospitals.length) {
      box.innerHTML = `<p class="muted-note">No local prototype result found. Try Dhaka, Chattogram, Sylhet, or a different department.</p>`;
      return;
    }
    box.innerHTML = hospitals.map((hospital) => `
      <article class="result-card">
        <h3>${hospital.name}</h3>
        <p>Location: ${hospital.address}</p>
        <p>Contact: ${hospital.contact}</p>
        <p>Ambulance: ${hospital.ambulance}</p>
        <p>Hospital: ${hospital.departments.join(", ")}</p>
        <p>Doctor: ${selectedDepartment || hospital.departments[0]} duty doctor / chamber desk</p>
        <p>${hospital.distance ? `Distance: ${hospital.distance.toFixed(1)} km` : "Distance: share current location for estimate"}</p>
        <a href="${MapsService.mapsLink(hospital)}" target="_blank" rel="noreferrer">Google Maps</a>
      </article>
    `).join("");
  }

  return {
    addMessage,
    renderSymptoms,
    renderAssessment,
    setEmergency,
    renderSpecialViews,
    renderDepartments,
    renderHospitals
  };
})();
