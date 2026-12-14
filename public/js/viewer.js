(function () {
  "use strict";

  const notes = Array.isArray(window.SBGI_NOTES) ? window.SBGI_NOTES : [];
  const params = new URLSearchParams(window.location.search);
  const hashId = window.location.hash ? decodeURIComponent(window.location.hash.slice(1)) : "";
  const noteId = params.get("id") || hashId;

  const viewerTitle = document.getElementById("viewerTitle");
  const viewerSub = document.getElementById("viewerSub");
  const viewerActions = document.getElementById("viewerActions");
  const openTabBtn = document.getElementById("openTabBtn");
  const downloadBtn = document.getElementById("downloadBtn");
  const pdfFrame = document.getElementById("pdfFrame");
  const viewerStage = document.getElementById("viewerStage");
  const mobileBar = document.getElementById("mobileBar");

  const note = notes.find((item) => item.id === noteId);

  if (!note) {
    document.title = "Note Not Found | Pramod Margudre";
    viewerTitle.textContent = "PDF Not Found";
    viewerSub.textContent = "The requested note could not be located.";
    viewerStage.innerHTML = `
      <div class="viewer-error">
        <h2>Document Not Found</h2>
        <p>The PDF link may be invalid or the note is no longer available.</p>
        <a href="index.html" class="btn btn-primary">Back to Notes Portal</a>
      </div>
    `;
    return;
  }

  const safePath = encodeURI(note.path);
  document.title = `${note.filename} | Pramod Margudre`;
  viewerTitle.textContent = note.filename;
  viewerSub.textContent = `${note.branch} • ${note.semester} • ${note.subject} (${note.subjectCode})`;

  openTabBtn.href = safePath;
  downloadBtn.href = safePath;
  downloadBtn.setAttribute("download", note.filename);
  viewerActions.hidden = false;
  mobileBar.hidden = false;

  // Use the browser's native PDF viewer with FitH zoom default
  pdfFrame.src = `${safePath}#view=FitH`;
  pdfFrame.title = note.filename;
})();

