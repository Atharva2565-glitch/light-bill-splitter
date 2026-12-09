function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, function (c) {
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
  });
}

var STORAGE_KEY = "lightBillSplitterStateV1";

function saveState() {
  try {
    var shops = Array.from(document.querySelectorAll(".shop")).map(function (d) {
      return {
        name: d.querySelector(".name").value,
        prev: d.querySelector(".prev").value,
        curr: d.querySelector(".curr").value,
      };
    });
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      totalBill: document.getElementById("totalBill").value,
      shops: shops,
    }));
  } catch (e) { /* storage unavailable — app still works in-memory */ }
}

function loadState() {
  try {
    var raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return false;
    var s = JSON.parse(raw);
    if (s.totalBill) document.getElementById("totalBill").value = s.totalBill;
    if (Array.isArray(s.shops) && s.shops.length) {
      s.shops.forEach(function (sh) { addShop(sh.name, sh.prev, sh.curr); });
      return true;
    }
  } catch (e) { /* fall through to a fresh shop */ }
  return false;
}

function addShop(name, prev, curr) {
  var div = document.createElement("div");
  div.className = "shop";

  var shopCount = document.querySelectorAll(".shop").length + 1;

  div.innerHTML =
    '<button type="button" class="remove-btn" onclick="removeShop(this)" title="Remove shop" aria-label="Remove shop">&times;</button>' +
    '<input type="text" placeholder="Shop ' + shopCount + ' Name" class="name" value="' + escapeHtml(name || "") + '">' +
    '<input type="number" placeholder="Previous Reading" class="prev" min="0" value="' + escapeHtml(prev == null ? "" : prev) + '">' +
    '<input type="number" placeholder="Current Reading" class="curr" min="0" value="' + escapeHtml(curr == null ? "" : curr) + '">';

  document.getElementById("shops").appendChild(div);
  updateShopCount();
  saveState();
}

function removeShop(btn) {
  if (document.querySelectorAll(".shop").length <= 1) {
    alert("At least one shop is required.");
    return;
  }
  btn.closest(".shop").remove();
  updateShopCount();
  saveState();
}

function updateShopCount() {
  var count = document.querySelectorAll(".shop").length;
  var shopCountElement = document.querySelector(".shop-count");
  if (shopCountElement) {
    shopCountElement.textContent = count + " Shop" + (count !== 1 ? "s" : "");
  }
}

function calculate() {
  var totalBill = Number(document.getElementById("totalBill").value);

  if (!totalBill || totalBill <= 0) {
    alert("Please enter a valid bill amount!");
    return;
  }

  var names = document.getElementsByClassName("name");
  var prevs = document.getElementsByClassName("prev");
  var currs = document.getElementsByClassName("curr");

  if (names.length === 0) {
    alert("Please add at least one shop!");
    return;
  }

  var shops = [];
  var totalUnits = 0;

  // Step 1: Calculate units per shop
  for (var i = 0; i < names.length; i++) {
    var name = names[i].value.trim() || ("Shop " + (i + 1));
    var prevRaw = prevs[i].value.trim();
    var currRaw = currs[i].value.trim();

    if (prevRaw === "" || currRaw === "") {
      alert("Please enter both readings for " + name + "!");
      return;
    }

    var prev = Number(prevRaw);
    var curr = Number(currRaw);

    if (isNaN(prev) || isNaN(curr) || prev < 0 || curr < 0) {
      alert("Please enter valid readings for " + name + "!");
      return;
    }

    if (curr < prev) {
      alert(name + ": Current reading cannot be less than previous reading!");
      return;
    }

    // Equal readings are allowed (0 units — e.g. a closed shop).
    var units = curr - prev;
    totalUnits += units;

    shops.push({ name: name, units: units });
  }

  if (totalUnits === 0) {
    alert("Total units cannot be zero. Please adjust the readings!");
    return;
  }

  // Step 2: Split the bill in proportion to units consumed
  var output = '<h3>📊 Bill Distribution</h3>';
  var totalCalculated = 0;

  shops.forEach(function (shop) {
    var bill = (shop.units / totalUnits) * totalBill;
    var pct = (shop.units / totalUnits) * 100;
    totalCalculated += bill;
    output += '<div class="result-item"><strong>' + escapeHtml(shop.name) + "</strong><br>Units: " +
      shop.units + " | Amount: ₹" + bill.toFixed(2) + " (" + pct.toFixed(1) + "%)</div>";
  });

  output += '<div style="margin-top: 15px; padding: 10px; background: white; border-radius: 5px; border-left: 3px solid #667eea;">' +
    "<strong>📈 Total Units:</strong> " + totalUnits + "<br>" +
    "<strong>💰 Total Bill:</strong> ₹" + totalCalculated.toFixed(2) +
    "</div>";

  var resultDiv = document.getElementById("result");
  resultDiv.innerHTML = output;
  resultDiv.classList.add("show");
  saveState();
}

function resetForm() {
  document.getElementById("totalBill").value = "";
  document.getElementById("shops").innerHTML = "";
  document.getElementById("result").innerHTML = "";
  document.getElementById("result").classList.remove("show");
  try { localStorage.removeItem(STORAGE_KEY); } catch (e) {}

  // Add 1 default shop again
  addShop();
}

// Auto-save as the user types
document.addEventListener("input", function (e) {
  if (e.target.matches("#totalBill, .shop input")) saveState();
});

// Load saved state, or start with one default shop
window.onload = function () {
  if (!loadState()) addShop();
  updateShopCount();
};
