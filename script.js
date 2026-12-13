(() => {
  "use strict";

  const STORAGE_KEY = "medoraq-anatomy-v1";
  const selectedCollege = { id: "slnmch-koraput", name: "Saheed Laxman Nayak Medical College and Hospital", shortName: "SLNMCH", location: "Koraput, Odisha" };
  const drugCategories = Array.isArray(window.MEDORAQ_DRUG_CATEGORIES) ? window.MEDORAQ_DRUG_CATEGORIES : [];
  const drugQuestions = window.MEDORAQ_DRUG_QUESTIONS || {};
  const drugState = { query: "", year: "all", category: null, drug: null };
  const today = new Date();
  const todayKey = localDateKey(today);
  const page = document.body.dataset.page || "home";
  const moduleData = [
    { id: "general-anatomy", title: "General Anatomy", group: "Foundations", intro: "Build a shared vocabulary for describing body regions, orientation and anatomical relationships.", focus: ["Anatomical position and directional terms", "Planes, axes and common movements", "How to approach a regional anatomy topic"] },
    { id: "upper-limb", title: "Upper Limb", group: "Regional anatomy", intro: "Start with the upper limb: its regions, skeleton and the way the arm, forearm and hand connect.", focus: ["Regions: arm, forearm and hand", "Humerus, radius, ulna and hand bones", "Shoulder, elbow and wrist joint landmarks"] },
    { id: "lower-limb", title: "Lower Limb", group: "Regional anatomy", intro: "Study the lower limb by connecting its regions, bones and the joints that support standing and movement.", focus: ["Regions: gluteal region, thigh, leg and foot", "Hip bone, femur, patella, tibia, fibula and foot bones", "Hip, knee and ankle joint landmarks"] },
    { id: "thorax", title: "Thorax", group: "Regional anatomy", intro: "Use this outline to organize revision of the thoracic wall, cavity and major regional relationships.", focus: ["Thoracic wall and surface landmarks", "Pleural cavities and lungs", "Mediastinum and heart overview"] },
    { id: "abdomen", title: "Abdomen", group: "Regional anatomy", intro: "A structured starting point for the abdominal wall, peritoneal spaces and major organ regions.", focus: ["Abdominal wall and surface regions", "Peritoneum and organ relationships", "Major vessels and nerve pathways"] },
    { id: "pelvis", title: "Pelvis & Perineum", group: "Regional anatomy", intro: "A regional outline for organizing pelvic bones, spaces and the perineal region.", focus: ["Pelvic skeleton and joints", "Pelvic cavity and floor", "Perineal spaces and contents"] },
    { id: "head-neck", title: "Head & Neck", group: "Regional anatomy", intro: "Review this complex region by mapping its spaces, major structures and surface landmarks.", focus: ["Fascial spaces and triangles", "Major vessels and nerves", "Cranial cavity and sensory organs"] },
    { id: "neuroanatomy", title: "Neuroanatomy", group: "Systems", intro: "A study outline for connecting the central nervous system with the pathways that carry information.", focus: ["Brain and spinal cord orientation", "Ascending and descending pathways", "Cranial nerves and key relationships"] },
    { id: "histology", title: "Histology", group: "Microscopic anatomy", intro: "Organize microscopic anatomy revision around tissue recognition and structure-function links.", focus: ["Tissue patterns and cell arrangement", "Recognizing structures on slides", "Relating microscopic form to function"] },
    { id: "embryology", title: "Embryology", group: "Developmental anatomy", intro: "A topic map for learning developmental sequences and relating them to adult anatomy.", focus: ["Early developmental stages", "Organ-system development", "Developmental timelines and clinical correlations"] }
  ];
  const notesData = [
    { title: "Upper limb at a glance", tag: "Upper limb · Overview", text: "Study the upper limb in three regions: arm (shoulder to elbow), forearm (elbow to wrist) and hand (distal to the wrist). Each upper limb has 30 bones." },
    { title: "Radius and ulna", tag: "Upper limb · Osteology", text: "In anatomical position, the radius is on the lateral, thumb side of the forearm; the ulna is medial. The humerus is the single bone of the arm." },
    { title: "Bones of the hand", tag: "Upper limb · Hand", text: "The hand contains 8 carpal bones, 5 metacarpals and 14 phalanges. The thumb has two phalanges; each other digit has three." },
    { title: "Quick joint map", tag: "Upper limb · Joints", text: "The humeral head meets the scapula at the shoulder. At the elbow, the humerus articulates with the forearm bones. The wrist joint is formed at the distal radius and carpal bones." }
  ];
  const questions = [
    { id: "q1", topic: "Osteology", prompt: "In the anatomical position, which forearm bone lies on the thumb side?", options: ["Ulna", "Radius", "Humerus", "Scaphoid"], answer: 1, explanation: "The radius is lateral, on the thumb side, in anatomical position; the ulna is medial." },
    { id: "q2", topic: "Osteology", prompt: "Which bone is the single bone of the arm, between the shoulder and elbow?", options: ["Radius", "Scapula", "Humerus", "Ulna"], answer: 2, explanation: "The humerus is the single bone of the upper arm and articulates with the forearm bones at the elbow." },
    { id: "q3", topic: "Hand", prompt: "How many carpal bones are there in one hand?", options: ["5", "7", "8", "14"], answer: 2, explanation: "The carpal bones form the base of the hand and are arranged in two rows of four." },
    { id: "q4", topic: "Hand", prompt: "How many phalanges are present in the thumb?", options: ["1", "2", "3", "4"], answer: 1, explanation: "The thumb has a proximal and a distal phalanx." },
    { id: "q5", topic: "Joints", prompt: "Which forearm bone articulates with carpal bones at the wrist joint?", options: ["Ulna", "Radius", "Humerus", "Both radius and ulna equally"], answer: 1, explanation: "The distal radius articulates with carpal bones to form the radiocarpal (wrist) joint." }
  ];
  const goals = [
    { id: "topic", label: "Read one Anatomy topic" },
    { id: "quiz", label: "Answer 5 Anatomy MCQs" },
    { id: "notes", label: "Review a revision note" },
    { id: "case", label: "Try one clinical case" }
  ];
  const navItems = [
    ["home", "index.html", "Home", "layout-dashboard"],
    ["college", "college.html", "College Library", "building-2"],
    ["study", "study.html", "Study", "book-open"],
    ["pyqs", "pyqs.html", "PYQs", "files"],
    ["mcqs", "mcqs.html", "MCQs", "list-checks"],
    ["notes", "notes.html", "Notes", "notebook-pen"],
    ["tutor", "tutor.html", "Anatomy Tutor", "message-circle"],
    ["drugs", "drugs.html", "Drug Info", "pill"],
    ["cases", "cases.html", "Clinical Cases", "stethoscope"],
    ["leaderboard", "leaderboard.html", "Leaderboard", "trophy"]
  ];
  const state = { saved: readSaved(), quiz: { index: 0, selected: null, score: 0, finished: false } };

  function localDateKey(date) { return date.getFullYear() + "-" + String(date.getMonth() + 1).padStart(2, "0") + "-" + String(date.getDate()).padStart(2, "0"); }
  function readSaved() {
    try { const value = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}"); return value && typeof value === "object" ? value : {}; }
    catch (_) { return {}; }
  }
  function persist() { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state.saved)); } catch (_) { /* local storage may be unavailable */ } }
  function esc(value) {
    return String(value).replace(/[&<>"']/g, function (char) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" }[char]; });
  }
  function icon(name, extra) { return '<i data-lucide="' + name + '"' + (extra || "") + ' aria-hidden="true"></i>'; }
  function completedTopics() { return Array.isArray(state.saved.completedTopics) ? state.saved.completedTopics : []; }
  function topicPercent() { return Math.round(completedTopics().length / moduleData.length * 100); }
  function dailyGoals() { const all = state.saved.goalsByDate || {}; return Array.isArray(all[todayKey]) ? all[todayKey] : []; }
  function activityDates() { return Array.isArray(state.saved.activityDates) ? state.saved.activityDates : []; }
  function recordActivity() {
    const dates = activityDates();
    if (!dates.includes(todayKey)) dates.push(todayKey);
    state.saved.activityDates = dates.slice(-90);
    persist();
    updateWidgets();
  }
  function isGoalDone(id) { return dailyGoals().includes(id); }
  function setGoal(id, done) {
    const byDate = state.saved.goalsByDate || (state.saved.goalsByDate = {});
    const checked = new Set(Array.isArray(byDate[todayKey]) ? byDate[todayKey] : []);
    if (done) checked.add(id); else checked.delete(id);
    byDate[todayKey] = Array.from(checked);
    persist();
    updateWidgets();
  }
  function streakCount() {
    const dates = new Set(activityDates());
    let cursor = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    if (!dates.has(todayKey)) cursor.setDate(cursor.getDate() - 1);
    let count = 0;
    while (dates.has(localDateKey(cursor))) { count += 1; cursor.setDate(cursor.getDate() - 1); }
    return count;
  }
  function refreshIcons() { if (window.lucide && typeof window.lucide.createIcons === "function") window.lucide.createIcons(); }

  function mountSharedUI() {
    const sidebar = document.getElementById("sidebar");
    const header = document.getElementById("top-header");
    const rail = document.getElementById("widgets-sidebar");
    if (sidebar) {
      sidebar.innerHTML = '<a class="brand" href="index.html" aria-label="Medoraq home"><span class="brand-mark">' + icon("activity") + '</span><span class="brand-copy"><strong>medoraq</strong><small>Study smarter. Heal bigger.</small></span></a><div class="nav-label">Workspace</div><nav class="nav-menu" aria-label="Main navigation">' + navItems.map(function (item) { return '<a class="nav-item' + (item[0] === page ? " active" : "") + '" href="' + item[1] + '"' + (item[0] === page ? ' aria-current="page"' : "") + '>' + icon(item[3]) + '<span>' + item[2] + '</span>' + (item[0] === "tutor" ? '<span class="nav-soon">Demo</span>' : "") + '</a>'; }).join("") + '</nav><div class="sidebar-bottom"><div class="sidebar-note">' + icon("sparkles") + '<p>One topic at a time. You’ve got this.</p></div><span class="version-label">MEDORAQ · ANATOMY PREVIEW</span></div>';
    }
    if (header) {
      header.innerHTML = '<button class="mobile-menu icon-button" id="mobile-menu" aria-label="Open navigation" aria-expanded="false">' + icon("menu") + '</button><form class="search-bar" id="search-form" action="search.html" method="get" role="search"><i data-lucide="search" aria-hidden="true"></i><input id="global-search" name="q" type="search" aria-label="Search Anatomy" placeholder="Search topics, notes and questions…" autocomplete="off"><button class="search-submit" type="submit" aria-label="Search">' + icon("arrow-right") + '</button><kbd>Ctrl K</kbd></form><div class="header-actions"><button class="icon-button" id="notification-button" aria-label="Notifications" aria-expanded="false">' + icon("bell") + '<span class="notification-dot"></span></button><div class="profile-chip"><span class="avatar" aria-hidden="true">G</span><span class="profile-copy"><strong>Guest learner</strong><small>Progress on this device</small></span>' + icon("chevron-down") + '</div></div><div class="popover" id="notification-popover" hidden><strong>You’re all caught up</strong><span>Your Anatomy progress is saved on this device.</span></div>';
    }
    if (rail) {
      rail.innerHTML = '<div class="widget-head"><div><span class="eyebrow">YOUR SPACE</span><h2>Study rhythm</h2></div><span class="widget-avatar">' + icon("activity") + '</span></div><section class="widget streak-widget" aria-labelledby="streak-title"><div class="widget-heading"><div><span class="widget-kicker">CONSISTENCY</span><h3 id="streak-title">Study streak</h3></div><span class="streak-badge">' + icon("flame") + '<strong id="streak-count">0</strong><small>days</small></span></div><div class="streak-days" id="streak-days" aria-label="Study activity for the last seven days"></div><p class="widget-footnote" id="streak-caption">Complete a topic or quiz to start your streak.</p></section><section class="widget goals-widget" aria-labelledby="goals-title"><div class="widget-heading"><div><span class="widget-kicker">SMALL WINS</span><h3 id="goals-title">Today’s goals</h3></div><span class="goal-status" id="goal-status">0/4</span></div><div class="goal-progress"><span id="goal-progress-fill"></span></div><ul class="goal-list" id="goal-list"></ul></section><section class="widget progress-widget" aria-labelledby="progress-title"><div class="widget-heading"><div><span class="widget-kicker">SUBJECT PROGRESS</span><h3 id="progress-title">Anatomy</h3></div><span class="anatomy-icon">' + icon("bone") + '</span></div><div class="progress-number"><strong id="subject-progress">0%</strong><span>topics completed</span></div><div class="progress-bar" role="progressbar" aria-label="Anatomy topics completed" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><span id="subject-progress-fill"></span></div><a class="text-button" href="study.html">Continue Anatomy ' + icon("arrow-up-right") + '</a></section><div class="quote-card">' + icon("quote") + '<p>“Small steps today, a better doctor tomorrow.”</p><span>Medoraq study note</span></div>';
    }
  }

  function updateWidgets() {
    const list = document.getElementById("goal-list");
    if (list) list.innerHTML = goals.map(function (goal) {
      const done = isGoalDone(goal.id);
      return '<li><button class="goal-toggle" type="button" role="checkbox" aria-checked="' + done + '" data-goal="' + goal.id + '"><span class="goal-check">' + icon("check") + '</span><span>' + goal.label + '</span></button></li>';
    }).join("");
    const doneCount = dailyGoals().length;
    const status = document.getElementById("goal-status");
    if (status) status.textContent = doneCount + "/" + goals.length;
    const goalFill = document.getElementById("goal-progress-fill");
    if (goalFill) goalFill.style.width = (doneCount / goals.length * 100) + "%";
    const streak = document.getElementById("streak-count");
    if (streak) streak.textContent = String(streakCount());
    const days = document.getElementById("streak-days");
    if (days) {
      const labels = ["S", "M", "T", "W", "T", "F", "S"];
      const html = [];
      for (let offset = 6; offset >= 0; offset -= 1) {
        const date = new Date(today.getFullYear(), today.getMonth(), today.getDate() - offset);
        const key = localDateKey(date);
        const active = activityDates().includes(key);
        html.push('<div class="streak-day" aria-label="' + date.toLocaleDateString(undefined, { weekday: "long", month: "short", day: "numeric" }) + (active ? ", studied" : ", no activity recorded") + '"><span>' + labels[date.getDay()] + '</span><span>' + (active ? icon("check") : String(date.getDate())) + '</span></div>');
      }
      days.innerHTML = html.join("");
    }
    const caption = document.getElementById("streak-caption");
    if (caption) caption.textContent = streakCount() ? "Nice work — keep your rhythm going." : "Complete a topic or quiz to start your streak.";
    const percent = topicPercent();
    const progressText = document.getElementById("subject-progress");
    const progressFill = document.getElementById("subject-progress-fill");
    const progressBar = document.querySelector(".progress-widget .progress-bar");
    if (progressText) progressText.textContent = percent + "%";
    if (progressFill) progressFill.style.width = percent + "%";
    if (progressBar) progressBar.setAttribute("aria-valuenow", String(percent));
    document.querySelectorAll("[data-topic-open]").forEach(function (button) {
      const topic = moduleData.find(function (item) { return item.id === button.dataset.topicOpen; });
      const statusPill = button.querySelector(".status-pill");
      if (statusPill && topic && completedTopics().includes(topic.id)) { statusPill.className = "status-pill"; statusPill.innerHTML = icon("check") + " Complete"; }
    });
    document.querySelectorAll('[data-progress-fill="subject"]').forEach(function (fill) { fill.style.width = percent + "%"; });
    document.querySelectorAll("[data-progress-text]").forEach(function (text) { text.textContent = completedTopics().length + " of " + moduleData.length + " topics complete"; });
    document.querySelectorAll("[data-progress-percent]").forEach(function (text) { text.textContent = percent + "%"; });
    document.querySelectorAll('[data-stat="topics"]').forEach(function (item) { item.textContent = completedTopics().length + "/" + moduleData.length; });
    document.querySelectorAll('[data-stat="answered"]').forEach(function (item) { item.textContent = String(Number(state.saved.questionsAnswered || 0)); });
    document.querySelectorAll('[data-stat="correct"]').forEach(function (item) { item.textContent = String(Number(state.saved.correctAnswers || 0)); });
    document.querySelectorAll('[data-stat="streak"]').forEach(function (item) { item.textContent = streakCount() + (page === "home" ? " days" : ""); });
    document.querySelectorAll("[data-college-name]").forEach(function (item) { item.textContent = selectedCollege.name; });
    document.querySelectorAll("[data-college-short]").forEach(function (item) { item.textContent = selectedCollege.shortName; });
    document.querySelectorAll("[data-college-location]").forEach(function (item) { item.textContent = selectedCollege.location; });
    refreshIcons();
  }

  function topicMarkup(module) {
    const upper = module.id === "upper-limb";
    const lower = module.id === "lower-limb";
    const facts = upper
      ? ["The humerus is the single bone of the arm.", "The radius is lateral (thumb side) and the ulna is medial in anatomical position.", "The hand has 8 carpals, 5 metacarpals and 14 phalanges."]
      : lower
        ? ["The femur is the bone of the thigh.", "The tibia is medial and the fibula is lateral in anatomical position.", "The foot has 7 tarsals, 5 metatarsals and 14 phalanges."]
        : ["Start with orientation and surface landmarks.", "Use a labeled diagram to map relationships.", "Finish with active recall from your course notes."];
    const done = completedTopics().includes(module.id);
    return '<span class="eyebrow">' + esc(module.group) + ' · STUDY OUTLINE</span><h2>' + esc(module.title) + '</h2><p>' + esc(module.intro) + '</p><div class="topic-columns"><div class="topic-box"><h3>Revision checklist</h3><ul>' + module.focus.map(function (item) { return '<li>' + esc(item) + '</li>'; }).join("") + '</ul></div><div class="topic-box"><h3>' + (upper || lower ? "Quick recall" : "How to study this topic") + '</h3><ul>' + facts.map(function (item) { return '<li>' + esc(item) + '</li>'; }).join("") + '</ul></div></div><div class="topic-actions"><button class="button button-primary" data-action="complete-topic" data-topic="' + module.id + '" ' + (done ? "disabled" : "") + '>' + (done ? icon("check") + ' Completed' : 'Mark topic complete ' + icon("check")) + '</button><a class="button button-secondary" href="notes.html">Open revision notes ' + icon("notebook-pen") + '</a><a class="button button-secondary" href="mcqs.html">Practice MCQs ' + icon("arrow-right") + '</a></div>' + (upper ? '<p class="source-note">Fact check / further reading: <a href="https://openstax.org/books/anatomy-and-physiology/pages/8-2-bones-of-the-upper-limb" target="_blank" rel="noopener noreferrer">OpenStax — Bones of the Upper Limb</a>.</p>' : '');
  }
  function showStudyTopic(id, addHistory) {
    const module = moduleData.find(function (item) { return item.id === id; });
    const panel = document.getElementById("topic-detail");
    if (!module || !panel) return;
    panel.innerHTML = topicMarkup(module);
    panel.hidden = false;
    if (addHistory) {
      const url = new URL(window.location.href);
      url.searchParams.set("topic", id);
      window.history.replaceState({}, "", url);
    }
    document.querySelectorAll("[data-topic-open]").forEach(function (button) {
      const topic = moduleData.find(function (item) { return item.id === button.dataset.topicOpen; });
      const statusPill = button.querySelector(".status-pill");
      if (statusPill && topic && completedTopics().includes(topic.id)) { statusPill.className = "status-pill"; statusPill.innerHTML = icon("check") + " Complete"; }
    });
    panel.scrollIntoView({ behavior: "smooth", block: "nearest" });
    refreshIcons();
  }
  function renderQuiz() {
    const container = document.getElementById("quiz-container");
    if (!container) return;
    const quiz = state.quiz;
    if (quiz.finished) {
      container.innerHTML = '<div class="page-heading"><div><span class="eyebrow">ANATOMY · MCQ PRACTICE</span><h1>Set complete</h1><p>Your answers are included in your local study stats.</p></div></div><section class="quiz-result"><span class="result-icon">' + icon("award") + '</span><h2>' + quiz.score + ' out of ' + questions.length + ' correct</h2><p>' + (quiz.score === questions.length ? "Excellent recall. Keep it up!" : "Review the explanations, then try the set again.") + '</p><button class="button button-primary" data-action="restart-quiz">Try again ' + icon("rotate-ccw") + '</button></section>';
      refreshIcons(); return;
    }
    const question = questions[quiz.index];
    const answered = quiz.selected !== null;
    const options = question.options.map(function (option, index) {
      let status = "";
      if (answered && index === question.answer) status = " correct";
      else if (answered && index === quiz.selected) status = " incorrect";
      return '<button class="quiz-option' + status + '" data-option="' + index + '" ' + (answered ? "disabled" : "") + '><span class="option-letter">' + String.fromCharCode(65 + index) + '</span><span>' + esc(option) + '</span></button>';
    }).join("");
    container.innerHTML = '<div class="page-heading"><div><span class="eyebrow">ANATOMY · MCQ PRACTICE</span><h1>Upper Limb quick quiz</h1><p>Five questions · one answer at a time · explanations after each response.</p></div></div><section class="quiz-card"><div class="quiz-progress"><span>Question ' + (quiz.index + 1) + ' of ' + questions.length + '</span><span>' + quiz.score + ' correct so far</span></div><div class="progress-bar"><span style="width:' + ((quiz.index + 1) / questions.length * 100) + '%"></span></div><h2>' + esc(question.prompt) + '</h2><div class="option-list">' + options + '</div>' + (answered ? '<div class="quiz-feedback" role="status"><strong>' + (quiz.selected === question.answer ? "Correct." : "Not quite.") + '</strong> ' + esc(question.explanation) + '</div>' : '') + '<div class="quiz-controls"><span class="widget-footnote">Your quiz activity is stored only in this browser.</span>' + (answered ? '<button class="button button-primary" data-action="next-question">' + (quiz.index === questions.length - 1 ? "See score" : "Next question") + ' ' + icon("arrow-right") + '</button>' : '') + '</div></section>';
    refreshIcons();
  }

  function searchItems(query) {
    const needle = query.toLowerCase();
    const results = [];
    if (!needle) return results;
    moduleData.forEach(function (module) { if ((module.title + " " + module.group + " " + module.intro + " " + module.focus.join(" ")).toLowerCase().includes(needle)) results.push({ title: module.title, type: "Study outline", detail: module.intro, href: "study.html?topic=" + encodeURIComponent(module.id), icon: "book-open" }); });
    notesData.forEach(function (note) { if ((note.title + " " + note.tag + " " + note.text).toLowerCase().includes(needle)) results.push({ title: note.title, type: "Quick note", detail: note.text, href: "notes.html", icon: "notebook-pen" }); });
    questions.forEach(function (question) { if ((question.prompt + " " + question.options.join(" ") + " " + question.explanation).toLowerCase().includes(needle)) results.push({ title: question.prompt, type: "Practice question", detail: question.explanation, href: "pyqs.html", icon: "circle-help" }); });
    return results;
  }
  function renderSearch() {
    const query = new URLSearchParams(window.location.search).get("q") || "";
    const input = document.getElementById("global-search");
    if (input) input.value = query;
    const results = searchItems(query);
    const target = document.getElementById("search-results");
    if (!target) return;
    target.innerHTML = '<div class="page-heading"><div><span class="eyebrow">SEARCH · ANATOMY</span><h1>Results for “' + esc(query) + '”</h1><p>' + results.length + ' matching study item' + (results.length === 1 ? "" : "s") + ' across Anatomy outlines, notes and practice questions.</p></div></div>' + (results.length ? '<div class="question-list">' + results.map(function (item) { return '<a class="resource-card" href="' + item.href + '"><span class="resource-icon">' + icon(item.icon) + '</span><div><span class="note-tag">' + item.type + '</span><h3>' + esc(item.title) + '</h3><p>' + esc(item.detail) + '</p></div></a>'; }).join("") + '</div>' : '<div class="empty-state">' + icon("search-x") + '<strong>' + (query ? "No Anatomy results found." : "Type a term in the search bar above.") + '</strong><br>Try a topic such as “radius”, “hand” or “humerus”.</div>');
    refreshIcons();
  }
  function tutorReply(text) {
    const q = text.toLowerCase();
    if (q.includes("radius") || q.includes("ulna") || q.includes("forearm")) return "In anatomical position, the radius is on the lateral (thumb) side of the forearm and the ulna is medial.";
    if (q.includes("humerus") || q.includes("arm bone")) return "The humerus is the single bone of the arm, between the shoulder and elbow.";
    if (q.includes("carpal") || q.includes("wrist bone")) return "There are eight carpal bones, arranged in two rows of four.";
    if (q.includes("thumb") || q.includes("phalange")) return "The thumb has two phalanges. The other digits each have three.";
    if (q.includes("hand") || q.includes("30 bones")) return "The hand has 8 carpals, 5 metacarpals and 14 phalanges. The whole upper limb has 30 bones.";
    return "This demo FAQ covers the radius, ulna, humerus, carpal bones and thumb. Try asking about one of those topics.";
  }
  function filterQuestions(filter) {
    document.querySelectorAll("[data-question-topic]").forEach(function (card) { card.hidden = filter !== "all" && card.dataset.questionTopic !== filter; });
    document.querySelectorAll("[data-filter]").forEach(function (button) { const active = button.dataset.filter === filter; button.classList.toggle("active", active); button.setAttribute("aria-pressed", String(active)); });
  }

  function allDrugs() {
    return drugCategories.reduce(function (items, category) {
      (category.drugs || []).forEach(function (drug) { items.push({ drug: drug, category: category }); });
      return items;
    }, []);
  }
  function currentDrugMatches() {
    const needle = drugState.query.trim().toLowerCase();
    return allDrugs().filter(function (item) {
      const drug = item.drug;
      if (drugState.year === "bridge" && !drug.bridge) return false;
      if (drugState.year === "core" && drug.core === false) return false;
      if (!needle) return true;
      const searchable = [drug.name, drug.labelName, drug.class, drug.mechanism, drug.effects, drug.uses, drug.adverse, drug.cautions, drug.kinetics, drug.pearl, item.category.title, item.category.curriculum].join(" ").toLowerCase();
      return searchable.includes(needle);
    });
  }
  function drugCategoryMarkup(category, visibleDrugs) {
    return '<button class="drug-category-card" type="button" data-drug-category="' + esc(category.id) + '" aria-pressed="' + (drugState.category === category.id ? "true" : "false") + '"><span class="drug-category-topline"><span class="drug-category-icon">' + icon(category.icon || "pill") + '</span><span class="drug-count-pill">' + visibleDrugs.length + ' drugs</span></span><strong>' + esc(category.title) + '</strong><small>' + esc(category.description) + '</small></button>';
  }
  function drugCardMarkup(item) {
    return '<button class="drug-card" type="button" data-drug-open="' + esc(item.drug.id) + '" aria-pressed="' + (drugState.drug === item.drug.id ? "true" : "false") + '"><span class="drug-card-copy"><strong>' + esc(item.drug.name) + '</strong><span>' + esc(item.drug.class) + ' · ' + esc(item.category.title) + '</span></span>' + icon("arrow-up-right") + '</button>';
  }
  function drugDetailMarkup(item) {
    const drug = item.drug;
    const sources = [
      { label: "NMC CBME 2024 curriculum", url: "https://www.nmc.org.in/wp-content/uploads/2026/02/12bCompetencyBasedMedicalEducationCBMECurriculum12092024.pdf" }
    ].concat(drug.sources || item.category.sources || []);
    if (item.category.aware) sources.push({ label: "WHO AWaRe antibiotic guidance", url: "https://www.who.int/publications/b/61917" });
    const labelQuery = encodeURIComponent(drug.labelName || drug.name.replace(/\s*\(.+?\)/g, ""));
    sources.push({ label: "DailyMed official product-label search", url: "https://dailymed.nlm.nih.gov/dailymed/search.cfm?query=" + labelQuery });
    const facts = [
      ["Class", drug.class],
      ["Mechanism of action", drug.mechanism],
      ["Main pharmacological effects", drug.effects],
      ["Typical study examples", drug.uses],
      ["Important adverse effects", drug.adverse],
      ["Key cautions & interactions", drug.cautions],
      ["Pharmacokinetics", drug.kinetics]
    ];
    return '<div class="drug-detail-head"><div><span class="eyebrow">' + esc(item.category.curriculum) + '</span><h2>' + esc(drug.name) + '</h2><p>' + esc(item.category.title) + ' · study summary</p><div class="drug-badges"><span class="drug-badge">2nd-year study note</span>' + (drug.bridge ? '<span class="drug-badge">1st-year physiology bridge</span>' : '') + '</div></div><button class="drug-detail-close" type="button" data-drug-close aria-label="Close drug details">' + icon("x") + '</button></div><div class="drug-fact-grid">' + facts.map(function (fact) { return '<article class="drug-fact"><h3>' + esc(fact[0]) + '</h3><p>' + esc(fact[1]) + '</p></article>'; }).join("") + '</div><div class="drug-pearl">' + icon("lightbulb") + '<span><strong>MBBS recall:</strong> ' + esc(drug.pearl) + '</span></div><div class="drug-source-links"><strong>Sources for this note:</strong>' + sources.map(function (source) { return '<a href="' + esc(source.url) + '" target="_blank" rel="noopener noreferrer">' + esc(source.label) + '</a>'; }).join("") + '</div>';
  }
  function drugQuestionMarkup(question) {
    const source = question.source || {};
    const sourceMarkup = source.url
      ? '<a href="' + esc(source.url) + '" target="_blank" rel="noopener noreferrer">' + esc(source.label) + '</a>'
      : '<span>' + esc(source.label || "Practice prompt") + '</span>';
    return '<details class="drug-question-item"><summary><span>' + esc(question.question) + '</span><span class="drug-question-tag ' + (source.url ? "past" : "practice") + '">' + (source.url ? "Past paper · adapted" : "Practice") + '</span></summary><div class="drug-question-answer"><strong>Answer outline</strong><p>' + esc(question.answer) + '</p><small>' + sourceMarkup + '</small></div></details>';
  }
  function renderDrugLibrary() {
    const categoryTarget = document.getElementById("drug-categories");
    if (!categoryTarget || !drugCategories.length) return;
    const matches = currentDrugMatches();
    const searchActive = Boolean(drugState.query.trim());
    const countTarget = document.getElementById("drug-result-count");
    const introCount = document.getElementById("drug-library-count");
    const total = allDrugs().length;
    if (introCount) introCount.textContent = total + " high-yield drug notes · " + drugCategories.length + " study sections";
    if (countTarget) countTarget.textContent = matches.length + " of " + total + " drug notes";
    categoryTarget.hidden = searchActive;
    categoryTarget.innerHTML = searchActive ? "" : drugCategories.map(function (category) {
      const visible = (category.drugs || []).filter(function (drug) {
        if (drugState.year === "bridge") return Boolean(drug.bridge);
        if (drugState.year === "core") return drug.core !== false;
        return true;
      });
      return visible.length ? drugCategoryMarkup(category, visible) : "";
    }).join("");

    const listWrap = document.getElementById("drug-list-wrap");
    const listTarget = document.getElementById("drug-list");
    const listTitle = document.getElementById("drug-list-title");
    const listSubtitle = document.getElementById("drug-list-subtitle");
    let shown = [];
    if (searchActive) {
      shown = matches;
      if (listTitle) listTitle.textContent = "Search results";
      if (listSubtitle) listSubtitle.textContent = "Matching drug notes from all sections. Select any result to open the full detail.";
    } else if (drugState.category) {
      const category = drugCategories.find(function (item) { return item.id === drugState.category; });
      shown = matches.filter(function (item) { return item.category.id === drugState.category; });
      if (listTitle) listTitle.textContent = category ? category.title : "Drugs";
      if (listSubtitle) listSubtitle.textContent = category ? category.curriculum + " · select a drug to open the complete study note." : "Select a drug to open the complete study note.";
    }
    listWrap.hidden = !searchActive && !drugState.category;
    if (listTarget) listTarget.innerHTML = shown.map(drugCardMarkup).join("");

    const questionTarget = document.getElementById("drug-question-panel");
    const activeCategory = drugState.category && drugCategories.find(function (item) { return item.id === drugState.category; });
    const sectionQuestions = activeCategory ? drugQuestions[activeCategory.id] || [] : [];
    if (questionTarget && activeCategory && !searchActive && sectionQuestions.length) {
      questionTarget.innerHTML = '<div class="drug-question-heading"><span class="eyebrow">MBBS EXAM PRACTICE · PAST PAPERS + PRACTICE</span><h3>' + esc(activeCategory.title) + ' questions</h3><p>Past-paper prompts are paraphrased and linked to an archived RGUHS paper. Other prompts are clearly marked practice; exact past-paper wording can vary by university.</p></div><div class="drug-question-list">' + sectionQuestions.map(drugQuestionMarkup).join("") + '</div>';
      questionTarget.hidden = false;
    } else if (questionTarget) {
      questionTarget.innerHTML = "";
      questionTarget.hidden = true;
    }

    const empty = document.getElementById("drug-empty");
    const hasNoResults = (searchActive || drugState.category) && shown.length === 0;
    if (empty) empty.hidden = !hasNoResults;
    const emptyTitle = document.getElementById("drug-empty-title");
    const emptyCopy = document.getElementById("drug-empty-copy");
    if (emptyTitle) emptyTitle.textContent = searchActive ? "No note for that drug yet — Coming soon." : "No drugs in this section for the selected filter.";
    if (emptyCopy) emptyCopy.textContent = searchActive ? "This drug is not in the current MBBS library. Try a listed generic name or browse a drug section." : "Choose another study-year filter or go back to all sections.";
    const detail = document.getElementById("drug-detail");
    const selected = drugState.drug ? allDrugs().find(function (item) { return item.drug.id === drugState.drug; }) : null;
    const selectedIsVisible = selected && matches.some(function (item) { return item.drug.id === selected.drug.id; }) && (!drugState.category || selected.category.id === drugState.category);
    if (detail && selectedIsVisible) {
      detail.innerHTML = drugDetailMarkup(selected);
      detail.hidden = false;
    } else if (detail) {
      detail.innerHTML = "";
      detail.hidden = true;
      drugState.drug = null;
    }
    document.querySelectorAll("[data-drug-year]").forEach(function (button) {
      const active = button.dataset.drugYear === drugState.year;
      button.classList.toggle("active", active);
      button.setAttribute("aria-pressed", String(active));
    });
    refreshIcons();
  }

  mountSharedUI();
  updateWidgets();
  refreshIcons();
  const topicQuery = page === "study" ? new URLSearchParams(window.location.search).get("topic") : null;
  if (topicQuery) showStudyTopic(topicQuery, false);
  if (page === "mcqs") renderQuiz();
  if (page === "search") renderSearch();
  if (page === "drugs") renderDrugLibrary();

  document.addEventListener("click", function (event) {
    const drugCategoryButton = event.target.closest("[data-drug-category]");
    if (drugCategoryButton && page === "drugs") {
      drugState.category = drugCategoryButton.dataset.drugCategory;
      drugState.drug = null;
      renderDrugLibrary();
      document.getElementById("drug-list-wrap").scrollIntoView({ behavior: "smooth", block: "nearest" });
      return;
    }
    const drugOpenButton = event.target.closest("[data-drug-open]");
    if (drugOpenButton && page === "drugs") {
      drugState.drug = drugOpenButton.dataset.drugOpen;
      renderDrugLibrary();
      document.getElementById("drug-detail").scrollIntoView({ behavior: "smooth", block: "nearest" });
      return;
    }
    if (event.target.closest("[data-drug-close]") && page === "drugs") {
      drugState.drug = null;
      renderDrugLibrary();
      return;
    }
    if (event.target.closest("#drug-back-to-categories") && page === "drugs") {
      drugState.category = null;
      drugState.drug = null;
      renderDrugLibrary();
      document.getElementById("drug-categories").scrollIntoView({ behavior: "smooth", block: "nearest" });
      return;
    }
    const drugYearButton = event.target.closest("[data-drug-year]");
    if (drugYearButton && page === "drugs") {
      drugState.year = drugYearButton.dataset.drugYear;
      drugState.drug = null;
      renderDrugLibrary();
      return;
    }
    const goal = event.target.closest("[data-goal]");
    if (goal) { const wasDone = isGoalDone(goal.dataset.goal); setGoal(goal.dataset.goal, !wasDone); if (!wasDone) recordActivity(); return; }
    const reveal = event.target.closest("[data-reveal]");
    if (reveal) { const panel = document.getElementById(reveal.dataset.reveal); panel.hidden = !panel.hidden; reveal.setAttribute("aria-expanded", String(!panel.hidden)); reveal.textContent = panel.hidden ? "Show answer and explanation" : "Hide answer and explanation"; return; }
    const filter = event.target.closest("[data-filter]");
    if (filter) { filterQuestions(filter.dataset.filter); return; }
    const topicButton = event.target.closest("[data-topic-open]");
    if (topicButton) { showStudyTopic(topicButton.dataset.topicOpen, true); return; }
    const option = event.target.closest("[data-option]");
    if (option && page === "mcqs" && state.quiz.selected === null) {
      const question = questions[state.quiz.index];
      state.quiz.selected = Number(option.dataset.option);
      if (state.quiz.selected === question.answer) state.quiz.score += 1;
      state.saved.questionsAnswered = Number(state.saved.questionsAnswered || 0) + 1;
      if (state.quiz.selected === question.answer) state.saved.correctAnswers = Number(state.saved.correctAnswers || 0) + 1;
      persist(); recordActivity(); renderQuiz(); return;
    }
    const action = event.target.closest("[data-action]");
    if (!action) return;
    if (action.dataset.action === "complete-topic") {
      const completed = new Set(completedTopics());
      completed.add(action.dataset.topic);
      state.saved.completedTopics = Array.from(completed);
      persist(); setGoal("topic", true); recordActivity();
      showStudyTopic(action.dataset.topic, false);
    } else if (action.dataset.action === "next-question") {
      if (state.quiz.index >= questions.length - 1) { state.quiz.finished = true; setGoal("quiz", true); recordActivity(); }
      else { state.quiz.index += 1; state.quiz.selected = null; }
      renderQuiz();
    } else if (action.dataset.action === "restart-quiz") {
      state.quiz = { index: 0, selected: null, score: 0, finished: false }; renderQuiz();
    } else if (action.dataset.action === "case-answer") {
      const panel = document.getElementById("case-answer-panel");
      panel.hidden = !panel.hidden; action.textContent = panel.hidden ? "Reveal answer" : "Hide answer";
    } else if (action.dataset.action === "complete-case") {
      setGoal("case", true); recordActivity(); action.innerHTML = icon("check") + " Case explored"; action.disabled = true; refreshIcons();
    } else if (action.dataset.action === "review-notes") {
      setGoal("notes", true); recordActivity(); action.innerHTML = icon("check") + " Notes reviewed"; action.disabled = true; refreshIcons();
    }
  });

  const searchForm = document.getElementById("search-form");
  if (page === "drugs" && searchForm) searchForm.hidden = true;
  if (searchForm) searchForm.addEventListener("submit", function (event) {
    const query = document.getElementById("global-search").value.trim();
    if (!query) { event.preventDefault(); document.getElementById("global-search").focus(); }
  });
  const mobileMenu = document.getElementById("mobile-menu");
  if (mobileMenu) mobileMenu.addEventListener("click", function () {
    const sidebar = document.getElementById("sidebar");
    const open = !sidebar.classList.contains("open");
    sidebar.classList.toggle("open", open); this.setAttribute("aria-expanded", String(open));
  });
  const notificationButton = document.getElementById("notification-button");
  if (notificationButton) notificationButton.addEventListener("click", function () {
    const popover = document.getElementById("notification-popover");
    popover.hidden = !popover.hidden; this.setAttribute("aria-expanded", String(!popover.hidden));
  });
  const drugSearch = document.getElementById("drug-search");
  if (drugSearch) drugSearch.addEventListener("input", function () {
    drugState.query = this.value;
    drugState.category = null;
    renderDrugLibrary();
  });
  document.addEventListener("keydown", function (event) {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") { event.preventDefault(); document.getElementById("global-search").focus(); }
    if (event.key === "Escape") {
      const sidebar = document.getElementById("sidebar");
      const button = document.getElementById("mobile-menu");
      if (sidebar) sidebar.classList.remove("open");
      if (button) button.setAttribute("aria-expanded", "false");
      const popover = document.getElementById("notification-popover");
      if (popover) popover.hidden = true;
    }
    if (page === "drugs" && event.key === "/" && !/INPUT|TEXTAREA/.test(document.activeElement.tagName)) {
      event.preventDefault();
      document.getElementById("drug-search").focus();
    }
  });
  const chatForm = document.getElementById("chat-form");
  if (chatForm) chatForm.addEventListener("submit", function (event) {
    event.preventDefault();
    const input = document.getElementById("chat-input");
    const message = input.value.trim();
    if (!message) return;
    const windowEl = document.getElementById("chat-window");
    windowEl.insertAdjacentHTML("beforeend", '<div class="chat-bubble user">' + esc(message) + '</div><div class="chat-bubble">' + esc(tutorReply(message)) + '</div>');
    input.value = ""; windowEl.scrollTop = windowEl.scrollHeight; input.focus(); recordActivity();
  });

  if (page === "pyqs") filterQuestions("all");
})();
