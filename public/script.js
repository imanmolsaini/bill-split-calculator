document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('billForm');
  const result = document.getElementById('result');
  const historyDiv = document.getElementById('history');
  const tipButtons = document.querySelectorAll('.tip-btn');
  const tipInput = document.getElementById('tipPercentage');
  const toggleThemeBtn = document.getElementById('toggleTheme');
  const resetBtn = document.getElementById('resetBtn');

  // 💡 Load history
  loadHistory();

  // 🌙 Theme toggle
  toggleThemeBtn.addEventListener('click', () => {
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    document.documentElement.setAttribute('data-theme', isDark ? 'light' : 'dark');
    toggleThemeBtn.textContent = isDark ? '🌙' : '☀️';
  });

  // Tip preset buttons
  tipButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      tipInput.value = btn.dataset.tip;
    });
  });

  // Submit
  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const billAmount = document.getElementById('billAmount').value;
    const tipPercentage = tipInput.value;
    const numPeople = document.getElementById('numPeople').value;

    const res = await fetch('/api/calculate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ billAmount, tipPercentage, numPeople })
    });

    if (res.ok) {
      const data = await res.json();
      result.classList.remove('hidden');
      result.innerHTML = `
        <p>Tip Amount: <strong>$${data.tipAmount}</strong></p>
        <p>Total (incl. tip): <strong>$${data.total}</strong></p>
        <p>Each person pays: <strong>$${data.perPerson}</strong></p>
      `;

      // Save to history
      const newRecord = {
        date: new Date().toLocaleString(),
        billAmount,
        tipPercentage,
        numPeople,
        perPerson: data.perPerson
      };
      saveToHistory(newRecord);
    } else {
      result.classList.remove('hidden');
      result.innerHTML = `<p style="color:red;">Invalid input. Try again.</p>`;
    }
  });

  // Reset
  resetBtn.addEventListener('click', () => {
    result.classList.add('hidden');
  });

  // Save history
  function saveToHistory(entry) {
    const history = JSON.parse(localStorage.getItem('billHistory')) || [];
    history.push(entry);
    localStorage.setItem('billHistory', JSON.stringify(history));
    loadHistory();
  }

  // Load history
  function loadHistory() {
    const history = JSON.parse(localStorage.getItem('billHistory')) || [];
    if (history.length === 0) return;

    historyDiv.innerHTML = `<h3>Past Splits</h3><ul>` +
      history.map(item => `<li>${item.date}: $${item.perPerson} per person (${item.numPeople} people, ${item.tipPercentage}% tip)</li>`).join('') +
      `</ul>`;
  }
});