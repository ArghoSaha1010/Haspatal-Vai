const Dashboard = (() => {
  function renderContacts() {
    const list = document.getElementById("contactList");
    const contacts = StorageService.getContacts();
    list.innerHTML = contacts.map((contact) => `
      <div class="list-item">
        <strong>${contact.name}</strong>
        <p>${contact.relation}</p>
        <a href="tel:${contact.phone}">${contact.phone}</a>
      </div>
    `).join("");
  }

  function renderReminders() {
    const list = document.getElementById("reminderList");
    const reminders = StorageService.getReminders();
    list.innerHTML = reminders.map((reminder) => `
      <div class="list-item">
        <strong>${reminder.time}</strong>
        <p>${reminder.title}</p>
      </div>
    `).join("");
  }

  function renderHistory() {
    const list = document.getElementById("historyList");
    const history = StorageService.getHistory();
    if (!history.length) {
      list.innerHTML = `<p class="muted-note">No consultations saved yet.</p>`;
      return;
    }
    list.innerHTML = history.map((item) => `
      <div class="timeline-item">
        <strong>${item.date}</strong>
        <p>Risk: ${item.risk} | Department: ${item.department}</p>
        <p>${item.conditions}</p>
      </div>
    `).join("");
  }

  function saveConsultation(summary) {
    const history = StorageService.getHistory();
    history.unshift({
      date: new Date().toLocaleString(),
      risk: summary.risk,
      department: summary.department,
      conditions: summary.possible.map((item) => item.name).join(", ") || "General guidance"
    });
    StorageService.setHistory(history.slice(0, 20));
    renderHistory();
  }

  function addContact() {
    const name = prompt("Contact name");
    const phone = prompt("Phone number");
    if (!name || !phone) return;
    const contacts = StorageService.getContacts();
    contacts.push({ name, phone, relation: "Personal" });
    StorageService.setContacts(contacts);
    renderContacts();
  }

  function addReminder() {
    const time = prompt("Reminder time, for example 08:00 AM");
    const title = prompt("Medicine name or instruction");
    if (!time || !title) return;
    const reminders = StorageService.getReminders();
    reminders.push({ time, title });
    StorageService.setReminders(reminders);
    renderReminders();
  }

  function clearHistory() {
    if (!confirm("Clear all saved consultation history?")) return;
    StorageService.setHistory([]);
    renderHistory();
  }

  function render() {
    renderContacts();
    renderReminders();
    renderHistory();
  }

  return { render, saveConsultation, addContact, addReminder, clearHistory };
})();
