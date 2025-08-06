// Exact schedule with fixed payout dates on the 10th
const schedule = [
  { member: "Shuaib", date: new Date("2025-08-11") },
  { member: "Mohamoud", date: new Date("2025-09-11") },
  { member: "Hamse", date: new Date("2025-10-11") },
  { member: "Abdishakur Gabal", date: new Date("2025-11-11") },
  { member: "Browny", date: new Date("2025-12-11") },
  { member: "Bashir", date: new Date("2026-01-11") },
  { member: "Aamin", date: new Date("2026-02-11") },
  { member: "Shiine", date: new Date("2026-03-11") },
  { member: "Ridwan", date: new Date("2026-04-11") },
  { member: "Yaxye", date: new Date("2026-05-11") },
];

const today = new Date();
const tbody = document.querySelector("#schedule tbody");
const STORAGE_KEY = "rotating_savings_paid_fixed";

// Load paid statuses
let paidMap = {};
try {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (raw) paidMap = JSON.parse(raw);
} catch (e) {
  console.warn("localStorage read failed:", e);
}

function savePaidMap() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(paidMap));
}

// Build rows with status
const rows = schedule.map(item => {
  const key = `${item.member}-${item.date.getFullYear()}-${item.date.getMonth()}-${item.date.getDate()}`;
  const isPast = today >= new Date(item.date.getFullYear(), item.date.getMonth(), item.date.getDate() + 1); // after that date
  const paid = !!paidMap[key];
  let displayStatus;
  if (paid) displayStatus = "Paid";
  else if (isPast) displayStatus = "Completed";
  else displayStatus = "Upcoming";

  return {
    member: item.member,
    payoutDate: item.date,
    key,
    paid,
    isPast,
    displayStatus
  };
});

// Next unpaid upcoming (closest future date not paid)
const nextUnpaid = rows
  .filter(r => !r.paid && !r.isPast)
  .sort((a, b) => a.payoutDate - b.payoutDate)[0];

// Render today
document.getElementById("today").textContent = today.toDateString();

// Render next round
const nextRoundEl = document.getElementById("next-round");
if (nextUnpaid) {
  nextRoundEl.textContent = `Next round: ${nextUnpaid.member} — ${nextUnpaid.payoutDate.toLocaleString("default", { month: "long", day: "numeric", year: "numeric" })}`;
} else {
  nextRoundEl.textContent = "All rounds are either paid or completed.";
}

// Populate table
tbody.innerHTML = "";
rows.forEach(r => {
  const tr = document.createElement("tr");
  if (nextUnpaid && r.key === nextUnpaid.key) tr.classList.add("next-unpaid");

  const dateStr = r.payoutDate.toLocaleString("default", { month: "long", day: "numeric", year: "numeric" });
  const statusText = r.paid ? "Paid" : (r.isPast ? "Completed" : "Upcoming");

  tr.innerHTML = `
    <td>${dateStr}</td>
    <td>${r.member}</td>
    <td>
      <span class="status ${r.paid ? "paid" : (r.isPast ? "completed" : "upcoming")}" data-key="${r.key}">
        ${statusText}
      </span>
    </td>
  `;
  tbody.appendChild(tr);
});

// Toggle paid/unpaid
document.querySelectorAll(".status").forEach(el => {
  el.addEventListener("click", () => {
    const key = el.dataset.key;
    if (paidMap[key]) delete paidMap[key];
    else paidMap[key] = true;
    savePaidMap();
    setTimeout(() => location.reload(), 100);
  });
});

// Summary counts
const totalRounds = rows.length;
const completedCount = rows.filter(r => r.paid || r.isPast).length;
const remaining = rows.filter(r => !r.paid && !r.isPast).length;

document.getElementById("total-rounds").textContent = totalRounds;
document.getElementById("completed-count").textContent = completedCount;
document.getElementById("remaining-count").textContent = remaining;
