const API = "http://localhost:5000/api/expenses";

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

    // clear inputs
    document.getElementById("title").value = "";
    document.getElementById("amount").value = "";
    document.getElementById("category").value = "";

    loadExpenses();
  } catch (err) {
    console.error(err);
    alert("Error adding expense");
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

      // category mapping
      const cat = e.category || "Other";
      map[cat] = (map[cat] || 0) + Number(e.amount);

      // 🧾 create item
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
    console.error(err);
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
    }
  });
}

// 🚀 INIT
window.onload = loadExpenses;