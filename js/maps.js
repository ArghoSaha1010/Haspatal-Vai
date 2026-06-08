const MapsService = (() => {
  function distanceKm(a, b) {
    if (!a || !b) return null;
    const radius = 6371;
    const dLat = ((b.lat - a.lat) * Math.PI) / 180;
    const dLon = ((b.lon - a.lon) * Math.PI) / 180;
    const lat1 = (a.lat * Math.PI) / 180;
    const lat2 = (b.lat * Math.PI) / 180;
    const h = Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) ** 2;
    return 2 * radius * Math.asin(Math.sqrt(h));
  }

  async function geocode(place) {
    const url = `https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=bd&q=${encodeURIComponent(place)}`;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 2500);
    const response = await fetch(url, { headers: { "Accept-Language": "en" }, signal: controller.signal });
    clearTimeout(timeout);
    if (!response.ok) throw new Error("Could not geocode location");
    const [first] = await response.json();
    if (!first) throw new Error("Location not found");
    return { lat: Number(first.lat), lon: Number(first.lon), label: first.display_name };
  }

  function searchLocal({ location, department }) {
    const lowerLocation = (location || "").toLowerCase();
    return window.HV_STATIC_HOSPITALS
      .filter((hospital) => {
        const cityMatch = !lowerLocation || hospital.city.toLowerCase().includes(lowerLocation) || hospital.address.toLowerCase().includes(lowerLocation);
        const deptMatch = !department || hospital.departments.includes(department);
        return cityMatch && deptMatch;
      })
      .map((hospital) => ({ ...hospital, distance: null }));
  }

  async function search({ location, department, coords }) {
    let origin = coords || null;
    const localMatches = searchLocal({ location, department });
    if (!origin && location && localMatches.length) {
      return localMatches.slice(0, 6);
    }

    if (!origin && location) {
      try {
        origin = await geocode(location);
      } catch {
        origin = null;
      }
    }

    const results = window.HV_STATIC_HOSPITALS
      .filter((hospital) => !department || hospital.departments.includes(department))
      .map((hospital) => ({
        ...hospital,
        distance: origin ? distanceKm(origin, { lat: hospital.lat, lon: hospital.lon }) : null
      }))
      .sort((a, b) => (a.distance ?? 9999) - (b.distance ?? 9999));

    return results.slice(0, 6);
  }

  function mapsLink(hospital) {
    return `https://www.google.com/maps/search/?api=1&query=${hospital.lat},${hospital.lon}`;
  }

  return { search, mapsLink };
})();
