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
let opener;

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

function openWork(work, trigger) {
  opener = trigger;
  controls.replaceChildren();
  document.querySelector("#viewer-type").textContent = "Abyssal Salvage";
  document.querySelector("#viewer-title").textContent = work.name;
  info.textContent = work.info;
  const setView = (topology) => {
      image.src = `media/${work.file}${topology ? "-Topology" : ""}.jpg`;
      image.alt = `${work.name} ${topology ? "mesh topology" : "color render"}`;
      render.setAttribute("aria-pressed", String(!topology));
      wire.setAttribute("aria-pressed", String(topology));
    };
  const render = action("Render", true, () => setView(false));
  const wire = action("Topology", false, () => setView(true));
  setView(false);
  viewer.showModal();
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
  image.removeAttribute("src");
  opener?.focus();
});
