const featured = [
  ["Phase Bloom.mp4", { title: "Phase Bloom", cover: "phase-bloom.jpg", notes: "Orbiting trails and a sweeping charge halo." }],
  ["Solar Fracture.mp4", { title: "Solar Fracture", cover: "solar-fracture.jpg", notes: "A ground fissure that charges, then throws out sparks and shockwaves." }],
  ["Abyss Gate.mp4", { title: "Abyss Gate", cover: "abyss-gate.jpg", notes: "A pulsing gravity lens with concentric rings and spiraling debris." }]
];
const labels = new Map(featured);
const gallery = document.querySelector("#vfx-grid");
const titleFromFile = file => file.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ");

function showVideos(files) {
  const known = featured.map(([file]) => file).filter(file => files.includes(file));
  const additional = files.filter(file => !labels.has(file));
  gallery.replaceChildren(...[...known, ...additional].map(file => {
    const details = labels.get(file);
    const title = details?.title ?? titleFromFile(file);
    const card = document.createElement("figure");
    const video = document.createElement("video");
    const caption = document.createElement("figcaption");
    video.controls = true;
    video.playsInline = true;
    video.preload = details ? "none" : "metadata";
    video.setAttribute("aria-label", title);
    video.src = `vfx/${encodeURIComponent(file)}${details ? "" : "#t=0.25"}`;
    caption.textContent = title;
    if (details) {
      video.poster = `media/afterlight/${details.cover}`;
      const notes = document.createElement("span");
      notes.textContent = details.notes;
      caption.append(notes);
    }
    card.append(video, caption);
    return card;
  }));
}

function showImages(entries) {
  if (!entries.length) return;
  document.querySelector("#additional").hidden = false;
  document.querySelector("#additional-grid").append(...entries.map(file => {
    const link = document.createElement("a");
    const preview = document.createElement("span");
    const img = document.createElement("img");
    const caption = document.createElement("span");
    const label = titleFromFile(file);
    link.className = "tile";
    link.href = `work/${encodeURIComponent(file)}`;
    preview.className = "media";
    img.src = link.href;
    img.alt = "";
    img.loading = "lazy";
    caption.className = "tile-info tile-name";
    caption.textContent = label;
    preview.append(img);
    link.append(preview, caption);
    return link;
  }));
}

showVideos(featured.map(([file]) => file));
fetch("vfx-index.json")
  .then(response => response.ok ? response.json() : null)
  .then(index => {
    if (!Array.isArray(index?.files)) return;
    const files = index.files.filter(file => typeof file === "string" && /^[^/\\]+\.mp4$/.test(file));
    if (files.length !== featured.length || files.some(file => !labels.has(file))) showVideos(files);
    const images = (index.images ?? []).filter(file => typeof file === "string" && /^[^/\\]+\.(?:png|jpe?g|webp)$/i.test(file));
    showImages(showUploadedModels(index.models ?? [], images));
    const repository = index.repository;
    if (!/^https:\/\/github\.com\/[\w.-]+\/[\w.-]+$/.test(repository)) return;
    const editor = document.querySelector("#editor");
    editor.href = `${repository}/upload/${encodeURIComponent(index.branch || "main")}/vfx`;
    editor.hidden = false;
    const imageEditor = document.querySelector("#image-editor");
    imageEditor.href = `${repository}/upload/${encodeURIComponent(index.branch || "main")}/work`;
    imageEditor.hidden = false;
  })
  .catch(() => { /* The same portfolio can be previewed without running Jekyll. */ });
