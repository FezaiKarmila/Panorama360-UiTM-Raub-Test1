// UiTM Raub virtual tour interactions.

(() => {
  "use strict";
  const ASSET_DIRECTORY = "./";
  const MAP_ICON_DIRECTORY = `${ASSET_DIRECTORY}figma-assets/map-icons/`;
  const HOTSPOT_ARROW_IMAGE = `${ASSET_DIRECTORY}figma-assets/hotspot-arrows/11.png`;
  const PHONE_LAYOUT_QUERY = "(max-width: 900px)";
  const DESKTOP_MAP_SCALE = 1;
  const MAX_MAP_SCALE = 3.1;
  const DEFAULT_SCENE_FOV = 74;
  const MAX_FALLBACK_RENDER_WIDTH = 800;
  const MAX_FALLBACK_RENDER_HEIGHT = 600;
  const MAX_FALLBACK_IMAGE_WIDTH = 2048;
  const MAX_FALLBACK_IMAGE_HEIGHT = 1024;
  const FALLBACK_FRAME_INTERVAL = 40;
  const HOTSPOT_VERTICAL_OFFSET = 0.09;
  const TUTORIAL_COMPLETE_KEY = "uitm-raub-spotlight-v1";
  const SCENE_CATEGORY_LABELS = {
    Perpustakaan: "PERPUSTAKAAN",
    "Bahagian Pengurusan": "BAHAGIAN PENGURUSAN"
  };

  // Pin and short-label coordinates are normalized from the 1440 × 1024 Figma map frame.
  const mapLocations = [
    {
      id: "sports-field",
      name: "UiTM Raub Sports Field",
      shortName: "Padang Sukan",
      icon: "1.png",
      type: "kemudahan",
      pinX: 10.625,
      pinY: 24.072,
      nameX: 12.917,
      nameY: 24.072,
      labelWidth: 226,
      pinSize: 56,
      nameSide: "right",
      panoramaGroup: "sports-field"
    },
    {
      id: "pusat-islam",
      name: "Pusat Islam UiTM Raub",
      shortName: "Pusat Islam",
      icon: "9.png",
      type: "kemudahan",
      pinX: 49.931,
      pinY: 41.113,
      nameX: 51.875,
      nameY: 41.064,
      labelWidth: 226,
      pinSize: 56,
      nameSide: "right",
      panoramaGroup: "pusat-islam"
    },
    {
      id: "perpustakaan-ptar",
      name: "Perpustakaan Tun Abdul Razak",
      shortName: "PTAR",
      icon: "2.png",
      type: "akademik",
      pinX: 78.194,
      pinY: 44.531,
      nameX: 81.042,
      nameY: 45.068,
      labelWidth: 226,
      pinSize: 56,
      nameSide: "right",
      panoramaGroup: "ptar"
    },
    {
      id: "kolej-tun-teja-2",
      name: "Kolej Tun Teja 2",
      shortName: "Kolej Tun Teja",
      icon: "5.png",
      type: "kolej",
      pinX: 24.965,
      pinY: 52.344,
      nameX: 22.708,
      nameY: 52.344,
      labelWidth: 161,
      pinSize: 56,
      nameSide: "left",
      panoramaGroup: "kolej-tun-teja-2"
    },
    {
      id: "bangunan-sarjana",
      name: "Bangunan Sarjana",
      shortName: "Bangunan Sarjana",
      icon: "kuliah.png",
      type: "akademik",
      pinX: 60.625,
      pinY: 51.074,
      nameX: 63.194,
      nameY: 50.635,
      labelWidth: 186,
      pinSize: 74,
      nameSide: "right",
      panoramaGroup: "bangunan-sarjana"
    },
    {
      id: "dewan-titiwangsa",
      name: "Dewan Titiwangsa",
      shortName: "Dewan Titiwangsa",
      icon: "4.png",
      type: "kemudahan",
      pinX: 81.458,
      pinY: 57.813,
      nameX: 83.403,
      nameY: 57.861,
      labelWidth: 226,
      pinSize: 56,
      nameSide: "right",
      panoramaGroup: "dewan-titiwangsa"
    },
    {
      id: "medan-selera",
      name: "Medan Selera UiTM Raub",
      shortName: "Medan Selera",
      icon: "6.png",
      type: "kemudahan",
      pinX: 36.181,
      pinY: 65.918,
      nameX: 38.125,
      nameY: 66.162,
      labelWidth: 226,
      pinSize: 56,
      nameSide: "right",
      panoramaGroup: "medan-selera"
    },
    {
      id: "bahagian-pengurusan",
      name: "Bahagian Pengurusan",
      shortName: "Bahagian Pengurusan",
      icon: "3.png",
      type: "kemudahan",
      pinX: 76.458,
      pinY: 66.211,
      nameX: 74.375,
      nameY: 66.162,
      labelWidth: 207,
      pinSize: 70,
      nameSide: "left",

      panoramaGroup: "bahagian-pengurusan"
    },
    {
      id: "kolej-mat-kilau-1",
      name: "Kolej Mat Kilau 1",
      shortName: "Kolej Mat Kilau",
      icon: "5.png",
      type: "kolej",
      pinX: 43.021,
      pinY: 77.148,
      nameX: 44.931,
      nameY: 77.051,
      labelWidth: 163,
      pinSize: 56,
      nameSide: "right",
      panoramaGroup: "kolej-mat-kilau-1"
    },
    {
      id: "unit-kesihatan",
      name: "Unit Kesihatan",
      shortName: "Unit Kesihatan",
      icon: "med.png",
      panoramaGroup: "unit-kesihatan",
      type: "kemudahan",
      pinX: 34.236,
      pinY: 48.291,
      nameX: 36.181,
      nameY: 48.291,
      labelWidth: 156,
      pinSize: 56,
      nameSide: "right"
    }
  ];
  const mapLocationById = new Map(mapLocations.map((location) => [location.id, location]));

  const scenes = {
    dataran: {
      id: "dataran",
      title: "Dataran & Parkir Utama",
      category: "Kampus",
      subtitle: "Titik permulaan jelajah kampus.",
      placeSubtitle: "Pusat kampus UiTM Raub",
      image: ASSET_DIRECTORY + "dataran-360.jpg",
      description: "Titik permulaan di kawasan dataran utama UiTM Cawangan Pahang, Kampus Raub.",
      hours: "24 jam (kawasan terbuka)",
      facilities: ["Ruang parkir", "Laluan pejalan kaki", "Kawasan berkumpul"],
      hotspots: [
        { type: "info", lon: -31, lat: -8, label: "Info Dataran" },
        { type: "nav", lon: 31, lat: -8, target: "library-reception", label: "Ke Perpustakaan" }
      ]
    }
  };
  const buildingNames = new Map(mapLocations.map(location => [location.panoramaGroup, location.name]));
  const siteTourEntryScenes = {
    ptar: "library-reception",
    "dewan-titiwangsa": "library-front-hall",
    "pusat-islam": "dde58c68-0329-437a-83b9-654fe03285e0",
    "unit-kesihatan": "c32d65b6-e741-4e76-8af8-d3785f2769a8",
    "medan-selera": "fcb5141a-3739-428d-af25-ef1ce567ab57",
    "kolej-mat-kilau-1": "ea480ffd-7e50-44af-8b79-24412167ae2a",
    "bahagian-pengurusan": "kaunter-pejabat"
  };
  // Shared page elements.
  const $ = (selector) => document.querySelector(selector);
  const home = $("#home");
  const campusMapScreen = $("#campus-map-screen");
  const campusMapMarkers = $("#campus-map-markers");
  const campusMapCanvas = $(".campus-map-canvas");
  const campusMapStage = $(".campus-map-stage");
  const mapLocationList = $("#map-location-list");
  const tour = $("#tour");
  const tutorialGuide = $("#tutorial-guide");
  const savedBackdrop = $("#saved-backdrop");
  const sidebar = $("#sidebar");
  const viewer = $("#viewer");
  const marzipanoPano = $("#marzipano-pano");
  const canvas = $("#pano-canvas");
  const spots = $("#spots");
  const loadingNote = $("#loading-note");
  const infoBackdrop = $("#info-backdrop");
  let activeScene = scenes.dataran;
  let selectedMapLocation = "perpustakaan-ptar";
  let pinnedLocationId = null;
  let mapFilter = "all";
  let mapScale = DESKTOP_MAP_SCALE;
  let mapPhoneLayout = window.matchMedia(PHONE_LAYOUT_QUERY).matches;
  let mapPanX = 0;
  let mapPanY = 0;
  let mapDragState = null;
  let returnToMap = false;
  let tutorialSession = false;
  let tutorialStep = "";
  const readInfo = new Set();
  let category = "Semua";
  let toastTimer = 0;
  let savedScenes = new Set();
  let siteTourActive = false;
  let siteTourProject = null;
  let siteTourEngine = null;
  let siteTourLoadPromise = null;
  let siteTourOpenRequest = 0;
  const siteSceneByExportId = new Map();
  try {
    const storedScenes = JSON.parse(window.localStorage.getItem("uitm-raub-saved-locations") || "[]");
    if (Array.isArray(storedScenes)) savedScenes = new Set(storedScenes);
  } catch (error) {
    savedScenes = new Set();
  }
  let gl = null;
  let program = null;
  let texture = null;
  let textureLoaded = false;
  let fallbackMode = false;
  let fallbackImage = null;
  let fallbackCanvas = null;
  let fallbackContext = null;
  let fallbackPixels = null;
  let fallbackFrame = null;
  let fallbackWidth = 0;
  let fallbackHeight = 0;
  let fallbackRays = null;
  let fallbackRayWidth = 0;
  let fallbackRayHeight = 0;
  let fallbackRayFov = 0;
  let fallbackLastFrame = 0;
  let yaw = 0;
  let pitch = 0;
  let targetYaw = 0;
  let targetPitch = 0;
  let dragState = null;
  let renderLoopStarted = false;
  let previousFrameTime = 0;
  let sceneLoadToken = 0;
  let fov = DEFAULT_SCENE_FOV;

  // Campus map.
  function showToast(message) {
    const toast = $("#toast");
    toast.textContent = message;
    toast.classList.add("is-visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove("is-visible"), 2400);
  }

  function locationHasPanorama(location) {
    return Boolean(siteTourEntryScenes[location.panoramaGroup]);
  }

  function getVisibleMapLocations() {
    const query = $("#map-location-search").value.trim().toLocaleLowerCase("ms");
    return mapLocations.filter((location) => {
      const matchesQuery = !query ||
        location.name.toLocaleLowerCase("ms").includes(query) ||
        location.shortName.toLocaleLowerCase("ms").includes(query);
      const matchesFilter = mapFilter === "all" || location.type === mapFilter;
      return matchesQuery && matchesFilter;
    });
  }

  function keepSelectedLocationVisible() {
    const visibleLocations = getVisibleMapLocations();
    if (visibleLocations.some((location) => location.id === selectedMapLocation)) return;
    selectedMapLocation = visibleLocations[0]?.id || null;
  }

  function isPhoneLayout() {
    return window.matchMedia(PHONE_LAYOUT_QUERY).matches;
  }

  function createMapIcon(location) {
    const icon = document.createElement("img");
    icon.src = MAP_ICON_DIRECTORY + location.icon;
    icon.alt = "";
    icon.setAttribute("aria-hidden", "true");
    return icon;
  }

  function updateMapTransform() {
    const maxPanX = Math.max(0, (campusMapCanvas.clientWidth * mapScale - campusMapStage.clientWidth) / 2);
    const maxPanY = Math.max(0, (campusMapCanvas.clientHeight * mapScale - campusMapStage.clientHeight) / 2);
    mapPanX = Math.max(-maxPanX, Math.min(maxPanX, mapPanX));
    mapPanY = Math.max(-maxPanY, Math.min(maxPanY, mapPanY));
    campusMapCanvas.style.transform = `translate(${mapPanX}px, ${mapPanY}px) scale(${mapScale})`;
    
    positionMapNameTags();
  }

  function rectanglesOverlap(first, second, spacing = 5) {
    return first.left < second.right + spacing &&
      first.right + spacing > second.left &&
      first.top < second.bottom + spacing &&
      first.bottom + spacing > second.top;
  }

  function positionMapNameTags() {
    const stageRect = campusMapStage.getBoundingClientRect();
    if (!stageRect.width) return;
    const desktop = !isPhoneLayout();
    const showLabels = desktop && mapScale >= 1.55;
    campusMapScreen.classList.toggle("show-map-labels", showLabels);
    campusMapCanvas.classList.toggle("full-labels", desktop);
    campusMapCanvas.style.setProperty("--map-scale", mapScale);
    const labels = [...campusMapMarkers.querySelectorAll(".map-name-tag")];
    labels.forEach((name) => {
      const marker = name.closest(".map-location");
      const location = mapLocationById.get(marker?.dataset.locationId);
      if (!location) return;
      const text = desktop ? location.name : location.shortName;
      if (name.textContent !== text) name.textContent = text;
      marker.classList.toggle("is-pinned", location.id === pinnedLocationId);
      name.classList.remove("is-zoom-visible");
      name.dataset.side = name.dataset.defaultSide || "right";
      name.style.left = location.nameX + "%";
      name.style.top = location.nameY + "%";
      if (!desktop) {
        const below = ["bahagian-pengurusan", "medan-selera", "kolej-mat-kilau-1", "kolej-tun-teja-2"].includes(location.id);
        const halfWidth = name.offsetWidth / 2 + 6;
        const x = location.pinX / 100 * campusMapCanvas.clientWidth;
        name.style.left = Math.max(halfWidth, Math.min(x, campusMapCanvas.clientWidth - halfWidth)) + "px";
        name.style.top = "calc(" + location.pinY + "% + " + (below ? 16 : -14) + "px)";
        name.dataset.side = below ? "below" : "above";
        return;
      }
      const labelRect = name.getBoundingClientRect();
      if (labelRect.right > stageRect.right - 8) {
        name.dataset.side = "left";
        name.style.left = (location.pinX - 2.5) + "%";
      } else if (labelRect.left < stageRect.left + 8) {
        name.dataset.side = "right";
        name.style.left = (location.pinX + 2.5) + "%";
      }
    });

    if (!showLabels) return;

    const visiblePins = [...campusMapMarkers.querySelectorAll(".map-location:not([hidden]) .map-pin")];
    const stageCenterX = stageRect.left + stageRect.width / 2;
    const stageCenterY = stageRect.top + stageRect.height / 2;
    const visibleLabels = labels
      .filter((name) => !name.closest(".map-location")?.hidden)
      .sort((first, second) => {
        const firstSelected = first.closest(".map-location").classList.contains("is-pinned");
        const secondSelected = second.closest(".map-location").classList.contains("is-pinned");
        if (firstSelected !== secondSelected) return Number(secondSelected) - Number(firstSelected);
        const firstRect = first.getBoundingClientRect();
        const secondRect = second.getBoundingClientRect();
        const firstDistance = Math.hypot(
          (firstRect.left + firstRect.right) / 2 - stageCenterX,
          (firstRect.top + firstRect.bottom) / 2 - stageCenterY
        );
        const secondDistance = Math.hypot(
          (secondRect.left + secondRect.right) / 2 - stageCenterX,
          (secondRect.top + secondRect.bottom) / 2 - stageCenterY
        );
        return firstDistance - secondDistance;
      });
    const occupied = [$(".campus-map-panel").getBoundingClientRect(), $(".map-zoom-controls").getBoundingClientRect()];
    visibleLabels.forEach((name) => {
      const marker = name.closest(".map-location");
      const rect = name.getBoundingClientRect();
      if (rect.left < 8 || rect.right > stageRect.right - 8 || rect.top < 8 || rect.bottom > stageRect.bottom - 8) return;
      const overlapsOtherPin = visiblePins.some((pin) => {
        if (pin.closest(".map-location") === marker) return false;
        return rectanglesOverlap(rect, pin.getBoundingClientRect(), 3);
      });
      if (overlapsOtherPin || occupied.some((other) => rectanglesOverlap(rect, other))) return;
      name.classList.add("is-zoom-visible");
      occupied.push(rect);
    });
  }

  function zoomMap(change) {
    mapScale = Math.max(1, Math.min(MAX_MAP_SCALE, mapScale + change));
    updateMapTransform();
  }

  function resetMapView() {
    const phoneLayout = isPhoneLayout();
    mapScale = phoneLayout ? 1 : DESKTOP_MAP_SCALE;
    mapPanX = 0;
    mapPanY = 0;
    updateMapTransform();
  }

  function focusMapLocation(location) {
    mapScale = Math.max(mapScale, isPhoneLayout() ? 1.6 : 1.45);
    mapPanX = -((location.pinX / 100 * campusMapCanvas.clientWidth) - campusMapCanvas.clientWidth / 2) * mapScale;
    mapPanY = -((location.pinY / 100 * campusMapCanvas.clientHeight) - campusMapCanvas.clientHeight / 2) * mapScale;
    updateMapTransform();
  }

  function renderMapMarkers() {
    const visibleIds = new Set(getVisibleMapLocations().map((location) => location.id));
    campusMapMarkers.replaceChildren();
    mapLocations.forEach((location) => {
      const marker = document.createElement("div");
      marker.className = "map-location" + (location.id === selectedMapLocation ? " is-selected" : "");
      marker.dataset.locationId = location.id;
      marker.hidden = !visibleIds.has(location.id);
      const pin = document.createElement("button");
      pin.type = "button";
      pin.className = "map-pin" + (location.id === selectedMapLocation ? " is-selected" : "");
      pin.style.left = location.pinX + "%";
      pin.style.top = location.pinY + "%";
      pin.setAttribute("aria-label", location.name);
      pin.setAttribute("aria-pressed", String(location.id === selectedMapLocation));
      const icon = createMapIcon(location);
      icon.loading = "eager";
      icon.decoding = "sync";
      marker.style.setProperty("--pin-size", location.pinSize / 14.4 + "cqw");
      marker.style.setProperty("--label-width", location.labelWidth / 14.4 + "cqw");
      pin.append(icon);
      const name = document.createElement("span");
      name.className = "map-name-tag";
      name.dataset.side = location.nameSide;
      name.dataset.defaultSide = location.nameSide;
      name.style.left = location.nameX + "%";
      name.style.top = location.nameY + "%";
      name.textContent = location.shortName;
      const choose = () => {
        selectMapLocation(location);
        if (locationHasPanorama(location)) {
          openSelectedMapLocation();
        } else {
          focusMapLocation(location);
          if (isPhoneLayout()) setMapListOpen(false);
        }
      };
      pin.addEventListener("click", choose);
      name.addEventListener("click", choose);
      marker.append(pin, name);
      campusMapMarkers.append(marker);
    });
    positionMapNameTags();
  }

  function renderMapLocationList() {
    const visibleLocations = getVisibleMapLocations();
    mapLocationList.replaceChildren();
    $("#map-list-toggle-count").textContent = String(mapLocations.length);
    document.querySelectorAll(".map-filter-button").forEach((button) => {
      const filter = button.dataset.mapFilter;
      const count = filter === "all"
        ? mapLocations.length
        : mapLocations.filter((location) => location.type === filter).length;
      button.querySelector(".map-filter-count").textContent = String(count);
    });
    if (!visibleLocations.length) {
      const empty = document.createElement("p");
      empty.className = "map-list-empty";
      empty.textContent = "Tiada lokasi ditemui. Cuba carian lain.";
      mapLocationList.append(empty);
      return;
    }
    visibleLocations.forEach((location) => {
      const available = locationHasPanorama(location);
      const item = document.createElement("button");
      item.type = "button";
      item.className = "map-location-item" + (location.id === selectedMapLocation ? " is-selected" : "");
      item.setAttribute("aria-pressed", String(location.id === selectedMapLocation));
      const icon = createMapIcon(location);
      const copy = document.createElement("span");
      copy.className = "map-location-copy";
      const title = document.createElement("strong");
      title.textContent = location.name;
      const status = document.createElement("small");
      status.textContent = available ? "Panorama 360° tersedia" : "Panorama belum tersedia";
      copy.append(title, status);
      item.append(icon, copy);
      item.addEventListener("click", () => {
        selectMapLocation(location);
        if (locationHasPanorama(location)) {
          openSelectedMapLocation();
        } else {
          focusMapLocation(location);
        }
      });
      mapLocationList.append(item);
    });
  }

  function selectMapLocation(location) {
    pinnedLocationId = location.id;
    selectedMapLocation = location.id;
    renderMapMarkers();
    renderMapLocationList();
    renderMapSelectedDetails();
  }

  function openSelectedMapLocation() {
    const location = mapLocationById.get(selectedMapLocation);
    if (!location || !locationHasPanorama(location)) return;
    pinnedLocationId = location.id;
    if (tutorialStep === "map") continueTutorialGuide();
    setMapListOpen(false);
    openSiteTourScene(siteTourEntryScenes[location.panoramaGroup]);
  }

  function renderMapSelectedDetails() {
    const location = mapLocationById.get(selectedMapLocation);
    const card = $("#map-selected-detail");
    if (!location) {
      card.hidden = true;
      return;
    }

    const available = locationHasPanorama(location);
    const icon = $("#map-selected-icon");
    icon.src = MAP_ICON_DIRECTORY + location.icon;
    icon.alt = "";
    $("#map-selected-name").textContent = location.name;
    $("#map-selected-type").textContent = {
      kolej: "Kolej kediaman",
      akademik: "Akademik",
      kemudahan: "Kemudahan kampus"
    }[location.type];
    $("#map-selected-status").textContent = available
      ? "Panorama 360° tersedia"
      : "Panorama belum tersedia";
    const openButton = $("#map-open-scene");
    openButton.disabled = !available;
    openButton.textContent = available ? "Buka panorama" : "Belum tersedia";
    card.hidden = false;
  }

  const guideCard = $(".tutorial-guide-card");
  const spotlight = $(".spotlight");
  const guideTargets = { map: "#map-list-toggle", gesture: "#viewer", locations: "#focus-search", info: "#open-place-info" };

  function closeTutorialGuide(markComplete = false) {
    tutorialGuide.hidden = true;
    tutorialSession = false;
    tutorialStep = "";
    if (markComplete) localStorage.setItem(TUTORIAL_COMPLETE_KEY, "true");
  }

  function updateGestureHint() {
    const touch = window.matchMedia("(pointer: coarse)").matches || isPhoneLayout();
    $("#drag-hint-copy").textContent = touch ? "Leret untuk lihat" : "Seret untuk lihat";
    return touch;
  }

  function positionSpotlight() {
    if (tutorialGuide.hidden || !guideCard.offsetWidth) return;
    const rect = $(guideTargets[tutorialStep]).getBoundingClientRect();
    const { clientWidth: w, clientHeight: h } = tutorialGuide;
    const gesture = tutorialStep === "gesture";
    const width = gesture ? Math.min(w * .64, 380) : rect.width + 12;
    const height = gesture ? Math.min(h * .21, 160) : rect.height + 12;
    const left = gesture ? (w - width) / 2 : rect.left - 6;
    const top = gesture ? Math.min(h * .29, h - height - guideCard.offsetHeight - 30) : rect.top - 6;
    Object.assign(spotlight.style, {
      left: left + "px", top: top + "px", width: width + "px", height: height + "px",
      borderRadius: tutorialStep === "info" ? "50%" : "18px"
    });
    const x = left + (width - guideCard.offsetWidth) / 2;
    const below = top + height + 16;
    guideCard.style.left = Math.max(12, Math.min(x, w - guideCard.offsetWidth - 12)) + "px";
    guideCard.style.top = Math.max(8, Math.min(below, h - guideCard.offsetHeight - 8)) + "px";
  }

  function showTutorialStep(step) {
    const touch = updateGestureHint();
    const steps = {
      map: ["Pilih lokasi pertama", "Buka Lokasi dan pilih tempat dengan panorama 360°. Anda juga boleh terus pilih pin pada peta.", "Buka senarai lokasi"],
      gesture: ["Lihat sekeliling", touch ? "Leret ruang yang terang dengan satu jari. Gunakan anak panah untuk bergerak ke ruang lain." : "Klik dan seret dalam ruang yang terang. Gunakan anak panah untuk bergerak ke ruang lain.", "Teruskan"],
      locations: ["Tukar lokasi", "Buka Lokasi untuk melihat senarai tempat dan misi. Kemudian kembali ke panorama.", "Buka Lokasi"],
      info: ["Kenali tempat ini", "Tekan ikon i untuk membaca maklumat tempat. Selepas tutorial, gunakan Semak lokasi ini untuk menjawab misi.", "Mula misi"]
    };
    tutorialStep = step;
    const [title, copy, action] = steps[step];
    $("#tutorial-guide-count").textContent = "Langkah " + (Object.keys(steps).indexOf(step) + 1) + " daripada 4";
    $("#tutorial-guide-title").textContent = title;
    $("#tutorial-guide-copy").textContent = copy;
    $("#tutorial-guide-continue").textContent = action;
    tutorialGuide.hidden = false;
    positionSpotlight();
  }

  function continueTutorialGuide() {
    if (tutorialStep === "map") {
      tutorialGuide.hidden = true;
      tutorialStep = "";
    } else if (tutorialStep === "gesture") showTutorialStep("locations");
    else if (tutorialStep === "locations") $("#focus-search").click();
    else closeTutorialGuide(true);
  }

  let guideDrag;
  viewer.addEventListener("pointerdown", event => {
    if (tutorialStep === "gesture" && !event.target.closest("button")) guideDrag = event;
  }, true);
  window.addEventListener("pointerup", event => {
    if (tutorialStep === "gesture" && guideDrag?.pointerId === event.pointerId &&
        Math.hypot(event.clientX - guideDrag.clientX, event.clientY - guideDrag.clientY) > 24) {
      showTutorialStep("locations");
    }
    guideDrag = null;
  }, true);

  function showPanoramaTutorialIfActive() {
    if (tutorialSession && !tutorialStep) showTutorialStep("gesture");
  }

  function openCampusMap({ replayTutorial = false } = {}) {
    siteTourOpenRequest += 1;
    siteTourActive = false;
    tour.classList.remove("is-site-tour");
    marzipanoPano.hidden = true;
    canvas.hidden = false;
    home.hidden = true;
    tour.hidden = true;
    savedBackdrop.hidden = true;
    campusMapScreen.hidden = false;
    setMapListOpen(false);
    resetMapView();
    renderMapMarkers();
    renderMapLocationList();
    renderMapSelectedDetails();
    if (replayTutorial || !localStorage.getItem(TUTORIAL_COMPLETE_KEY)) {
      tutorialSession = true;
      showTutorialStep("map");
    } else {
      closeTutorialGuide(false);
    }
  }

  function setMapListOpen(isOpen) {
    campusMapScreen.classList.toggle("is-list-open", isOpen);
    const toggle = $("#map-list-toggle");
    toggle.setAttribute("aria-expanded", String(isOpen));
    toggle.setAttribute("aria-label", isOpen ? "Tutup senarai lokasi" : "Buka senarai lokasi");
  }

  // Tour navigation and scene details.
  function revealMissionArea(group) {
    const location = mapLocations.find(item => item.panoramaGroup === group);
    $("#map-location-search").value = "";
    $('[data-map-filter="all"]').click();
    openCampusMap();
    selectMapLocation(location);
    focusMapLocation(location);
    const pin = document.querySelector('[data-location-id="' + location.id + '"] .map-pin');
    pin.classList.add("hunt-target");
    pin.focus({ preventScroll: true });
    showToast("Pilih pin yang disorot untuk meneroka kawasan ini.");
  }

  function renderLocations() {
    const query = $("#location-search").value.trim().toLocaleLowerCase("ms");
    const list = $("#location-list");
    list.replaceChildren();
    const results = Object.values(scenes).filter((scene) => {
      const textMatch = !query || (scene.searchText || scene.title.toLocaleLowerCase("ms")).includes(query);
      const categoryMatch = category === "Semua" || scene.category === category;
      return textMatch && categoryMatch;
    }).sort((a, b) => (a.group || "kampus").localeCompare(b.group || "kampus"));
    if (!results.length) {
      const empty = document.createElement("p");
      empty.className = "no-results";
      empty.textContent = "Tiada lokasi ditemui. Cuba carian lain.";
      list.append(empty);
      return;
    }
    results.forEach((scene) => {
      const button = makeLocationButton(scene);
      button.addEventListener("click", () => {
        if (scene.exportSceneId) openSiteTourScene(scene.id);
        else openTour(scene.id);
        closeLocationDrawer();
      });
      list.append(button);
    });
  }

  function setSceneCopy(scene) {
    $("#hunt-feedback").textContent = "";
    $("#scene-category").textContent = SCENE_CATEGORY_LABELS[scene.category] || "KAMPUS RAUB";
    $("#scene-title").textContent = scene.title;
    $("#scene-subtitle").textContent = scene.subtitle;
    const previewImage = getScenePreviewImage(scene);
    $("#viewer-thumb").src = previewImage;
    $("#drawer-current-thumb").src = previewImage;
    $("#viewer-card-title").textContent = scene.title;
    $("#viewer-card-subtitle").textContent = scene.placeSubtitle;
    updateSaveButton();
  }

  function updateSaveButton() {
    const isSaved = savedScenes.has(activeScene.id);
    [$("#toggle-save"), $("#info-save")].forEach((button) => {
      button.textContent = isSaved ? "♥" : "♡";
      button.classList.toggle("is-saved", isSaved);
      button.setAttribute("aria-label", isSaved ? "Buang lokasi daripada simpanan" : "Simpan lokasi");
    });
  }

  function toggleSavedScene() {
    if (savedScenes.has(activeScene.id)) savedScenes.delete(activeScene.id);
    else savedScenes.add(activeScene.id);
    try {
      window.localStorage.setItem("uitm-raub-saved-locations", JSON.stringify([...savedScenes]));
    } catch (error) {
      showToast("Lokasi ini disimpan untuk sesi ini.");
    }
    updateSaveButton();
    showToast(savedScenes.has(activeScene.id) ? "Lokasi disimpan." : "Lokasi dibuang daripada simpanan.");
  }

  function getScenePreviewImage(scene) {
    if (scene.thumbnail) return scene.thumbnail;
    if (scene.id === "dataran") return "./panorama-studio-thumbnails/dataran-360.jpg";
    return scene.image.replace("./panorama-studio-assets/", "./panorama-studio-thumbnails/");
  }

  function makeLocationButton(scene) {
    const button = document.createElement("button");
    button.className = "location-button";
    button.type = "button";
    const thumb = document.createElement("span");
    thumb.className = "location-thumb";
    const image = document.createElement("img");
    image.src = getScenePreviewImage(scene);
    image.alt = "";
    image.loading = "lazy";
    image.decoding = "async";
    thumb.append(image);
    const copy = document.createElement("span");
    copy.className = "location-copy";
    const title = document.createElement("strong");
    title.textContent = scene.title;
    const label = document.createElement("small");
    label.textContent = scene.placeSubtitle;
    copy.append(title, label);
    const arrow = document.createElement("span");
    arrow.className = "location-arrow";
    arrow.setAttribute("aria-hidden", "true");
    arrow.textContent = "›";
    button.append(thumb, copy, arrow);
    return button;
  }

  function renderSaved() {
    const list = $("#saved-list");
    list.replaceChildren();
    const items = Object.values(scenes).filter((scene) => savedScenes.has(scene.id));
    if (!items.length) {
      const empty = document.createElement("div");
      empty.className = "saved-empty";
      const title = document.createElement("strong");
      title.textContent = "Belum ada lokasi disimpan";
      empty.append(title, "Dalam panorama, tekan ikon hati untuk menyimpan tempat yang anda suka.");
      list.append(empty);
      return;
    }
    items.forEach((scene) => {
      const button = makeLocationButton(scene);
      button.addEventListener("click", () => {
        savedBackdrop.hidden = true;
        if (scene.exportSceneId) openSiteTourScene(scene.id);
        else openTour(scene.id);
      });
      list.append(button);
    });
  }

  function openTour(sceneId, fromMap = null) {
    siteTourOpenRequest += 1;
    closeLocationDrawer();
    siteTourActive = false;
    tour.classList.remove("is-site-tour");
    marzipanoPano.hidden = true;
    canvas.hidden = false;
    home.hidden = true;
    campusMapScreen.hidden = true;
    savedBackdrop.hidden = true;
    tour.hidden = false;
    if (fromMap !== null) returnToMap = fromMap;
    $("#exit-tour").lastElementChild.textContent = returnToMap ? "Peta" : "Menu";
    $("#exit-tour").setAttribute("aria-label", returnToMap ? "Kembali ke peta kampus" : "Kembali ke menu utama");
    loadScene(sceneId || "dataran");
    resizePanoramaViewer();
    window.requestAnimationFrame(resizePanoramaViewer);
    startRenderLoop();
  }

  async function openSiteTourScene(sceneId) {
    const request = ++siteTourOpenRequest;
    closeLocationDrawer();
    home.hidden = true;
    campusMapScreen.hidden = true;
    savedBackdrop.hidden = true;
    tour.hidden = false;
    returnToMap = true;
    siteTourActive = true;
    tour.classList.add("is-site-tour");
    canvas.hidden = true;
    marzipanoPano.hidden = false;
    loadingNote.textContent = "Memuat panorama…";
    loadingNote.hidden = false;
    $("#exit-tour").lastElementChild.textContent = "Peta";
    $("#exit-tour").setAttribute("aria-label", "Kembali ke peta kampus");

    try {
      await ensureSiteTourProject();
      if (request !== siteTourOpenRequest) return;
      const scene = scenes[sceneId];
      if (!scene?.exportSceneId) throw new Error("Scene panorama tidak ditemui.");
      if (!siteTourEngine) {
        siteTourEngine = window.createUiTMTourEngine(siteTourProject, {
          container: marzipanoPano,
          onSceneChange: handleSiteSceneChange,
          onInfoHotspot: handleSiteInfoHotspot
        });
      }
      siteTourEngine.openScene(scene.exportSceneId);
      window.requestAnimationFrame(() => siteTourEngine?.resize());
      window.setTimeout(() => {
        if (request === siteTourOpenRequest) loadingNote.hidden = true;
      }, 650);
    } catch (error) {
      if (request !== siteTourOpenRequest) return;
      console.error("UiTM panorama tour could not be opened:", error);
      loadingNote.textContent = "Panorama tidak dapat dimuatkan. Semak fail export tour dan cuba semula.";
      loadingNote.hidden = false;
      showToast("Panorama tidak dapat dimuatkan.");
    }
  }

  function ensureSiteTourProject() {
    if (siteTourProject) return Promise.resolve(siteTourProject);
    if (siteTourLoadPromise) return siteTourLoadPromise;
    siteTourLoadPromise = fetch("./web-tour-export/campus-v2/scenes.json")
      .then((response) => {
        if (!response.ok) throw new Error("Fail data panorama tidak dapat dibuka.");
        return response.json();
      })
      .then((project) => {
        if (!window.Marzipano || typeof window.createUiTMTourEngine !== "function") {
          throw new Error("Enjin panorama tidak tersedia.");
        }
        const records = Array.isArray(project.scenes) ? project.scenes : [];
        records.forEach((record) => {
          const id = record.siteId || record.id;
          const building = buildingNames.get(record.siteGroup);
          const categoryName = { ptar: "Perpustakaan", "bahagian-pengurusan": "Bahagian Pengurusan" }[record.siteGroup] || "Kampus";
          const isCampusEntry = categoryName === "Kampus" && siteTourEntryScenes[record.siteGroup] === id;
          const title = isCampusEntry ? building : record.siteTitle;
          record.siteTitle = title;
          const image = "./web-tour-export/" + record.image;
          const adapted = {
            id,
            exportSceneId: record.id,
            searchText: [title, categoryName, building, record.title, ...record.infoHotspots.map(h => h.title)]
              .join(" ").toLocaleLowerCase("ms"),
            title,
            category: categoryName,
            group: record.siteGroup,
            subtitle: "Pemandangan 360° di " + title + ".",
            placeSubtitle: title === building ? "UiTM Kampus Raub" : building || "Kampus Raub",
            image,
            thumbnail: "./web-tour-export/campus-v2/thumb-" + record.image.split("/").pop(),
            description: record.infoHotspots?.find((hotspot) => hotspot.text)?.text || "Pemandangan 360° di " + title + ".",
            hours: "",
            facilities: [],
            initialViewParameters: record.initialViewParameters || {},
            hotspots: [],
            exportRecord: record
          };
          scenes[id] = adapted;
          siteSceneByExportId.set(record.id, adapted);
        });
        siteTourProject = { ...project, scenes: records };
        return siteTourProject;
      })
      .catch((error) => {
        siteTourLoadPromise = null;
        throw error;
      });
    return siteTourLoadPromise;
  }

  function handleSiteSceneChange(record) {
    const scene = siteSceneByExportId.get(record.id);
    if (!scene) return;
    activeScene = scene;
    category = scene.category;
    document.querySelectorAll(".category-button").forEach((button) => {
      button.classList.toggle("is-selected", button.dataset.category === category);
    });
    setSceneCopy(scene);
    renderLocations();
    showPanoramaTutorialIfActive();
  }

  function handleSiteInfoHotspot(record, hotspot, button) {
    const scene = siteSceneByExportId.get(record.id);
    if (!scene) return;
    readInfo.add(scene.id);
    button.classList.add("is-read");
    openInfo(scene.id, { infoTitle: hotspot.title, infoText: hotspot.text });
  }

  function openTutorial() {
    openCampusMap({ replayTutorial: true });
  }

  // Panorama rendering and texture handling.
  function loadScene(sceneId) {
    const scene = scenes[sceneId];
    if (!scene) {
      showToast("Scene panorama ini tidak ditemui dalam projek.");
      return;
    }
    const loadToken = ++sceneLoadToken;
    activeScene = scene;
    const initialView = scene.initialViewParameters || {};
    yaw = Number(initialView.yaw) || 0;
    pitch = Number(initialView.pitch) || 0;
    fov = initialView.fov ? initialView.fov * 180 / Math.PI : DEFAULT_SCENE_FOV;
    targetYaw = yaw;
    targetPitch = pitch;
    setSceneCopy(scene);
    createHotspots(scene);
    loadingNote.textContent = "Memuat panorama…";
    loadingNote.hidden = false;
    if (fallbackMode) {
      loadFallbackScene(scene, loadToken);
      renderLocations();
      return;
    }
    const image = new Image();
    image.onload = () => {
      if (loadToken !== sceneLoadToken) return;
      if (!gl) {
        enableCanvasFallback();
        return;
      }
      try {
        uploadPanoramaTexture(image);
        textureLoaded = true;
        loadingNote.hidden = true;
        draw();
        showPanoramaTutorialIfActive();
      } catch (error) {
        console.warn("Panorama texture upload failed:", error.message);
        enableCanvasFallback();
        showToast("Imej dibuka dalam mod panorama seret.");
      }
    };
    image.onerror = () => {
      if (loadToken !== sceneLoadToken) return;
      loadingNote.textContent = "Imej panorama gagal dimuatkan. Semak fail scene dan cuba lagi.";
      loadingNote.hidden = false;
      enableCanvasFallback();
      showToast("Imej panorama tidak dapat dimuatkan.");
    };
    image.src = scene.image;
    renderLocations();
  }

  function uploadPanoramaTexture(image) {
    const maxTextureSize = gl.getParameter(gl.MAX_TEXTURE_SIZE);
    const textureSource = getPanoramaTextureSource(image, maxTextureSize);
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    for (let attempt = 0; attempt < 4 && gl.getError() !== gl.NO_ERROR; attempt += 1) {}
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, textureSource);
    if (gl.getError() !== gl.NO_ERROR) throw new Error("Panorama exceeds the device texture limit.");
  }

  function getPanoramaTextureSource(image, maxTextureSize) {
    const largestPowerOfTwoAtMost = (value) => 2 ** Math.floor(Math.log2(value));
    const textureWidthLimit = largestPowerOfTwoAtMost(Math.min(image.naturalWidth, maxTextureSize));
    const textureHeightLimit = largestPowerOfTwoAtMost(Math.min(image.naturalHeight, maxTextureSize));
    const scale = Math.min(
      1,
      textureWidthLimit / image.naturalWidth,
      textureHeightLimit / image.naturalHeight
    );
    const textureWidth = Math.max(1, Math.floor(image.naturalWidth * scale));
    const textureHeight = Math.max(1, Math.floor(image.naturalHeight * scale));
    if (textureWidth === image.naturalWidth && textureHeight === image.naturalHeight) return image;

    const resized = document.createElement("canvas");
    resized.width = textureWidth;
    resized.height = textureHeight;
    const context = resized.getContext("2d");
    if (!context) throw new Error("Could not resize panorama for this device.");

    context.imageSmoothingEnabled = true;
    context.imageSmoothingQuality = "high";
    context.drawImage(image, 0, 0, resized.width, resized.height);
    return resized;
  }

  function compileShader(context, type, source) {
    const shader = context.createShader(type);
    context.shaderSource(shader, source);
    context.compileShader(shader);
    if (!context.getShaderParameter(shader, context.COMPILE_STATUS)) {
      const message = context.getShaderInfoLog(shader) || "Ralat shader";
      context.deleteShader(shader);
      throw new Error(message);
    }
    return shader;
  }

  function initPanorama() {
    try {
      gl = canvas.getContext("webgl", { antialias: true, alpha: false }) || canvas.getContext("experimental-webgl");
      if (!gl) throw new Error("WebGL tidak tersedia");
      canvas.addEventListener("webglcontextlost", (event) => {
        event.preventDefault();
        enableCanvasFallback();
        showToast("Paparan bertukar ke mod panorama seret.");
      });
      const vertexSource = `
        attribute vec2 aPosition;
        varying vec2 vUv;
        void main() {
          vUv = aPosition * 0.5 + 0.5;
          gl_Position = vec4(aPosition, 0.0, 1.0);
        }
      `;
      const fragmentSource = `
        precision mediump float;
        uniform sampler2D uImage;
        uniform vec2 uResolution;
        uniform float uYaw;
        uniform float uPitch;
        uniform float uFov;
        varying vec2 vUv;
        const float PI = 3.141592653589793;

        void main() {
          vec2 p = vUv * 2.0 - 1.0;
          p.x *= uResolution.x / uResolution.y;
          float f = 1.0 / tan(radians(uFov) * 0.5);
          vec3 ray = normalize(vec3(p.x, p.y, f));
          float cp = cos(uPitch);
          float sp = sin(uPitch);
          // Match the yaw-right, pitch-up convention used by the project JSON.
          ray = vec3(ray.x, ray.y * cp + ray.z * sp, -ray.y * sp + ray.z * cp);
          float cy = cos(uYaw);
          float sy = sin(uYaw);
          ray = vec3(ray.x * cy + ray.z * sy, ray.y, -ray.x * sy + ray.z * cy);
          float lon = atan(ray.x, ray.z);
          float lat = asin(clamp(ray.y, -1.0, 1.0));
          vec2 uv = vec2(0.5 + lon / (2.0 * PI), 0.5 + lat / PI);
          gl_FragColor = texture2D(uImage, uv);
        }
      `;
      const vertex = compileShader(gl, gl.VERTEX_SHADER, vertexSource);
      const fragment = compileShader(gl, gl.FRAGMENT_SHADER, fragmentSource);
      program = gl.createProgram();
      gl.attachShader(program, vertex);
      gl.attachShader(program, fragment);
      gl.bindAttribLocation(program, 0, "aPosition");
      gl.linkProgram(program);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program) || "Ralat program");
      gl.useProgram(program);
      const buffer = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 1,-1, -1,1, 1,1]), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0);
      gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      texture = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.uniform1i(gl.getUniformLocation(program, "uImage"), 0);
      resizeCanvas();
      startRenderLoop();
    } catch (error) {
      enableCanvasFallback();
      console.warn("Panorama WebGL fallback:", error.message);
    }
  }

  function enableCanvasFallback() {
    if (fallbackMode) return;
    fallbackMode = true;
    gl = null;
    textureLoaded = false;
    canvas.hidden = true;
    fallbackCanvas = document.createElement("canvas");
    fallbackCanvas.id = "pano-fallback-canvas";
    fallbackCanvas.setAttribute("aria-label", "Panorama 360 darjah");
    viewer.insertBefore(fallbackCanvas, canvas);
    fallbackContext = fallbackCanvas.getContext("2d", { alpha: false });
    if (!fallbackContext) {
      showFallbackError("Pelayar ini tidak menyokong paparan panorama.");
      return;
    }
    if (!fallbackImage) {
      fallbackImage = new Image();
      fallbackImage.onload = () => {
        const token = Number(fallbackImage.dataset.loadToken);
        if (token !== sceneLoadToken || fallbackImage.dataset.sceneId !== activeScene?.id) return;
        try {
          const source = document.createElement("canvas");
          const scale = Math.min(
            1,
            MAX_FALLBACK_IMAGE_WIDTH / fallbackImage.naturalWidth,
            MAX_FALLBACK_IMAGE_HEIGHT / fallbackImage.naturalHeight
          );
          source.width = Math.max(1, Math.round(fallbackImage.naturalWidth * scale));
          source.height = Math.max(1, Math.round(fallbackImage.naturalHeight * scale));
          const sourceContext = source.getContext("2d", { willReadFrequently: true });
          if (!sourceContext) throw new Error("Canvas 2D tidak tersedia.");
          sourceContext.imageSmoothingQuality = "high";
          sourceContext.drawImage(fallbackImage, 0, 0, source.width, source.height);
          fallbackPixels = sourceContext.getImageData(0, 0, source.width, source.height).data;
          fallbackWidth = source.width;
          fallbackHeight = source.height;
          fallbackLastFrame = 0;
          loadingNote.hidden = true;
          resizePanoramaViewer();
          showPanoramaTutorialIfActive();
        } catch (error) {
          console.warn("Panorama 2D fallback failed:", error.message);
          showFallbackError("Browser menyekat imej kerana laman dibuka sebagai fail. Jalankan open-preview.bat dalam folder projek.");
        }
      };
      fallbackImage.onerror = () => {
        if (Number(fallbackImage.dataset.loadToken) !== sceneLoadToken) return;
        loadingNote.textContent = "Imej panorama gagal dimuatkan. Semak fail scene dan cuba lagi.";
        loadingNote.hidden = false;
      };
    }
    if (activeScene) loadFallbackScene(activeScene, sceneLoadToken);
    startRenderLoop();
  }

  function loadFallbackScene(scene, loadToken) {
    if (!fallbackImage) return;
    fallbackPixels = null;
    fallbackImage.dataset.sceneId = scene.id;
    fallbackImage.dataset.loadToken = String(loadToken);
    fallbackImage.src = scene.image;
    if (fallbackImage.complete && fallbackImage.naturalWidth > 0) fallbackImage.onload();
  }

  function showFallbackError(message) {
    fallbackPixels = null;
    spots.querySelectorAll(".spot").forEach((button) => { button.hidden = true; });
    loadingNote.textContent = message;
    loadingNote.hidden = false;
  }

  function resizeFallbackCanvas() {
    const rect = viewer.getBoundingClientRect();
    if (!fallbackCanvas || !rect.width || !rect.height) return;
    const scale = Math.min(
      1,
      MAX_FALLBACK_RENDER_WIDTH / rect.width,
      MAX_FALLBACK_RENDER_HEIGHT / rect.height
    );
    fallbackCanvas.width = Math.max(1, Math.round(rect.width * scale));
    fallbackCanvas.height = Math.max(1, Math.round(rect.height * scale));
    fallbackRayWidth = 0;
    fallbackFrame = null;
    renderFallbackPanorama(true);
  }

  function prepareFallbackRays() {
    if (!fallbackCanvas || !fallbackContext) return false;
    const width = fallbackCanvas.width;
    const height = fallbackCanvas.height;
    if (!width || !height) return false;
    if (fallbackRays && fallbackRayWidth === width && fallbackRayHeight === height && fallbackRayFov === fov) return true;
    const halfFov = Math.tan(fov * Math.PI / 360);
    const aspect = width / height;
    const count = width * height;
    const rays = new Float32Array(count * 3);
    let index = 0;
    for (let y = 0; y < height; y += 1) {
      const cameraY = (1 - 2 * (y + 0.5) / height) * halfFov;
      for (let x = 0; x < width; x += 1) {
        const cameraX = (2 * (x + 0.5) / width - 1) * aspect * halfFov;
        const inverseLength = 1 / Math.hypot(cameraX, cameraY, 1);
        rays[index++] = cameraX * inverseLength;
        rays[index++] = cameraY * inverseLength;
        rays[index++] = inverseLength;
      }
    }
    fallbackRays = rays;
    fallbackRayWidth = width;
    fallbackRayHeight = height;
    fallbackRayFov = fov;
    return true;
  }

  function renderFallbackPanorama(force = false, now = performance.now()) {
    if (!fallbackMode || !fallbackPixels || !fallbackContext || !fallbackCanvas) return;
    if (!force && now - fallbackLastFrame < FALLBACK_FRAME_INTERVAL) return;
    if (!prepareFallbackRays()) return;
    const width = fallbackCanvas.width;
    const height = fallbackCanvas.height;
    if (!fallbackFrame || fallbackFrame.width !== width || fallbackFrame.height !== height) {
      fallbackFrame = fallbackContext.createImageData(width, height);
    }
    const output = fallbackFrame.data;
    const cy = Math.cos(yaw), sy = Math.sin(yaw);
    const cp = Math.cos(pitch), sp = Math.sin(pitch);
    let rayIndex = 0;
    let pixelIndex = 0;
    for (let i = 0; i < width * height; i += 1) {
      const rx = fallbackRays[rayIndex++];
      const ry = fallbackRays[rayIndex++];
      const rz = fallbackRays[rayIndex++];
      const pitchedY = ry * cp + rz * sp;
      const pitchedZ = -ry * sp + rz * cp;
      const worldX = rx * cy + pitchedZ * sy;
      const worldY = pitchedY;
      const worldZ = -rx * sy + pitchedZ * cy;
      const longitude = Math.atan2(worldX, worldZ);
      const latitude = Math.asin(Math.max(-1, Math.min(1, worldY)));
      const sourceX = Math.floor((longitude / (2 * Math.PI) + 0.5) * fallbackWidth) % fallbackWidth;
      const sourceY = Math.max(0, Math.min(fallbackHeight - 1, Math.floor((0.5 - latitude / Math.PI) * fallbackHeight)));
      const sourceIndex = (sourceY * fallbackWidth + sourceX) * 4;
      output[pixelIndex++] = fallbackPixels[sourceIndex];
      output[pixelIndex++] = fallbackPixels[sourceIndex + 1];
      output[pixelIndex++] = fallbackPixels[sourceIndex + 2];
      output[pixelIndex++] = 255;
    }
    fallbackContext.putImageData(fallbackFrame, 0, 0);
    fallbackLastFrame = now;
    positionHotspots();
  }

  function resizeCanvas() {
    if (!gl) return;
    const rect = viewer.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.max(1, Math.round(rect.width * ratio));
    canvas.height = Math.max(1, Math.round(rect.height * ratio));
    gl.viewport(0, 0, canvas.width, canvas.height);
    draw();
  }

  function resizePanoramaViewer() {
    if (tour.hidden) return;
    if (siteTourActive) {
      siteTourEngine?.resize();
      return;
    }
    if (fallbackMode) {
      resizeFallbackCanvas();
      positionHotspots();
      return;
    }
    resizeCanvas();
    positionHotspots();
  }

  function draw() {
    if (!gl || !program || !textureLoaded) return;
    gl.useProgram(program);
    gl.uniform2f(gl.getUniformLocation(program, "uResolution"), canvas.width, canvas.height);
    gl.uniform1f(gl.getUniformLocation(program, "uYaw"), yaw);
    gl.uniform1f(gl.getUniformLocation(program, "uPitch"), pitch);
    gl.uniform1f(gl.getUniformLocation(program, "uFov"), fov);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    positionHotspots();
  }

  function startRenderLoop() {
    if (renderLoopStarted) return;
    renderLoopStarted = true;
    window.requestAnimationFrame(frame);
  }

  function frame(now) {
    if (tour.hidden) {
      renderLoopStarted = false;
      previousFrameTime = 0;
      return;
    }
    const elapsed = previousFrameTime ? Math.min(50, now - previousFrameTime) : 16.667;
    const easing = dragState ? 1 : 1 - Math.pow(0.24, elapsed / 16.667);
    const yawGap = targetYaw - yaw;
    const pitchGap = targetPitch - pitch;
    const moving = Math.abs(yawGap) > 0.0004 || Math.abs(pitchGap) > 0.0004;
    if (moving) {
      yaw = Math.abs(yawGap) <= 0.0004 ? targetYaw : yaw + yawGap * easing;
      pitch = Math.abs(pitchGap) <= 0.0004 ? targetPitch : pitch + pitchGap * easing;
      if (fallbackMode) renderFallbackPanorama(false, now);
      else draw();
      previousFrameTime = now;
      window.requestAnimationFrame(frame);
      return;
    }
    renderLoopStarted = false;
    previousFrameTime = 0;
    if (fallbackMode) renderFallbackPanorama(true, now);
  }

  // Panorama hotspots and place information.
  function positionHotspots() {
    if (!activeScene) return;
    if (fallbackMode && !fallbackPixels) {
      spots.querySelectorAll(".spot").forEach((button) => { button.hidden = true; });
      return;
    }
    const rect = viewer.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const aspect = rect.width / rect.height;
    const halfFov = Math.tan(fov * Math.PI / 360);
    const cy = Math.cos(yaw), sy = Math.sin(yaw);
    const cp = Math.cos(pitch), sp = Math.sin(pitch);
    Array.from(spots.children).forEach((button) => {
      const lon = Number(button.dataset.lon) * Math.PI / 180;
      const lat = Number(button.dataset.lat) * Math.PI / 180;
      const wx = Math.sin(lon) * Math.cos(lat);
      const wy = Math.sin(lat);
      const wz = Math.cos(lon) * Math.cos(lat);
      const x1 = wx * cy - wz * sy;
      const z1 = wx * sy + wz * cy;
      // Inverse camera rotation: project the JSON hotspot onto the canvas.
      const ly = wy * cp - z1 * sp;
      const lz = wy * sp + z1 * cp;
      const lx = x1;
      if (lz <= 0.04) {
        button.hidden = true;
        return;
      }
      const nx = lx / (lz * halfFov * aspect);
      const ny = ly / (lz * halfFov);
      if (Math.abs(nx) > 1.4 || Math.abs(ny) > 1.4) {
        button.hidden = true;
        return;
      }
      button.hidden = false;
      const x = (nx + 1) * rect.width / 2;
      button.classList.toggle("spot-label-left", x > rect.width * 0.62);
      button.style.left = x + "px";
      button.style.top = ((1 - ny) * rect.height / 2 + rect.height * HOTSPOT_VERTICAL_OFFSET) + "px";
    });
  }

  function createHotspots(scene) {
    spots.replaceChildren();
    scene.hotspots.forEach((hotspot) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "spot " + (hotspot.type === "nav" ? "spot-nav" : "spot-info");
      if (hotspot.type === "info" && readInfo.has(scene.id)) button.classList.add("is-read");
      button.setAttribute("aria-label", hotspot.label);
      button.dataset.lon = String(hotspot.lon);
      button.dataset.lat = String(hotspot.lat);
      button.dataset.rotation = String(hotspot.rotation ?? 0);
      const icon = document.createElement("span");
      icon.className = "spot-icon";
      if (hotspot.type === "nav") {
        icon.setAttribute("aria-hidden", "true");
        const rotation = Number(hotspot.rotation);
        icon.style.setProperty("--hotspot-rotation", `${Number.isFinite(rotation) ? rotation : 0}deg`);
        const arrow = document.createElement("img");
        arrow.className = "spot-arrow-image";
        arrow.src = HOTSPOT_ARROW_IMAGE;
        arrow.alt = "";
        arrow.draggable = false;
        icon.append(arrow);
      } else {
        icon.textContent = "i";
      }
      const label = document.createElement("span");
      label.className = "spot-label";
      label.textContent = hotspot.label;
      button.append(icon, label);
      button.addEventListener("click", (event) => {
        event.stopPropagation();
        if (hotspot.type === "nav") openSiteTourScene(hotspot.target);
        else {
          readInfo.add(scene.id);
          button.classList.add("is-read");
          openInfo(scene.id, hotspot);
        }
      });
      spots.append(button);
    });
    positionHotspots();
  }

  function openInfo(sceneId, hotspot = null) {
    const scene = scenes[sceneId];
    if (!scene) return;
    $("#info-title").textContent = hotspot?.infoTitle || scene.title;
    $("#info-description").textContent = hotspot?.infoText || scene.description;
    $("#info-hours").textContent = scene.hours || "";
    $(".hours-box").hidden = !scene.hours;
    $("#modal-photo").style.backgroundImage = 'url("' + scene.image + '")';
    const facilities = $("#facility-list");
    facilities.replaceChildren();
    (scene.facilities || []).forEach((name) => {
      const chip = document.createElement("span");
      chip.className = "facility-chip";
      chip.textContent = name;
      facilities.append(chip);
    });
    $(".facility-block").hidden = !(scene.facilities || []).length;
    infoBackdrop.hidden = false;
    $("#close-info").focus();
  }

  function closeInfo() {
    infoBackdrop.hidden = true;
  }

  function openLocationDrawer() {
    sidebar.inert = false;
    sidebar.setAttribute("aria-hidden", "false");
    sidebar.classList.add("is-open");
    $("#focus-search").setAttribute("aria-expanded", "true");
    $("#drawer-scrim").hidden = false;
    $("#drawer-scrim").classList.add("is-visible");
  }

  function closeLocationDrawer({ restoreFocus = false } = {}) {
    sidebar.classList.remove("is-open");
    sidebar.inert = true;
    sidebar.setAttribute("aria-hidden", "true");
    $("#focus-search").setAttribute("aria-expanded", "false");
    $("#drawer-scrim").classList.remove("is-visible");
    $("#drawer-scrim").hidden = true;
    positionSpotlight();
    if (restoreFocus) $("#focus-search").focus();
  }

  function closeOnBackdropClick(backdrop, close) {
    backdrop.addEventListener("click", (event) => {
      if (event.target === backdrop) close();
    });
  }

  // UI event handlers.
  $("#start-tour").addEventListener("click", () => openCampusMap());
  $("#map-back-home").addEventListener("click", () => {
    closeTutorialGuide(false);
    campusMapScreen.hidden = true;
    setMapListOpen(false);
    home.hidden = false;
  });
  $("#map-list-toggle").addEventListener("click", () => {
    if (tutorialStep === "map") continueTutorialGuide();
    setMapListOpen(!campusMapScreen.classList.contains("is-list-open"));
  });
  $("#map-zoom-in").addEventListener("click", () => zoomMap(0.25));
  $("#map-zoom-out").addEventListener("click", () => zoomMap(-0.25));
  $("#map-zoom-reset").addEventListener("click", resetMapView);
  campusMapStage.addEventListener("wheel", (event) => {
    if (campusMapScreen.hidden) return;
    event.preventDefault();
    zoomMap(event.deltaY < 0 ? 0.12 : -0.12);
  }, { passive: false });
  campusMapStage.addEventListener("pointerdown", (event) => {
    if (event.button !== 0 || event.target.closest(".map-pin,.map-name-tag,.map-zoom-controls")) return;
    mapDragState = {
      x: event.clientX,
      y: event.clientY,
      panX: mapPanX,
      panY: mapPanY,
      pointerId: event.pointerId
    };
    campusMapStage.setPointerCapture(event.pointerId);
    campusMapStage.classList.add("is-dragging");
  });
  campusMapStage.addEventListener("pointermove", (event) => {
    if (!mapDragState || event.pointerId !== mapDragState.pointerId) return;
    mapPanX = mapDragState.panX + event.clientX - mapDragState.x;
    mapPanY = mapDragState.panY + event.clientY - mapDragState.y;
    updateMapTransform();
  });
  const endMapDrag = (event) => {
    if (!mapDragState || event.pointerId !== mapDragState.pointerId) return;
    mapDragState = null;
    campusMapStage.classList.remove("is-dragging");
  };
  campusMapStage.addEventListener("pointerup", endMapDrag);
  campusMapStage.addEventListener("pointercancel", endMapDrag);
  campusMapCanvas.addEventListener("transitionend", (event) => {
    if (event.target === campusMapCanvas && event.propertyName === "transform") positionMapNameTags();
  });
  window.addEventListener("resize", () => {
    if (campusMapScreen.hidden) return;
    const phoneLayout = isPhoneLayout();
    if (phoneLayout !== mapPhoneLayout) {
      mapPhoneLayout = phoneLayout;
      resetMapView();
      setMapListOpen(false);
      return;
    }
    updateMapTransform();
  });
  $("#map-location-search").addEventListener("input", () => {
    keepSelectedLocationVisible();
    renderMapMarkers();
    renderMapLocationList();
    renderMapSelectedDetails();
  });
  document.querySelectorAll(".map-filter-button").forEach((button) => {
    button.setAttribute("aria-pressed", String(button.dataset.mapFilter === mapFilter));
    button.addEventListener("click", () => {
      mapFilter = button.dataset.mapFilter;
      keepSelectedLocationVisible();
      document.querySelectorAll(".map-filter-button").forEach((filterButton) => {
        const selected = filterButton === button;
        filterButton.classList.toggle("is-selected", selected);
        filterButton.setAttribute("aria-pressed", String(selected));
      });
      renderMapMarkers();
      renderMapLocationList();
      renderMapSelectedDetails();
    });
  });
  $("#map-open-scene").addEventListener("click", openSelectedMapLocation);
  $("#open-tutorial").addEventListener("click", openTutorial);
  $("#tutorial-guide-skip").addEventListener("click", () => closeTutorialGuide(true));
  $("#tutorial-guide-continue").addEventListener("click", () => {
    if (tutorialStep === "map") setMapListOpen(true);
    continueTutorialGuide();
  });
  $("#open-saved").addEventListener("click", async () => {
    try {
      await ensureSiteTourProject();
    } catch {
      showToast("Senarai panorama gagal dimuatkan. Cuba lagi.");
      return;
    }
    renderSaved();
    savedBackdrop.hidden = false;
  });
  $("#close-saved").addEventListener("click", () => {
    savedBackdrop.hidden = true;
  });
  closeOnBackdropClick(savedBackdrop, () => {
    savedBackdrop.hidden = true;
  });
  $("#toggle-save").addEventListener("click", toggleSavedScene);
  $("#info-save").addEventListener("click", toggleSavedScene);
  $("#exit-tour").addEventListener("click", () => {
    siteTourOpenRequest += 1;
    siteTourActive = false;
    tour.classList.remove("is-site-tour");
    marzipanoPano.hidden = true;
    canvas.hidden = false;
    loadingNote.hidden = true;
    closeLocationDrawer();
    tour.hidden = true;
    if (returnToMap) {
      campusMapScreen.hidden = false;
      setMapListOpen(false);
      renderMapMarkers();
      renderMapLocationList();
      renderMapSelectedDetails();
      if (tutorialSession) showTutorialStep("map");
    } else {
      closeTutorialGuide(false);
      home.hidden = false;
    }
    returnToMap = false;
  });
  $("#close-sidebar").addEventListener("click", () => closeLocationDrawer({ restoreFocus: true }));
  $("#drawer-scrim").addEventListener("click", () => closeLocationDrawer({ restoreFocus: true }));
  $("#drawer-return").addEventListener("click", () => closeLocationDrawer({ restoreFocus: true }));
  // A panorama swipe can suppress the next synthetic click on touch screens.
  $("#focus-search").addEventListener("touchend", event => {
    if (tutorialStep !== "locations" || event.touches.length) return;
    const { clientX, clientY } = event.changedTouches[0];
    if (!event.currentTarget.contains(document.elementFromPoint(clientX, clientY))) return;
    event.preventDefault();
    event.currentTarget.click();
  }, { passive: false });
  $("#focus-search").addEventListener("click", () => {
    if (tutorialStep === "locations") showTutorialStep("info");
    openLocationDrawer();
    const focusTarget = window.matchMedia("(pointer: coarse)").matches ? $("#close-sidebar") : $("#location-search");
    focusTarget.focus({ preventScroll: true });
  });
  $("#location-search").addEventListener("input", renderLocations);
  document.querySelectorAll(".category-button").forEach((button) => {
    button.addEventListener("click", () => {
      category = button.dataset.category;
      document.querySelectorAll(".category-button").forEach((chip) => {
        chip.classList.toggle("is-selected", chip === button);
      });
      renderLocations();
    });
  });
  $("#open-place-info").addEventListener("click", () => {
    const learning = tutorialStep === "info";
    if (learning) closeTutorialGuide(true);
    openInfo(activeScene.id);
  });
  $("#close-info").addEventListener("click", closeInfo);
  $("#close-info-x").addEventListener("click", closeInfo);
  $("#modal-map").addEventListener("click", () => {
    closeInfo();
    openCampusMap();
  });
  closeOnBackdropClick(infoBackdrop, closeInfo);
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !$("#hunt-dialog").open) {
      if (!infoBackdrop.hidden) closeInfo();
      else if (!savedBackdrop.hidden) savedBackdrop.hidden = true;
      else if (!tutorialGuide.hidden && !sidebar.classList.contains("is-open")) closeTutorialGuide(true);
      else if (campusMapScreen.classList.contains("is-list-open")) setMapListOpen(false);
      else if (sidebar.classList.contains("is-open")) closeLocationDrawer({ restoreFocus: true });
      else if (!tour.hidden && !$("#hunt-panel").hidden) $("#hunt-toggle").click();
    }
  });
  viewer.addEventListener("pointerdown", (event) => {
    if (siteTourActive || tour.hidden || event.target.closest("button, .viewer-place, .hunt")) return;
    event.preventDefault();
    targetYaw = yaw;
    targetPitch = pitch;
    dragState = { x: event.clientX, y: event.clientY, yaw, pitch };
    viewer.setPointerCapture(event.pointerId);
  });
  viewer.addEventListener("pointermove", (event) => {
    if (!dragState) return;
    event.preventDefault();
    const deltaX = event.clientX - dragState.x;
    const deltaY = event.clientY - dragState.y;
    targetYaw = dragState.yaw - deltaX * 0.004;
    targetPitch = Math.max(-1.12, Math.min(1.12, dragState.pitch + deltaY * 0.004));
    startRenderLoop();
  });
  const stopDrag = () => { dragState = null; };
  viewer.addEventListener("pointerup", stopDrag);
  viewer.addEventListener("pointercancel", stopDrag);
  viewer.addEventListener("lostpointercapture", stopDrag);

  window.addEventListener("resize", () => {
    if (tutorialStep) showTutorialStep(tutorialStep);
    else updateGestureHint();
    resizePanoramaViewer();
  });
  if ("ResizeObserver" in window) {
    const viewerResizeObserver = new ResizeObserver(resizePanoramaViewer);
    viewerResizeObserver.observe(viewer);
  }

  window.initCampusHunt({
    entries: siteTourEntryScenes,
    currentScene: () => activeScene.id,
    revealMissionArea,
    closeDrawer: () => closeLocationDrawer()
  });
  updateGestureHint();
  renderMapMarkers();
  renderMapLocationList();
  renderLocations();
  initPanorama();
})();
