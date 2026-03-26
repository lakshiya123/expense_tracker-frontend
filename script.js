const API = "https://expense-tracker-backend-65cj.onrender.com/api/expenses";

let pieChart, barChart;

// ➕ ADD
async function addExpense() {
  const title = document.getElementById("title").value.trim();
  const amount = document.getElementById("amount").value;
  const category = document.getElementById("category").value.trim() || "Other";

  if (!title || !amount) {
    alert("Fill all fields");
    return;
  }

  try {
    await fetch(API, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, amount, category })
    });

    document.getElementById("title").value = "";
    document.getElementById("amount").value = "";
    document.getElementById("category").value = "";

    loadExpenses();
  } catch (err) {
    alert("Server error");
    console.error(err);
  }
}

// 📥 LOAD
async function loadExpenses() {
  try {
    const res = await fetch(API);
    const data = await res.json();

    const list = document.getElementById("list");
    const totalEl = document.getElementById("total");

    list.innerHTML = "";
    let total = 0;
    let map = {};

    data.forEach(e => {
      total += Number(e.amount);

      const cat = e.category || "Other";
      map[cat] = (map[cat] || 0) + Number(e.amount);

      const li = document.createElement("li");

      li.innerHTML = `
        <div>
          <strong>${e.title}</strong><br>
          ₹${e.amount} (${cat})
        </div>
        <button class="delete-btn" onclick="deleteExpense('${e._id}')">🗑️</button>
      `;

      list.appendChild(li);
    });

    totalEl.innerText = total;

    renderCharts(map);

  } catch (err) {
    console.error("Fetch error:", err);
  }
}

// ❌ DELETE
async function deleteExpense(id) {
  if (!confirm("Delete this expense?")) return;

  try {
    await fetch(`${API}/${id}`, {
      method: "DELETE"
    });

    loadExpenses();
  } catch (err) {
    console.error(err);
  }
}

// 📊 CHARTS
function renderCharts(map) {
  const labels = Object.keys(map);
  const values = Object.values(map);

  if (pieChart) pieChart.destroy();
  if (barChart) barChart.destroy();

  pieChart = new Chart(document.getElementById("pieChart"), {
    type: "pie",
    data: {
      labels,
      datasets: [{
        data: values,
        backgroundColor: [
          "#22c55e",
          "#3b82f6",
          "#f59e0b",
          "#ef4444",
          "#a855f7"
        ]
      }]
    }
  });

  barChart = new Chart(document.getElementById("barChart"), {
    type: "bar",
    data: {
      labels,
      datasets: [{
        label: "Expenses",
        data: values,
        backgroundColor: "#3b82f6"
      }]
    },
    options: {
      responsive: true,
      plugins: {
        legend: {
          display: false
        }
      }
    }
  });
}

window.onload = loadExpenses;