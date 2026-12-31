(function () {
  "use strict";
  var KEY = "pbi-course-done";
  function read() { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { return []; } }
  function save(list) { try { localStorage.setItem(KEY, JSON.stringify(list)); } catch (e) { /* private window: progress just isn't kept */ } }
  var done = read();

  // Menu on small screens
  var menu = document.getElementById("menu"), side = document.getElementById("side");
  if (menu && side) menu.addEventListener("click", function () {
    var open = side.classList.toggle("open");
    menu.setAttribute("aria-expanded", String(open));
    menu.textContent = open ? "Close" : "Modules";
    if (open) window.scrollTo(0, 0);
  });

  // Copy buttons
  document.querySelectorAll(".code").forEach(function (box) {
    var b = document.createElement("button");
    b.type = "button"; b.textContent = "Copy";
    b.addEventListener("click", function () {
      var text = box.querySelector("code").textContent;
      function ok() { b.textContent = "Copied"; setTimeout(function () { b.textContent = "Copy"; }, 1600); }
      function old() {
        var t = document.createElement("textarea"); t.value = text; document.body.appendChild(t); t.select();
        try { document.execCommand("copy"); ok(); } catch (e) { b.textContent = "Select and copy"; }
        t.remove();
      }
      if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(ok, old); else old();
    });
    box.appendChild(b);
  });

  // Progress, kept only in this browser
  document.querySelectorAll("[data-mod]").forEach(function (el) {
    if (done.indexOf(+el.dataset.mod) < 0) return;
    if (el.classList.contains("ok")) el.textContent = "Done"; else el.classList.add("done");
  });
  var count = document.getElementById("count");
  if (count && done.length) count.textContent = done.length + " of 20 modules done in this browser.";
  var btn = document.getElementById("done");
  if (btn) {
    var n = +btn.dataset.n;
    var show = function () { var on = done.indexOf(n) >= 0; btn.textContent = on ? "Done. Undo?" : "Mark module as done"; btn.setAttribute("aria-pressed", String(on)); };
    btn.addEventListener("click", function () {
      done = read(); var i = done.indexOf(n);
      if (i < 0) done.push(n); else done.splice(i, 1);
      save(done); show();
    });
    show();
  }

  // Course videos: see assets/videos.js
  var vids = window.COURSE_VIDEOS || {};
  Object.keys(vids).forEach(function (id) {
    var h;
    if (id.indexOf(".") > 0) h = document.getElementById("lesson-" + id.replace(".", "-"));
    else if (btn && btn.dataset.n === id) h = document.querySelector("main .need") || document.querySelector("main h1");
    if (!h) return;
    var v = vids[id], fig = document.createElement("figure"), el = document.createElement("video"), cap = document.createElement("figcaption");
    el.controls = true; el.playsInline = true; el.preload = "metadata"; el.src = v.file;
    el.setAttribute("aria-label", v.title); cap.textContent = v.title;
    fig.appendChild(el); fig.appendChild(cap);
    el.addEventListener("error", function () { fig.remove(); });
    h.insertAdjacentElement("afterend", fig);
  });
})();
