const StorageService = (() => {
  const keys = {
    profile: "hv.profile",
    theme: "hv.theme",
    contacts: "hv.contacts",
    reminders: "hv.reminders",
    history: "hv.history",
    water: "hv.water"
  };

  function read(key, fallback) {
    try {
      const value = localStorage.getItem(key);
      return value ? JSON.parse(value) : fallback;
    } catch {
      return fallback;
    }
  }

  function write(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  }

  return {
    keys,
    getProfile: () => read(keys.profile, { name: "Guest", age: "", gender: "", conditions: "" }),
    setProfile: (profile) => write(keys.profile, profile),
    getTheme: () => read(keys.theme, "light"),
    setTheme: (theme) => write(keys.theme, theme),
    getContacts: () => read(keys.contacts, [
      { name: "National Emergency Service", phone: "999", relation: "Emergency" },
      { name: "Family Contact", phone: "+8801XXXXXXXXX", relation: "Guardian" }
    ]),
    setContacts: (contacts) => write(keys.contacts, contacts),
    getReminders: () => read(keys.reminders, [
      { time: "08:00 AM", title: "Diabetes medicine" },
      { time: "10:00 PM", title: "Blood pressure medicine" }
    ]),
    setReminders: (reminders) => write(keys.reminders, reminders),
    getHistory: () => read(keys.history, []),
    setHistory: (history) => write(keys.history, history),
    getWater: () => read(keys.water, 0),
    setWater: (ml) => write(keys.water, ml)
  };
})();
