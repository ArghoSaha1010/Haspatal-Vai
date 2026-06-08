const HealthTools = (() => {
  const medicines = {
    napa: {
      title: "Napa 500 / Paracetamol",
      use: "জ্বর ও হালকা ব্যথা কমাতে ব্যবহৃত হয়।",
      warning: "লিভারের রোগ থাকলে বা অতিরিক্ত ডোজ নেওয়ার ঝুঁকি থাকলে চিকিৎসকের পরামর্শ ছাড়া খাবেন না।"
    },
    metformin: {
      title: "Metformin",
      use: "টাইপ-২ ডায়াবেটিসে রক্তের সুগার নিয়ন্ত্রণে ব্যবহৃত হয়।",
      warning: "কিডনি সমস্যা থাকলে ডাক্তারের পরামর্শ জরুরি।"
    },
    amlodipine: {
      title: "Amlodipine",
      use: "উচ্চ রক্তচাপ নিয়ন্ত্রণে ব্যবহৃত হয়।",
      warning: "পা ফুলে যাওয়া বা মাথা ঘোরা হলে চিকিৎসকের সাথে কথা বলুন।"
    }
  };

  const emergencyGuides = [
    { title: "CPR", body: "রোগী সাড়া না দিলে 999 এ কল করুন। প্রশিক্ষণ থাকলে বুকের মাঝখানে দ্রুত ও গভীর চাপ দিন।" },
    { title: "Burn", body: "পোড়া স্থানে ২০ মিনিট ঠান্ডা প্রবাহিত পানি দিন। বরফ বা টুথপেস্ট ব্যবহার করবেন না।" },
    { title: "Snake Bite", body: "রোগীকে শান্ত রাখুন, কামড়ানো অংশ নাড়াচাড়া কমান, কেটে/চুষে বিষ বের করার চেষ্টা করবেন না।" },
    { title: "Bleeding", body: "পরিষ্কার কাপড় দিয়ে সরাসরি চাপ দিন। রক্তপাত বন্ধ না হলে জরুরি হাসপাতালে যান।" }
  ];

  function renderOfflineGuide() {
    document.getElementById("offlineGuide").innerHTML = emergencyGuides.map((guide) => `
      <details class="accordion-item">
        <summary><strong>${guide.title}</strong></summary>
        <p>${guide.body}</p>
      </details>
    `).join("");
  }

  function bindBmi() {
    document.getElementById("bmiForm").addEventListener("submit", (event) => {
      event.preventDefault();
      const height = Number(document.getElementById("heightInput").value) / 100;
      const weight = Number(document.getElementById("weightInput").value);
      if (!height || !weight) return;
      const bmi = weight / (height * height);
      const category = bmi < 18.5 ? "Underweight" : bmi < 25 ? "Healthy range" : bmi < 30 ? "Overweight" : "Obesity range";
      document.getElementById("bmiResult").innerHTML = `<strong>BMI: ${bmi.toFixed(1)}</strong><p>${category}</p><p>সুষম খাবার, নিয়মিত হাঁটা, এবং প্রয়োজন হলে চিকিৎসকের পরামর্শ নিন।</p>`;
    });
  }

  function bindRisk() {
    document.getElementById("riskForm").addEventListener("submit", (event) => {
      event.preventDefault();
      const age = Number(document.getElementById("riskAge").value);
      const smoking = document.getElementById("smokingStatus").value;
      const exercise = document.getElementById("exerciseHabit").value;
      let score = 95;
      if (age > 45) score -= 10;
      if (age > 60) score -= 10;
      if (smoking === "yes") score -= 18;
      if (exercise === "sometimes") score -= 8;
      if (exercise === "none") score -= 16;
      score = Math.max(20, score);
      document.getElementById("riskResult").innerHTML = `<strong>Health Score: ${score}/100</strong><p>${score > 80 ? "ভালো" : score > 60 ? "মাঝারি ঝুঁকি" : "উচ্চ ঝুঁকি"}। খাদ্য, ঘুম, ব্যায়াম এবং নিয়মিত চেকআপে মন দিন।</p>`;
    });
  }

  function bindWater() {
    const goal = 2500;
    const fill = document.getElementById("waterFill");
    const text = document.getElementById("waterText");
    function render() {
      const ml = StorageService.getWater();
      fill.style.width = `${Math.min(100, (ml / goal) * 100)}%`;
      text.textContent = `${(ml / 1000).toFixed(2)} liters completed of 2.5 liters daily goal.`;
    }
    document.getElementById("addWaterBtn").addEventListener("click", () => {
      StorageService.setWater(Math.min(goal, StorageService.getWater() + 250));
      render();
    });
    render();
  }

  function bindMedicine() {
    document.getElementById("medicineForm").addEventListener("submit", (event) => {
      event.preventDefault();
      const query = document.getElementById("medicineInput").value.toLowerCase();
      const found = Object.entries(medicines).find(([key]) => query.includes(key));
      const med = found ? found[1] : {
        title: "Medicine information",
        use: "এই ওষুধ সম্পর্কে নির্ভরযোগ্য তথ্যের জন্য প্রেসক্রিপশন বা প্যাকেটের নাম মিলিয়ে ফার্মাসিস্ট/চিকিৎসকের সাথে কথা বলুন।",
        warning: "নিজে নিজে অ্যান্টিবায়োটিক বা প্রেসক্রিপশন ওষুধ শুরু/বন্ধ করবেন না।"
      };
      document.getElementById("medicineResult").innerHTML = `<strong>${med.title}</strong><p>Use: ${med.use}</p><p>Warning: ${med.warning}</p>`;
    });
  }

  function bindReportUpload() {
    document.getElementById("reportInput").addEventListener("change", (event) => {
      const file = event.target.files[0];
      if (!file) return;
      document.getElementById("reportResult").innerHTML = `<strong>${file.name}</strong><p>প্রোটোটাইপে ফাইলটি সংরক্ষণ করা হচ্ছে না। পূর্ণ AI রিপোর্ট ব্যাখ্যার জন্য OCR/vision API যুক্ত করা যাবে।</p>`;
    });
  }

  function init() {
    renderOfflineGuide();
    bindBmi();
    bindRisk();
    bindWater();
    bindMedicine();
    bindReportUpload();
  }

  return { init };
})();
