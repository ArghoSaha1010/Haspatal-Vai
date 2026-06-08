const Profile = (() => {
  let current = StorageService.getProfile();

  function initials(name) {
    return (name || "Guest").trim().charAt(0).toUpperCase() || "G";
  }

  function render() {
    document.getElementById("profileNameTop").textContent = current.name || "Guest";
    document.getElementById("profileAvatar").textContent = initials(current.name);
    document.getElementById("profileName").value = current.name || "";
    document.getElementById("profileAge").value = current.age || "";
    document.getElementById("profileGender").value = current.gender || "";
    document.getElementById("profileConditions").value = current.conditions || "";

    const card = document.getElementById("profileCard");
    card.innerHTML = `
      <strong>${current.name || "Guest"}</strong>
      <p>Age: ${current.age || "Not set"}</p>
      <p>Gender: ${current.gender || "Not set"}</p>
      <p>Known conditions: ${current.conditions || "None added"}</p>
    `;
  }

  function saveFromForm() {
    current = {
      name: document.getElementById("profileName").value.trim() || "Guest",
      age: document.getElementById("profileAge").value,
      gender: document.getElementById("profileGender").value,
      conditions: document.getElementById("profileConditions").value.trim()
    };
    StorageService.setProfile(current);
    render();
  }

  function get() {
    return current;
  }

  return { render, saveFromForm, get };
})();
