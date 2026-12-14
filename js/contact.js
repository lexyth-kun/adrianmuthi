export function contact(form) {
  const email = document.querySelector(".contact-address").textContent;
  const feedback = document.querySelector("#feedback");
  const manual = document.querySelector("#manual-copy");
  let timer;

  async function copy(text, success) {
    clearTimeout(timer);
    manual.hidden = true;
    try {
      await navigator.clipboard.writeText(text);
      feedback.textContent = success;
      timer = setTimeout(() => { feedback.textContent = ""; }, 3500);
    } catch {
      feedback.textContent = "Pilih dan salin teks berikut.";
      manual.hidden = false;
      manual.value = text;
      manual.focus();
      manual.select();
    }
  }

  function summary() {
    const {topic, sender, company, note} = Object.fromEntries(new FormData(form));
    const subject = `${topic} | ${sender.trim()}`;
    const body = [
      "Halo Adrian,", "", `Nama: ${sender.trim()}`,
      ...(company.trim() ? [`Brand / Instansi: ${company.trim()}`] : []),
      `Topik: ${topic}`, "", note.trim()
    ].join("\r\n");
    return {subject, body};
  }

  const note = form.elements.note;
  note.addEventListener("input", () => note.setCustomValidity(note.value.trim() ? "" : "Tulis pesan singkat."));
  document.querySelector("#copy-address").addEventListener("click", () => copy(email, "Alamat email disalin."));
  document.querySelector("#copy-summary").addEventListener("click", () => {
    if (!form.reportValidity()) return;
    const {subject, body} = summary();
    copy(`${subject}\n\n${body}`, "Ringkasan pesan disalin.");
  });
  form.addEventListener("submit", event => {
    event.preventDefault();
    const {subject, body} = summary();
    location.href = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  });
}
