
import { useState } from "react";
import "./App.css";

function App() {
  // Input states
  const [loanAmount, setLoanAmount] = useState("");
  const [interestRate, setInterestRate] = useState("");
  const [tenure, setTenure] = useState("");

  // Result and error states
  const [emi, setEmi] = useState(null);
  const [totalInterest, setTotalInterest] = useState(null);
  const [totalPayment, setTotalPayment] = useState(null);
  const [error, setError] = useState("");

  // EMI calculation
  const calculateEMI = () => {
    setError("");
    setEmi(null);
    setTotalInterest(null);
    setTotalPayment(null);

    const principal = Number(loanAmount);
    const annualRate = Number(interestRate);
    const months = Number(tenure);

    // Input validation
    if (
      loanAmount.trim() === "" ||
      interestRate.trim() === "" ||
      tenure.trim() === ""
    ) {
      setError("Please fill in all fields.");
      return;
    }

    if (!Number.isFinite(principal) || principal <= 0) {
      setError("Loan amount must be greater than zero.");
      return;
    }

    if (
      !Number.isFinite(annualRate) ||
      annualRate < 0 ||
      annualRate > 100
    ) {
      setError("Interest rate must be between 0 and 100%.");
      return;
    }

    if (
      !Number.isInteger(months) ||
      months <= 0 ||
      months > 600
    ) {
      setError("Tenure must be between 1 and 600 months.");
      return;
    }

    // Convert annual interest rate into monthly rate
    const monthlyRate = annualRate / 12 / 100;

    let monthlyEMI;

    // Handle zero interest rate
    if (monthlyRate === 0) {
      monthlyEMI = principal / months;
    } else {
      const factor = Math.pow(1 + monthlyRate, months);

      monthlyEMI =
        (principal * monthlyRate * factor) /
        (factor - 1);
    }

    // Calculate total amounts
    const totalAmount = monthlyEMI * months;
    const interest = totalAmount - principal;

    setEmi(monthlyEMI);
    setTotalInterest(interest);
    setTotalPayment(totalAmount);
  };

  // Format currency
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2,
    }).format(amount);
  };

  return (
    <div className="app">
      <h1>Loan EMI Calculator</h1>
      <p>Calculate your monthly loan payments easily.</p>

      <div className="calculator">

        <div className="input-group">
          <label>Loan Amount (₹)</label>
          <input
            type="number"
            placeholder="Enter loan amount"
            value={loanAmount}
            onChange={(e) => setLoanAmount(e.target.value)}
          />
        </div>

        <div className="input-group">
          <label>Annual Interest Rate (%)</label>
          <input
            type="number"
            placeholder="Enter interest rate"
            value={interestRate}
            onChange={(e) => setInterestRate(e.target.value)}
          />
        </div>

        <div className="input-group">
          <label>Loan Tenure (Months)</label>
          <input
            type="number"
            placeholder="Enter tenure in months"
            value={tenure}
            onChange={(e) => setTenure(e.target.value)}
          />
        </div>

        <button onClick={calculateEMI}>
          Calculate EMI
        </button>

        {error && (
          <p className="error">{error}</p>
        )}

        {emi !== null && (
          <div className="results">
            <h2>Calculation Results</h2>

            <h3>Monthly EMI</h3>
            <h2>{formatCurrency(emi)}</h2>

            <p>
              Total Interest: {formatCurrency(totalInterest)}
            </p>

            <p>
              Total Payment: {formatCurrency(totalPayment)}
            </p>
          </div>
        )}

      </div>
    </div>
  );
}

export default App;
