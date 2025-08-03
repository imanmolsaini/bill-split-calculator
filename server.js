const express = require('express');
const path = require('path');
const app = express();

app.use(express.static('public'));
app.use(express.json());

app.post('/calculate', (req, res) => {
  const { billAmount, tipPercentage, numPeople } = req.body;

  const bill = parseFloat(billAmount);
  const tip = parseFloat(tipPercentage);
  const people = parseInt(numPeople);

  if (isNaN(bill) || isNaN(tip) || isNaN(people) || people <= 0) {
    return res.status(400).json({ error: "Invalid input" });
  }

  const tipAmount = (tip / 100) * bill;
  const totalBill = bill + tipAmount;
  const perPerson = totalBill / people;

  res.json({
    total: totalBill.toFixed(2),
    tipAmount: tipAmount.toFixed(2),
    perPerson: perPerson.toFixed(2)
  });
});

app.listen(3000, () => {
  console.log('🔥 Server running at http://localhost:3000');
});