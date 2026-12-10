const models = [
  { id: "pinch", name: "PINCH", role: "Salvage walker", file: "01-Pinch",
    info: "Six-legged salvage robot with a pressure pod and twin grippers. 26,628 triangles across 10 mesh parts." },
  { id: "manta", name: "MANTA", role: "Survey submersible", file: "02-Manta",
    info: "Survey submersible with swept hydroplanes, ducted thrusters and a nose-mounted sensor. 21,224 triangles across 7 mesh parts." },
  { id: "siren", name: "SIREN", role: "Seafloor beacon", file: "03-Siren",
    info: "A beacon with an exposed signal core, a maintenance terminal and a basalt base. 26,962 triangles across 6 mesh parts." }
];
const works = new Map(models.map(work => [work.id, work]));
const viewer = document.querySelector("#viewer");
const image = document.querySelector("#viewer-image");
const info = document.querySelector("#viewer-info");
const controls = document.querySelector("#viewer-actions");
const scene = document.querySelector("#viewer-scene");
const status = document.querySelector("#viewer-status");
let opener;
let activeModel;
let modelViewerModule;

function element(tag, className, content) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (content) node.textContent = content;
  return node;
}

function card(work) {
  const button = element("button", "tile");
  button.type = "button";
  button.dataset.work = work.id;
  const media = element("span", "media");
  const preview = element("img");
  preview.alt = "";
  preview.loading = "lazy";
  preview.decoding = "async";
  preview.src = `media/${work.file}.jpg`;
  media.append(preview);
  const label = element("span", "tile-info");
  label.append(element("span", "tile-name", work.name), element("span", "tile-note", work.role));
  button.append(media, label);
  return button;
}

function action(label, pressed, run) {
  const button = element("button", "", label);
  button.type = "button";
  if (pressed !== null) button.setAttribute("aria-pressed", String(pressed));
  button.addEventListener("click", run);
  controls.append(button);
  return button;
}

function stopModel() {
  activeModel = null;
  scene.replaceChildren();
  status.hidden = true;
}

async function showModel(work) {
  const model = element("model-viewer");
  model.setAttribute("alt", `Interactive 3D model of ${work.name}`);
  model.setAttribute("camera-controls", "");
  model.setAttribute("camera-orbit", "36deg 68deg 91%");
  model.setAttribute("zoom-sensitivity", "0.65");
  model.setAttribute("touch-action", "none");
  model.setAttribute("interaction-prompt", "none");
  model.setAttribute("shadow-intensity", "0.9");
  model.setAttribute("exposure", "1.1");
  model.setAttribute("poster", `media/${work.file}.jpg`);
  activeModel = model;
  status.textContent = "Loading 3D model…";
  status.hidden = false;

  const fallback = () => {
    if (activeModel !== model) return;
    scene.replaceChildren();
    image.hidden = false;
    status.textContent = "3D preview unavailable. Showing the render.";
    status.hidden = false;
  };
  try {
    modelViewerModule ??= import("./vendor/model-viewer-4.4.0.min.js");
    await modelViewerModule;
    if (activeModel !== model) return;
    model.addEventListener("load", () => {
      if (activeModel !== model) return;
      status.textContent = matchMedia("(pointer: coarse)").matches
        ? "Drag to rotate · Pinch to zoom"
        : "Drag to rotate · Scroll to zoom";
    });
    model.addEventListener("error", fallback);
    model.setAttribute("src", `media/${work.file}.glb`);
    scene.replaceChildren(model);
    image.hidden = true;
  } catch {
    fallback();
  }
}

function openWork(work, trigger) {
  opener = trigger;
  controls.replaceChildren();
  document.querySelector("#viewer-type").textContent = "Abyssal Salvage";
  document.querySelector("#viewer-title").textContent = work.name;
  info.textContent = work.info;
  const setView = (view) => {
    if (view === "3d" && activeModel) return;
    stopModel();
    image.src = `media/${work.file}${view === "topology" ? "-Topology" : ""}.jpg`;
    image.alt = `${work.name} ${view === "topology" ? "mesh topology" : "color render"}`;
    image.hidden = false;
    for (const [name, button] of buttons) button.setAttribute("aria-pressed", String(name === view));
    if (view === "3d") showModel(work);
  };
  const buttons = [
    ["3d", action("3D view", true, () => setView("3d"))],
    ["render", action("Render", false, () => setView("render"))],
    ["topology", action("Topology", false, () => setView("topology"))]
  ];
  viewer.showModal();
  setView("3d");
}

document.querySelector("#model-grid").append(...models.map(card));
document.addEventListener("click", (event) => {
  const trigger = event.target.closest("[data-work]");
  if (trigger) openWork(works.get(trigger.dataset.work), trigger);
});
viewer.querySelector(".close").addEventListener("click", () => viewer.close());
viewer.addEventListener("click", (event) => {
  if (event.target === viewer) viewer.close();
});
viewer.addEventListener("close", () => {
  stopModel();
  image.removeAttribute("src");
  opener?.focus();
});
