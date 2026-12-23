// Marzipano scene playback with the host website's existing hotspot controls.
(() => {
  "use strict";

  function createUiTMTourEngine(project, options) {
    const { container, onSceneChange, onInfoHotspot } = options;
    const viewer = new Marzipano.Viewer(container, {
      controls: { mouseViewMode: "drag" }
    });
    const records = new Map();
    const scenes = Array.isArray(project.scenes) ? project.scenes : [];
    let activeSceneId = null;

    function positionLabels() {
      const bounds = container.getBoundingClientRect();
      if (!bounds.width) return;
      const record = records.get(activeSceneId);
      record?.hotspots.forEach((button) => {
        const buttonBounds = button.getBoundingClientRect();
        button.classList.toggle("spot-label-left", buttonBounds.left - bounds.left > bounds.width * 0.62);
      });
    }

    function makeHotspot(scene, hotspot, kind) {
      const button = document.createElement("button");
      button.className = "spot " + (kind === "link" ? "spot-nav" : "spot-info");
      button.type = "button";

      const target = kind === "link"
        ? scenes.find((targetScene) => targetScene.id === hotspot.targetSceneId)
        : null;
      const labelText = kind === "link"
        ? "Ke " + (target?.siteTitle || target?.title || "scene seterusnya")
        : (hotspot.title || "Maklumat tempat");
      button.setAttribute("aria-label", labelText);
      if (kind === "link") button.title = labelText;

      const icon = document.createElement("span");
      icon.className = "spot-icon";
      if (kind === "link") {
        icon.setAttribute("aria-hidden", "true");
        const rotation = Number(hotspot.rotation);
        icon.style.setProperty("--hotspot-rotation", `${Number.isFinite(rotation) ? rotation : 0}deg`);
        const arrow = document.createElement("img");
        arrow.className = "spot-arrow-image";
        arrow.src = "./figma-assets/hotspot-arrows/11.png";
        arrow.alt = "";
        arrow.draggable = false;
        icon.append(arrow);
      } else {
        icon.textContent = "i";
      }

      const label = document.createElement("span");
      label.className = "spot-label";
      label.textContent = labelText;
      button.append(icon, label);

      if (kind === "link") {
        button.addEventListener("click", (event) => {
          event.stopPropagation();
          openScene(hotspot.targetSceneId);
        });
      } else {
        button.addEventListener("click", (event) => {
          event.stopPropagation();
          onInfoHotspot?.(scene, hotspot, button);
        });
      }

      return button;
    }

    for (const scene of scenes) {
      const width = Math.max(512, Math.min(32768, Number(scene.imageWidth) || 4000));
      const source = Marzipano.ImageUrlSource.fromString("./web-tour-export/" + scene.image);
      const geometry = new Marzipano.EquirectGeometry([{ width }]);
      const initialView = scene.initialViewParameters || { yaw: 0, pitch: 0, fov: Math.PI / 2 };
      const view = new Marzipano.RectilinearView(
        initialView,
        Marzipano.RectilinearView.limit.traditional(width, 100 * Math.PI / 180)
      );
      const viewerScene = viewer.createScene({ source, geometry, view, pinFirstLevel: false });
      const record = { data: scene, viewerScene, hotspots: [] };
      records.set(scene.id, record);

      for (const hotspot of scene.infoHotspots || []) {
        const button = makeHotspot(scene, hotspot, "info");
        record.hotspots.push(button);
        viewerScene.hotspotContainer().createHotspot(
          button,
          { yaw: hotspot.yaw, pitch: hotspot.pitch },
          { perspective: { extraTransforms: "translate(-50%, -50%)" } }
        );
      }
      for (const hotspot of scene.linkHotspots || []) {
        if (!scenes.some((targetScene) => targetScene.id === hotspot.targetSceneId)) continue;
        const button = makeHotspot(scene, hotspot, "link");
        record.hotspots.push(button);
        viewerScene.hotspotContainer().createHotspot(
          button,
          { yaw: hotspot.yaw, pitch: hotspot.pitch },
          { perspective: { extraTransforms: "translate(-50%, -50%)" } }
        );
      }
    }

    function openScene(sceneId) {
      const record = records.get(sceneId);
      if (!record) return false;
      activeSceneId = sceneId;
      record.viewerScene.switchTo({ transitionDuration: 520 });
      onSceneChange?.(record.data);
      window.requestAnimationFrame(positionLabels);
      return true;
    }

    viewer.addEventListener("viewChange", () => window.requestAnimationFrame(positionLabels));

    return {
      openScene,
      resize() {
        viewer.updateSize();
        positionLabels();
      }
    };
  }

  window.createUiTMTourEngine = createUiTMTourEngine;
})();
