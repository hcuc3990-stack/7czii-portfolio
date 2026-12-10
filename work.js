const models = [
  { id: "pinch", name: "PINCH", role: "Salvage walker", file: "01-Pinch",
    info: "Six-legged salvage robot with a pressure pod and twin grippers. 26,628 triangles across 10 mesh parts." },
  { id: "manta", name: "MANTA", role: "Survey submersible", file: "02-Manta",
    info: "Survey submersible with swept hydroplanes, ducted thrusters and a nose-mounted sensor. 21,224 triangles across 7 mesh parts." },
  { id: "siren", name: "SIREN", role: "Seafloor beacon", file: "03-Siren",
    info: "A beacon with an exposed signal core, a maintenance terminal and a basalt base. 26,962 triangles across 6 mesh parts." }
];
const works = new Map(models.map(work => [work.id, {
  ...work,
  collection: "Abyssal Salvage",
  src: `media/${work.file}.glb`,
  render: `media/${work.file}.jpg`,
  topology: `media/${work.file}-Topology.jpg`
}]));
const viewer = document.querySelector("#viewer");
const image = document.querySelector("#viewer-image");
const info = document.querySelector("#viewer-info");
const controls = document.querySelector("#viewer-actions");
const scene = document.querySelector("#viewer-scene");
const viewport = scene.parentElement;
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
  const placeholder = () => media.replaceChildren(element("span", "model-placeholder", "Open 3D"));
  if (work.render) {
    const preview = element("img");
    preview.alt = "";
    preview.loading = "lazy";
    preview.decoding = "async";
    preview.addEventListener("error", placeholder, { once: true });
    preview.src = work.render;
    media.append(preview);
  } else {
    placeholder();
  }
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
  viewport.classList.remove("is-3d");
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
  if (work.render) model.setAttribute("poster", work.render);
  activeModel = model;
  status.textContent = "Loading 3D model…";
  status.hidden = false;

  const fallback = () => {
    if (activeModel !== model) return;
    scene.replaceChildren();
    image.hidden = !work.render;
    status.textContent = work.render
      ? "3D preview unavailable. Showing the render."
      : "3D preview unavailable.";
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
    model.setAttribute("src", work.src);
    scene.replaceChildren(model);
    image.hidden = true;
  } catch {
    fallback();
  }
}

function openWork(work, trigger) {
  opener = trigger;
  controls.replaceChildren();
  document.querySelector("#viewer-type").textContent = work.collection;
  document.querySelector("#viewer-title").textContent = work.name;
  info.textContent = work.info;
  const setView = (view) => {
    if (view === "3d" && activeModel) return;
    stopModel();
    const still = view === "topology" ? work.topology : work.render;
    if (still) image.src = still;
    else image.removeAttribute("src");
    image.alt = `${work.name} ${view === "topology" ? "mesh topology" : "color render"}`;
    image.hidden = !still;
    for (const [name, button] of buttons) button.setAttribute("aria-pressed", String(name === view));
    if (view === "3d") {
      viewport.classList.add("is-3d");
      showModel(work);
    }
  };
  const buttons = [["3d", action("3D view", true, () => setView("3d"))]];
  if (work.render) buttons.push(["render", action("Render", false, () => setView("render"))]);
  if (work.topology) buttons.push(["topology", action("Topology", false, () => setView("topology"))]);
  viewer.showModal();
  setView("3d");
}

function showUploadedModels(files, images) {
  const stem = file => file.slice(0, file.lastIndexOf("."));
  const covers = new Map(images.map(file => [stem(file).toLowerCase(), file]));
  const used = new Set();
  const cards = files.filter(file => typeof file === "string" && /^[^/\\]+\.glb$/i.test(file)).map(file => {
    const cover = covers.get(stem(file).toLowerCase());
    if (cover) used.add(cover);
    const work = {
      id: `upload:${file}`,
      name: stem(file).replace(/[-_]+/g, " "),
      role: "Interactive model",
      collection: "3D portfolio",
      src: `work/${encodeURIComponent(file)}`,
      render: cover ? `work/${encodeURIComponent(cover)}` : null
    };
    works.set(work.id, work);
    return card(work);
  });
  if (cards.length) {
    document.querySelector("#additional").hidden = false;
    document.querySelector("#additional-grid").append(...cards);
  }
  return images.filter(file => !used.has(file));
}

document.querySelector("#model-grid").append(...Array.from(works.values(), card));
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
