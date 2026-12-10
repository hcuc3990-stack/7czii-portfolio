const featured = [
  ["FlameThrower.mp4", "Flamethrower"], ["Blackhole.mp4", "Black Hole"],
  ["Demon Aura.mp4", "Demon Aura"], ["Angel Aura.mp4", "Angel Aura"],
  ["HackerLord Aura.mp4", "HackerLord Aura"], ["PunchVFX.mp4", "Punch VFX"],
  ["Small Flame.mp4", "Small Flame"]
];
const labels = new Map(featured);
const gallery = document.querySelector("#vfx-grid");
const titleFromFile = file => file.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ");

function showVideos(files) {
  const known = featured.map(([file]) => file).filter(file => files.includes(file));
  const additional = files.filter(file => !labels.has(file));
  gallery.replaceChildren(...[...known, ...additional].map(file => {
    const title = labels.get(file) || titleFromFile(file);
    const card = document.createElement("figure");
    const video = document.createElement("video");
    const caption = document.createElement("figcaption");
    video.controls = true;
    video.playsInline = true;
    video.preload = "metadata";
    video.setAttribute("aria-label", title);
    video.src = `vfx/${encodeURIComponent(file)}#t=0.25`;
    caption.textContent = title;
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
