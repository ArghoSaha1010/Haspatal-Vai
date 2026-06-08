const MedicalAgent = (() => {
  const state = {
    symptoms: [],
    conditionHints: [],
    answers: [],
    askedKeys: [],
    lastAskedKey: null,
    summary: null
  };

  const emergencyKeywords = [
    "chest pain", "বুক ব্যথা", "বুকে চাপ", "heart attack",
    "breathing difficulty", "severe breathing", "শ্বাসকষ্ট", "শ্বাস নিতে কষ্ট",
    "unconscious", "অজ্ঞান", "stroke", "মুখ বেঁকে", "কথা জড়িয়ে",
    "heavy bleeding", "severe bleeding", "রক্তপাত", "poison", "বিষ",
    "severe burn", "পোড়া", "snake bite", "সাপে কামড়", "সাপ"
  ];

  const keywordMap = {
    fever: ["fever", "জ্বর", "jor", "temperature", "তাপমাত্রা"],
    cough: ["cough", "কাশি", "kashi"],
    headache: ["headache", "মাথা ব্যথা", "মাথা", "matha"],
    vomiting: ["vomit", "vomiting", "বমি", "bomi"],
    nausea: ["nausea", "বমি বমি", "বমি ভাব"],
    diarrhea: ["diarrhea", "পাতলা", "পায়খানা", "paykhana"],
    breathing: ["breath", "breathing", "শ্বাস", "shash", "oxygen", "অক্সিজেন"],
    "chest pain": ["chest pain", "বুক ব্যথা", "বুকে চাপ", "buk"],
    rash: ["rash", "র‍্যাশ", "ফুসকুড়ি", "দাগ"],
    itching: ["itch", "চুলকানি"],
    stress: ["stress", "anxiety", "depression", "panic", "চাপ", "দুশ্চিন্তা", "মন খারাপ"],
    dizziness: ["dizzy", "মাথা ঘোরা"],
    swelling: ["swelling", "ফুলে"],
    "body pain": ["body pain", "muscle pain", "শরীর ব্যথা", "গা ব্যথা"],
    "eye pain": ["eye pain", "pain behind eyes", "চোখের পেছনে", "চোখ ব্যথা"],
    "joint pain": ["joint", "জয়েন্ট", "হাড়ে ব্যথা"],
    "sore throat": ["sore throat", "throat pain", "গলা ব্যথা", "গলায় ব্যথা"],
    "loss smell": ["loss of smell", "loss smell", "smell loss", "loss of taste", "taste loss", "গন্ধ পাচ্ছি না", "গন্ধ কম", "স্বাদ পাচ্ছি না", "স্বাদ কম"],
    fatigue: ["fatigue", "tired", "দুর্বল", "ক্লান্ত"],
    chills: ["chills", "কাঁপুনি"],
    jaundice: ["jaundice", "হলুদ", "গা হলুদ"],
    bleeding: ["bleeding", "রক্ত", "রক্তপাত"],
    lump: ["lump", "গাঁট", "চাকা"],
    urination: ["urine", "urination", "প্রস্রাব"],
    thirst: ["thirst", "তৃষ্ণা"],
    "stomach pain": ["stomach pain", "abdominal pain", "পেট ব্যথা", "পেটে ব্যথা"]
  };

  const conditionAliasMap = {
    "COVID-19": ["covid", "covid-19", "corona", "coronavirus", "করোনা", "কোভিড", "কোভিড-১৯"],
    "Dengue Fever": ["dengue", "ডেঙ্গু"],
    "Influenza": ["flu", "influenza", "ইনফ্লুয়েঞ্জা", "ফ্লু"],
    "Typhoid Fever": ["typhoid", "টাইফয়েড"],
    "Diabetes Mellitus": ["diabetes", "ডায়াবেটিস"],
    "Hypertension": ["hypertension", "high pressure", "প্রেসার", "উচ্চ রক্তচাপ"],
    "Asthma": ["asthma", "অ্যাজমা"],
    "Stroke": ["stroke", "স্ট্রোক"]
  };

  const symptomLabels = {
    fever: "জ্বর",
    cough: "কাশি",
    headache: "মাথা ব্যথা",
    vomiting: "বমি",
    nausea: "বমি বমি ভাব",
    diarrhea: "পাতলা পায়খানা",
    breathing: "শ্বাসকষ্ট",
    "chest pain": "বুক ব্যথা",
    rash: "র‍্যাশ",
    itching: "চুলকানি",
    stress: "মানসিক চাপ",
    dizziness: "মাথা ঘোরা",
    swelling: "ফোলা",
    "body pain": "শরীর ব্যথা",
    "eye pain": "চোখের পেছনে ব্যথা",
    "joint pain": "জয়েন্ট ব্যথা",
    "sore throat": "গলা ব্যথা",
    "loss smell": "গন্ধ/স্বাদ কমে যাওয়া",
    fatigue: "দুর্বলতা",
    chills: "কাঁপুনি",
    "stomach pain": "পেট ব্যথা"
  };

  const riskBangla = {
    Low: "কম ঝুঁকি",
    Medium: "মধ্যম ঝুঁকি",
    High: "উচ্চ ঝুঁকি"
  };

  const actionBangla = {
    home_care: "ঘরে যত্ন ও পর্যবেক্ষণ",
    see_doctor: "ডাক্তার দেখান",
    urgent_care: "দ্রুত চিকিৎসা নিন",
    emergency: "জরুরি সেবা নিন"
  };

  function reset() {
    state.symptoms = [];
    state.conditionHints = [];
    state.answers = [];
    state.askedKeys = [];
    state.lastAskedKey = null;
    state.summary = null;
  }

  function normalize(text) {
    return (text || "").toLowerCase();
  }

  function uniquePush(list, values) {
    values.forEach((value) => {
      if (!list.includes(value)) list.push(value);
    });
  }

  function detectSymptoms(text) {
    const source = normalize(text);
    const found = [];
    Object.entries(keywordMap).forEach(([key, words]) => {
      if (words.some((word) => source.includes(word.toLowerCase()))) found.push(key);
    });
    return found;
  }

  function detectConditionHints(text) {
    const source = normalize(text);
    const found = [];
    Object.entries(conditionAliasMap).forEach(([condition, aliases]) => {
      if (aliases.some((alias) => source.includes(alias.toLowerCase()))) found.push(condition);
    });
    return found;
  }

  function isEmergency(text) {
    const source = normalize(text);
    return emergencyKeywords.some((keyword) => source.includes(keyword.toLowerCase()));
  }

  function isYes(text) {
    const source = normalize(text);
    return ["yes", "হ্যাঁ", "হ্যা", "আছে", "কমেছে", "হালকা", "মাঝারি", "বেশি"].some((word) => source.includes(word));
  }

  function interpretPreviousAnswer(text) {
    const source = normalize(text);
    const symptoms = [];
    const hints = [];

    if (state.lastAskedKey === "main-symptom") {
      if (source.includes("জ্বর") || source.includes("কাশি")) symptoms.push("fever", "cough");
      if (source.includes("পেট") || source.includes("বমি")) symptoms.push("stomach pain", "vomiting");
      if (source.includes("চামড়")) symptoms.push("rash", "itching");
      if (source.includes("মানসিক")) symptoms.push("stress");
    }

    if (state.lastAskedKey === "covid-smell" && isYes(text)) symptoms.push("loss smell");
    if (state.lastAskedKey === "covid-breathing" && !source.includes("না")) symptoms.push("breathing");
    if (state.lastAskedKey === "covid-contact" && isYes(text)) hints.push("COVID-19");
    if (state.lastAskedKey === "resp-covid") {
      if (source.includes("গলা")) symptoms.push("sore throat");
      if (source.includes("গন্ধ") || source.includes("স্বাদ")) symptoms.push("loss smell");
    }
    if (state.lastAskedKey === "dengue-eye" && isYes(text)) symptoms.push("eye pain");
    if (state.lastAskedKey === "dengue-warning" && isYes(text)) symptoms.push("rash", "bleeding");
    if (state.lastAskedKey === "flu-body" && isYes(text)) symptoms.push("body pain", "chills");
    if (state.lastAskedKey === "fever-diff") {
      if (source.includes("চোখ")) symptoms.push("eye pain");
      if (source.includes("জয়েন্ট") || source.includes("হাড়")) symptoms.push("joint pain");
      if (source.includes("কাঁপুনি")) symptoms.push("chills");
      if (source.includes("গলা") || source.includes("গন্ধ")) symptoms.push("sore throat", "loss smell");
    }

    uniquePush(state.symptoms, symptoms);
    uniquePush(state.conditionHints, hints);
  }

  function scoreDiseases() {
    return window.HV_DISEASES.map((disease) => {
      const matchedSymptoms = disease.symptoms.filter((symptom) => state.symptoms.includes(symptom));
      const directHint = state.conditionHints.includes(disease.name);
      const symptomScore = matchedSymptoms.length / Math.max(disease.symptoms.length, 1);
      let confidence = Math.round(symptomScore * 100 + matchedSymptoms.length * 8);

      if (directHint) confidence = Math.max(72, confidence + 24);
      if (disease.name === "COVID-19" && state.symptoms.includes("loss smell")) confidence += 18;
      if (disease.name === "COVID-19" && state.symptoms.includes("sore throat")) confidence += 8;
      if (disease.name === "Dengue Fever" && state.symptoms.includes("eye pain")) confidence += 16;
      if (disease.name === "Chikungunya" && state.symptoms.includes("joint pain")) confidence += 16;

      return {
        ...disease,
        matches: directHint ? matchedSymptoms.length + 1 : matchedSymptoms.length,
        matchedSymptoms,
        confidence: Math.min(95, confidence)
      };
    })
      .filter((item) => item.matches > 0)
      .sort((a, b) => b.confidence - a.confidence)
      .slice(0, 4);
  }

  function riskLevel(possible, emergency) {
    if (emergency) return "High";
    if (state.symptoms.includes("breathing") || state.symptoms.includes("chest pain")) return "High";
    if (possible.some((item) => item.confidence >= 75)) return "Medium";
    if (state.symptoms.length >= 4) return "Medium";
    return "Low";
  }

  function recommendedAction(risk) {
    if (risk === "High") return "urgent_care";
    if (risk === "Medium") return "see_doctor";
    return "home_care";
  }

  function questionBank(possible) {
    const top = possible[0]?.name || "";
    const has = (symptom) => state.symptoms.includes(symptom);
    const bank = [];

    if (!state.symptoms.length && !state.conditionHints.length) {
      bank.push({
        key: "main-symptom",
        question: "আপনার প্রধান উপসর্গ কোনটি?",
        options: ["জ্বর/কাশি", "পেট ব্যথা/বমি", "চামড়ায় সমস্যা", "মানসিক চাপ"]
      });
    }

    if (top === "COVID-19" || state.conditionHints.includes("COVID-19")) {
      if (!has("loss smell")) bank.push({ key: "covid-smell", question: "গন্ধ বা স্বাদ কমে গেছে কি?", options: ["হ্যাঁ কমেছে", "না কমেনি", "নিশ্চিত নই"] });
      if (!has("breathing")) bank.push({ key: "covid-breathing", question: "শ্বাস নিতে কষ্ট হচ্ছে কি?", options: ["না", "হালকা", "মাঝারি/বেশি"] });
      bank.push({ key: "covid-contact", question: "সম্প্রতি কোভিড আক্রান্ত কারো সংস্পর্শে ছিলেন?", options: ["হ্যাঁ", "না", "নিশ্চিত নই"] });
    }

    if (top === "Dengue Fever") {
      if (!has("eye pain")) bank.push({ key: "dengue-eye", question: "চোখের পেছনে ব্যথা আছে?", options: ["হ্যাঁ", "না", "নিশ্চিত নই"] });
      if (!has("rash") && !has("bleeding")) bank.push({ key: "dengue-warning", question: "র‍্যাশ, মাড়ি দিয়ে রক্ত, বা কালো পায়খানা আছে?", options: ["হ্যাঁ আছে", "না নেই", "নিশ্চিত নই"] });
    }

    if (top === "Influenza" || (has("fever") && has("cough"))) {
      if (!has("sore throat") && !has("loss smell")) {
        bank.push({ key: "resp-covid", question: "গলা ব্যথা বা গন্ধ/স্বাদ কমে যাওয়ার সমস্যা আছে?", options: ["গলা ব্যথা আছে", "গন্ধ/স্বাদ কমেছে", "দুটোই নেই"] });
      }
      if (!has("body pain")) bank.push({ key: "flu-body", question: "শরীর ব্যথা বা কাঁপুনি আছে?", options: ["হ্যাঁ আছে", "না নেই", "হালকা আছে"] });
    }

    if (has("fever") && has("headache") && !has("eye pain") && !has("joint pain")) {
      bank.push({ key: "fever-diff", question: "জ্বরের সাথে কোন লক্ষণটি বেশি মিলছে?", options: ["চোখের পেছনে ব্যথা", "জয়েন্ট/হাড় ব্যথা", "কাঁপুনি", "গলা ব্যথা/গন্ধ কম"] });
    }

    if (top === "Typhoid Fever" || has("stomach pain")) {
      bank.push({ key: "typhoid-gi", question: "পেট ব্যথা, পাতলা পায়খানা বা ক্ষুধামন্দা আছে?", options: ["হ্যাঁ", "না", "শুধু পেট ব্যথা"] });
    }

    if (top === "Asthma" || top === "Pneumonia" || has("breathing")) {
      bank.push({ key: "resp-severity", question: "শ্বাসকষ্টের মাত্রা কেমন?", options: ["হালকা", "মাঝারি", "খুব বেশি"] });
    }

    if (top === "Mental Disorders" || has("stress")) {
      bank.push({ key: "mental-safety", question: "নিজেকে ক্ষতি করার চিন্তা হচ্ছে কি?", options: ["না", "মাঝে মাঝে", "হ্যাঁ"] });
    }

    if (!state.askedKeys.includes("duration")) {
      bank.push({ key: "duration", question: "সমস্যাটা কতদিন ধরে হচ্ছে?", options: ["আজই শুরু", "১-২ দিন", "৩-৫ দিন", "১ সপ্তাহ+"] });
    }

    if (!state.askedKeys.includes("severity") && state.answers.length >= 2) {
      bank.push({ key: "severity", question: "অস্বস্তি বা ব্যথার মাত্রা কেমন?", options: ["হালকা", "মাঝারি", "তীব্র"] });
    }

    return bank;
  }

  function selectClarification(possible) {
    return questionBank(possible).find((item) => !state.askedKeys.includes(item.key)) || null;
  }

  function shouldClarify(possible, clarification) {
    const topConfidence = possible[0]?.confidence || 0;
    if (!clarification) return false;
    if (!possible.length) return true;
    if (topConfidence < 60) return true;
    if (state.answers.length < 2) return true;
    if (possible[0]?.name === "COVID-19" && !state.askedKeys.includes("covid-breathing")) return true;
    if (possible.length > 1 && topConfidence - possible[1].confidence <= 14 && state.answers.length < 3) return true;
    if (topConfidence < 75 && state.answers.length < 3) return true;
    return false;
  }

  function buildSummary(possible, emergency) {
    const risk = riskLevel(possible, emergency);
    const main = possible[0];
    return {
      symptoms: [...state.symptoms],
      conditionHints: [...state.conditionHints],
      possible,
      risk,
      department: main ? main.department : "Medicine",
      recommendation: risk === "High"
        ? "Hospital care needed immediately"
        : risk === "Medium"
          ? "Doctor consultation recommended"
          : "Home care with monitoring",
      action: recommendedAction(risk),
      homeCare: main ? main.homeCare : ["পর্যাপ্ত বিশ্রাম নিন", "পানি পান করুন", "লক্ষণ বাড়লে চিকিৎসকের পরামর্শ নিন"],
      emergency
    };
  }

  function formatClarificationReply(possible, clarification) {
    const extracted = state.symptoms.map((symptom) => symptomLabels[symptom] || symptom).join(", ") || "এখনও পরিষ্কার নয়";
    const top = possible[0];
    const confidenceLine = top ? `সম্ভাব্য মিল: ${top.bn} (${top.confidence}%)` : "সম্ভাব্য মিল: আরও তথ্য দরকার";

    return [
      "আপনাকে আরও ভালোভাবে সাহায্য করতে একটি নির্দিষ্ট প্রশ্ন করছি।",
      "",
      `বোঝা যাচ্ছে: ${extracted}`,
      confidenceLine,
      "",
      clarification.question,
      "",
      "একটি অপশন নির্বাচন করুন:"
    ].join("\n");
  }

  function formatFinalReply(summary) {
    const conditions = summary.possible.length
      ? summary.possible
        .slice(0, 3)
        .map((item) => `- ${item.bn} (${item.name}) - সম্ভাবনা ${item.confidence}%`)
        .join("\n")
      : "- নির্দিষ্টভাবে বোঝার জন্য আরও তথ্য দরকার";

    const tips = summary.homeCare.map((tip) => `- ${tip}`).join("\n");

    return [
      "আমি সরাসরি রোগ নির্ণয় করছি না, তবে আপনার দেওয়া তথ্য অনুযায়ী প্রাথমিকভাবে এভাবে দেখা যাচ্ছে:",
      "",
      "সম্ভাব্য অবস্থা:",
      conditions,
      "",
      `ঝুঁকি: ${riskBangla[summary.risk] || summary.risk}`,
      `প্রয়োজনীয় পদক্ষেপ: ${actionBangla[summary.action]}`,
      `প্রস্তাবিত বিভাগ: ${summary.department}`,
      "",
      "ঘরে প্রাথমিকভাবে যা করতে পারেন:",
      tips,
      "",
      "কখন দ্রুত ডাক্তার দেখাবেন:",
      "- শ্বাসকষ্ট, বুক ব্যথা, অজ্ঞান হয়ে যাওয়া, রক্তপাত, খুব বেশি দুর্বলতা, অথবা লক্ষণ দ্রুত বাড়লে দেরি করবেন না।",
      "",
      "এটি চিকিৎসা নির্ণয় নয়। জরুরি বা গুরুতর অবস্থায় নিবন্ধিত চিকিৎসক/নিকটস্থ হাসপাতালের জরুরি বিভাগে যান।"
    ].join("\n");
  }

  function formatEmergencyReply() {
    return [
      "জরুরি লক্ষণ পাওয়া যাচ্ছে।",
      "",
      "এখন যা করবেন:",
      "- এখনই 999 বা নিকটস্থ হাসপাতালের জরুরি বিভাগে যোগাযোগ করুন।",
      "- রোগীকে নিরাপদে বসান বা শুইয়ে রাখুন।",
      "- অজ্ঞান, স্ট্রোকের লক্ষণ বা তীব্র শ্বাসকষ্ট থাকলে খাবার/পানি দেবেন না।",
      "- রোগীর বয়স, রোগের ইতিহাস, ওষুধের নাম এবং লক্ষণ শুরু হওয়ার সময় লিখে রাখুন।",
      "",
      "এটি জরুরি অবস্থা হতে পারে, তাই ঘরে অপেক্ষা করা নিরাপদ নয়।"
    ].join("\n");
  }

  function respond(userText) {
    const emergency = isEmergency(userText);
    interpretPreviousAnswer(userText);
    uniquePush(state.symptoms, detectSymptoms(userText));
    uniquePush(state.conditionHints, detectConditionHints(userText));
    state.answers.push(userText);

    const possible = scoreDiseases();
    state.summary = buildSummary(possible, emergency);

    if (emergency) {
      return { emergency: true, text: formatEmergencyReply() };
    }

    const clarification = selectClarification(possible);
    if (shouldClarify(possible, clarification)) {
      state.askedKeys.push(clarification.key);
      state.lastAskedKey = clarification.key;
      return { emergency: false, text: formatClarificationReply(possible, clarification), clarification };
    }

    return { emergency: false, text: formatFinalReply(state.summary) };
  }

  function quickSymptom(symptom) {
    uniquePush(state.symptoms, [symptom]);
    return respond(symptom);
  }

  function getSummary() {
    if (!state.summary) {
      state.summary = buildSummary([], false);
    }
    return state.summary;
  }

  return { respond, quickSymptom, getSummary, reset };
})();
