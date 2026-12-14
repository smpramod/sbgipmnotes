(function () {
  "use strict";

  const notes = Array.isArray(window.SBGI_NOTES) ? window.SBGI_NOTES : [];

  const searchInput = document.getElementById("searchInput");
  const branchFilter = document.getElementById("branchFilter");
  const semesterFilter = document.getElementById("semesterFilter");
  const subjectFilter = document.getElementById("subjectFilter");
  const clearFiltersBtn = document.getElementById("clearFiltersBtn");
  const notesContainer = document.getElementById("notesContainer");
  const resultsCount = document.getElementById("resultsCount");
  const totalNotesBadge = document.getElementById("totalNotesBadge");

  if (totalNotesBadge) {
    totalNotesBadge.textContent = `${notes.length} Academic PDF${notes.length === 1 ? "" : "s"}`;
  }

  function formatBytes(bytes) {
    if (!Number.isFinite(bytes) || bytes <= 0) return "";
    if (bytes < 1024) return `${bytes} B`;
    const kb = bytes / 1024;
    if (kb < 1024) return `${kb.toFixed(0)} KB`;
    return `${(kb / 1024).toFixed(2)} MB`;
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function uniqueSorted(values) {
    return Array.from(new Set(values)).sort((a, b) => a.localeCompare(b));
  }

  function populateSelect(selectEl, items, defaultLabel, currentValue) {
    const options = [`<option value="">${escapeHtml(defaultLabel)}</option>`];
    items.forEach((item) => {
      const selected = item === currentValue ? " selected" : "";
      options.push(
        `<option value="${escapeHtml(item)}"${selected}>${escapeHtml(item)}</option>`
      );
    });
    selectEl.innerHTML = options.join("");
  }

  function updateDependentFilters() {
    const selectedBranch = branchFilter.value;
    const selectedSemester = semesterFilter.value;
    const selectedSubject = subjectFilter.value;

    const branches = uniqueSorted(notes.map((n) => n.branch));
    populateSelect(branchFilter, branches, "All Branches", selectedBranch);

    const branchFiltered = selectedBranch
      ? notes.filter((n) => n.branch === selectedBranch)
      : notes;

    const semesters = Array.from(
      new Map(
        branchFiltered
          .slice()
          .sort((a, b) => (a.semesterOrder || 99) - (b.semesterOrder || 99))
          .map((n) => [n.semester, n.semester])
      ).values()
    );
    const validSemester = semesters.includes(selectedSemester) ? selectedSemester : "";
    populateSelect(semesterFilter, semesters, "All Years", validSemester);

    const semFiltered = validSemester
      ? branchFiltered.filter((n) => n.semester === validSemester)
      : branchFiltered;

    const subjects = uniqueSorted(semFiltered.map((n) => n.subject));
    const validSubject = subjects.includes(selectedSubject) ? selectedSubject : "";
    populateSelect(subjectFilter, subjects, "All Subjects", validSubject);
  }

  function getFilteredNotes() {
    const query = searchInput.value.trim().toLowerCase();
    const branch = branchFilter.value;
    const semester = semesterFilter.value;
    const subject = subjectFilter.value;

    return notes.filter((note) => {
      if (branch && note.branch !== branch) return false;
      if (semester && note.semester !== semester) return false;
      if (subject && note.subject !== subject) return false;

      if (query) {
        const haystack = [
          note.filename,
          note.subject,
          note.subjectCode,
          note.branch,
          note.semester,
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(query)) return false;
      }

      return true;
    });
  }

  function groupNotes(filtered) {
    // Group: Branch -> Semester -> Subject -> Notes
    const branchMap = new Map();

    filtered.forEach((note) => {
      const branchName = note.branch || "Other Notes";
      const semesterName = note.semester || "General";
      const subjectKey = note.subjectCode
        ? `${note.subject} (${note.subjectCode})`
        : note.subject || "Other Notes";

      if (!branchMap.has(branchName)) {
        branchMap.set(branchName, new Map());
      }
      const semMap = branchMap.get(branchName);

      if (!semMap.has(semesterName)) {
        semMap.set(semesterName, {
          order: note.semesterOrder || 99,
          subjects: new Map(),
        });
      }
      const semEntry = semMap.get(semesterName);

      if (!semEntry.subjects.has(subjectKey)) {
        semEntry.subjects.set(subjectKey, {
          name: note.subject || "Other Notes",
          code: note.subjectCode || "",
          items: [],
        });
      }
      semEntry.subjects.get(subjectKey).items.push(note);
    });

    return branchMap;
  }

  function renderNotes() {
    const filtered = getFilteredNotes();

    resultsCount.innerHTML =
      filtered.length === notes.length
        ? `Showing all <strong>${filtered.length}</strong> PDF notes`
        : `Showing <strong>${filtered.length}</strong> of <strong>${notes.length}</strong> PDF notes`;

    if (filtered.length === 0) {
      notesContainer.innerHTML = `
        <div class="empty-state">
          <h3>No matching notes found</h3>
          <p>Try a different subject name, PDF filename, or clear your active filters.</p>
          <button type="button" class="btn btn-primary" id="emptyResetBtn">Clear All Filters</button>
        </div>
      `;
      const resetBtn = document.getElementById("emptyResetBtn");
      if (resetBtn) {
        resetBtn.addEventListener("click", clearAllFilters);
      }
      return;
    }

    const grouped = groupNotes(filtered);
    const htmlParts = [];

    grouped.forEach((semMap, branchName) => {
      const sortedSemesters = Array.from(semMap.entries()).sort(
        (a, b) => a[1].order - b[1].order
      );

      const semesterHtml = sortedSemesters
        .map(([semesterName, semData]) => {
          const subjectHtml = Array.from(semData.subjects.values())
            .sort((a, b) => a.name.localeCompare(b.name))
            .map((subj) => {
              const rowsHtml = subj.items
                .map((note) => {
                  const safePath = encodeURI(note.path);
                  const viewerUrl = `viewer.html#${encodeURIComponent(note.id)}`;
                  const sizeLabel = formatBytes(note.sizeBytes);

                  return `
                    <article class="note-row">
                      <div class="note-info">
                        <div class="pdf-icon" aria-hidden="true">
                          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                            <polyline points="14 2 14 8 20 8" />
                            <line x1="16" y1="13" x2="8" y2="13" />
                            <line x1="16" y1="17" x2="8" y2="17" />
                          </svg>
                        </div>
                        <div class="note-meta">
                          <div class="note-filename">${escapeHtml(note.filename)}</div>
                          <div class="note-details">
                            <span>${escapeHtml(note.branch)}</span>
                            <span>&bull;</span>
                            <span>${escapeHtml(note.semester)}</span>
                            ${sizeLabel ? `<span>&bull;</span><span>${escapeHtml(sizeLabel)}</span>` : ""}
                          </div>
                        </div>
                      </div>
                      <div class="note-actions">
                        <a href="${viewerUrl}" class="btn btn-outline">View PDF</a>
                        <a
                          href="${safePath}"
                          download="${escapeHtml(note.filename)}"
                          class="btn btn-primary"
                        >
                          Download PDF
                        </a>
                      </div>
                    </article>
                  `;
                })
                .join("");

              return `
                <div class="subject-group">
                  <div class="subject-header">
                    <div class="subject-title-wrap">
                      <h3 class="subject-name">${escapeHtml(subj.name)}</h3>
                      ${
                        subj.code
                          ? `<span class="subject-code">Code: ${escapeHtml(subj.code)}</span>`
                          : ""
                      }
                    </div>
                    <span class="subject-count">${subj.items.length} PDF${subj.items.length === 1 ? "" : "s"}</span>
                  </div>
                  <div class="notes-list">${rowsHtml}</div>
                </div>
              `;
            })
            .join("");

          return `
            <div class="semester-block">
              <h2 class="semester-heading">${escapeHtml(semesterName)}</h2>
              <div class="subjects-stack">${subjectHtml}</div>
            </div>
          `;
        })
        .join("");

      htmlParts.push(`
        <section class="branch-section" aria-label="${escapeHtml(branchName)}">
          <div class="branch-header">
            <h2 class="branch-title">${escapeHtml(branchName)}</h2>
          </div>
          ${semesterHtml}
        </section>
      `);
    });

    notesContainer.innerHTML = htmlParts.join("");
  }

  function clearAllFilters() {
    searchInput.value = "";
    branchFilter.value = "";
    semesterFilter.value = "";
    subjectFilter.value = "";
    updateDependentFilters();
    renderNotes();
  }

  searchInput.addEventListener("input", renderNotes);
  branchFilter.addEventListener("change", () => {
    updateDependentFilters();
    renderNotes();
  });
  semesterFilter.addEventListener("change", () => {
    updateDependentFilters();
    renderNotes();
  });
  subjectFilter.addEventListener("change", renderNotes);
  clearFiltersBtn.addEventListener("click", clearAllFilters);

  updateDependentFilters();
  renderNotes();
})();

