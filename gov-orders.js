/* Government orders list on resources.html: filter by level + search. */
(function () {
  var list = document.getElementById("goList");
  if (!list) return;
  var items = Array.prototype.slice.call(list.querySelectorAll(".go-item"));
  var btns = Array.prototype.slice.call(document.querySelectorAll(".go-f"));
  var q = document.getElementById("goSearch");
  var count = document.getElementById("goCount");
  var empty = document.getElementById("goEmpty");
  var level = "all";
  function draw() {
    var words = (q.value || "").toLowerCase().trim().split(/\s+/).filter(Boolean);
    var shown = 0;
    items.forEach(function (el) {
      var txt = el.getAttribute("data-q") + " " + el.textContent.toLowerCase();
      var ok = (level === "all" || el.getAttribute("data-lvl") === level) &&
        words.every(function (w) { return txt.indexOf(w) !== -1; });
      el.hidden = !ok;
      if (ok) shown++;
    });
    count.textContent = "Showing " + shown + " of " + items.length + " orders";
    empty.hidden = shown !== 0;
  }
  btns.forEach(function (b) {
    b.addEventListener("click", function () {
      level = b.getAttribute("data-f");
      btns.forEach(function (x) { var on = x === b; x.classList.toggle("on", on); x.setAttribute("aria-pressed", on ? "true" : "false"); });
      draw();
    });
  });
  q.addEventListener("input", draw);
  // Open the first item so visitors see the format.
  if (items[0]) items[0].open = true;
})();
