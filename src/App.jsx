import { useMemo, useState } from "react";
import "./App.css";

// ---------- Config ----------
const FIELDS = {
  loanAmount: {
    label: "Loan amount",
    prefix: "₹",
    min: 10000,
    max: 100000000,
    step: 10000,
    decimals: 2,
    placeholder: "e.g. 500000",
  },
  interestRate: {
    label: "Annual interest rate",
    suffix: "%",
    min: 0,
    max: 50,
    step: 0.1,
    decimals: 2,
    placeholder: "e.g. 8.5",
  },
  tenure: {
    label: "Loan tenure",
    suffix: "months",
    min: 1,
    max: 600,
    step: 1,
    decimals: 0,
    placeholder: "e.g. 60",
  },
};

const INITIAL = { loanAmount: "", interestRate: "", tenure: "" };

// ---------- Helpers ----------
const inr = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 2,
});
const inrWhole = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});
const formatINR = (n) => inr.format(n);

const sanitize = (raw, decimals) => {
  let v = raw.replace(decimals > 0 ? /[^\d.]/g : /\D/g, "");
  if (decimals > 0) {
    const [whole, ...rest] = v.split(".");
    v = rest.length ? `${whole}.${rest.join("").slice(0, decimals)}` : whole;
  }
  return v.replace(/^0+(?=\d)/, "");
};

const validateField = (name, value) => {
  const f = FIELDS[name];
  const v = value.trim();

  if (v === "") return `${f.label} is required.`;
  if (v === ".") return "Enter a valid number.";
  if (!/^\d+(\.\d+)?$/.test(v)) return "Use numbers only.";

  const n = Number(v);
  if (!Number.isFinite(n)) return "Enter a valid number.";

  if (name === "tenure" && !Number.isInteger(n))
    return "Tenure must be a whole number of months.";

  if (name === "interestRate") {
    if (n < f.min || n > f.max)
      return `Rate must be between ${f.min}% and ${f.max}%.`;
    return "";
  }
  if (name === "loanAmount") {
    if (n < f.min) return `Minimum loan amount is ${inrWhole.format(f.min)}.`;
    if (n > f.max) return `Maximum loan amount is ${inrWhole.format(f.max)}.`;
    return "";
  }
  if (n < f.min || n > f.max)
    return `Tenure must be between ${f.min} and ${f.max} months.`;
  return "";
};

const validateAll = (values) =>
  Object.keys(FIELDS).reduce((acc, key) => {
    const msg = validateField(key, values[key]);
    if (msg) acc[key] = msg;
    return acc;
  }, {});

const computeEMI = ({ loanAmount, interestRate, tenure }) => {
  const principal = Number(loanAmount);
  const months = Number(tenure);
  const r = Number(interestRate) / 12 / 100;

  const emi =
    r === 0
      ? principal / months
      : (principal * r * Math.pow(1 + r, months)) /
        (Math.pow(1 + r, months) - 1);

  const total = emi * months;
  return {
    emi,
    total,
    interest: Math.max(total - principal, 0),
    principal,
    months,
  };
};

const formatTenure = (months) => {
  const y = Math.floor(months / 12);
  const m = months % 12;
  if (!y) return `${m} month${m > 1 ? "s" : ""}`;
  if (!m) return `${y} year${y > 1 ? "s" : ""}`;
  return `${y} yr ${m} mo`;
};

// ---------- Components ----------
function Field({ name, value, error, touched, onChange, onBlur }) {
  const f = FIELDS[name];
  const showError = touched && error;
  const numeric = Number(value);
  const hasValue = value !== "" && Number.isFinite(numeric);
  const sliderValue = hasValue
    ? Math.min(Math.max(numeric, f.min), f.max)
    : f.min;
  const fillPct = ((sliderValue - f.min) / (f.max - f.min)) * 100;
  const id = `field-${name}`;

  return (
    <div className={`field ${showError ? "has-error" : ""}`}>
      <div className="field-head">
        <label htmlFor={id}>{f.label}</label>
        <span className="field-range">
          {name === "loanAmount" && `${inrWhole.format(f.min)} – ${inrWhole.format(f.max)}`}
          {name === "interestRate" && `${f.min}% – ${f.max}%`}
          {name === "tenure" && `${f.min} – ${f.max} months`}
        </span>
      </div>

      <div className="input-wrap">
        {f.prefix && <span className="adornment">{f.prefix}</span>}
        <input
          id={id}
          type="text"
          inputMode={f.decimals > 0 ? "decimal" : "numeric"}
          autoComplete="off"
          placeholder={f.placeholder}
          value={value}
          aria-invalid={showError ? "true" : "false"}
          aria-describedby={`${id}-msg`}
          onChange={(e) => onChange(name, sanitize(e.target.value, f.decimals))}
          onBlur={() => onBlur(name)}
        />
        {f.suffix && <span className="adornment end">{f.suffix}</span>}
      </div>

      <input
        className="slider"
        type="range"
        min={f.min}
        max={f.max}
        step={f.step}
        value={sliderValue}
        aria-label={`${f.label} slider`}
        style={{ "--fill": `${fillPct}%` }}
        onChange={(e) => {
          onChange(name, e.target.value);
          onBlur(name);
        }}
      />

      <p
        id={`${id}-msg`}
        className="hint"
        role={showError ? "alert" : undefined}
      >
        {showError
          ? error
          : name === "loanAmount" && value && !error
          ? formatINR(Number(value))
          : name === "tenure" && value && !error
          ? `≈ ${formatTenure(Number(value))}`
          : "\u00A0"}
      </p>
    </div>
  );
}

function Donut({ principal, interest }) {
  const total = principal + interest;
  const interestPct = total ? (interest / total) * 100 : 0;
  const R = 54;
  const C = 2 * Math.PI * R;
  const interestLen = (interestPct / 100) * C;

  return (
    <svg
      viewBox="0 0 140 140"
      className="donut"
      role="img"
      aria-label={`Interest is ${interestPct.toFixed(1)} percent of total payment`}
    >
      <defs>
        <linearGradient id="gInterest" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#ffcf7a" />
          <stop offset="100%" stopColor="#f2a63b" />
        </linearGradient>
      </defs>
      <circle cx="70" cy="70" r={R} className="donut-track" />
      <circle
        cx="70"
        cy="70"
        r={R}
        className="donut-interest"
        strokeDasharray={`${interestLen} ${C - interestLen}`}
        transform="rotate(-90 70 70)"
      />
      <text x="70" y="66" textAnchor="middle" className="donut-num">
        {interestPct.toFixed(1)}%
      </text>
      <text x="70" y="84" textAnchor="middle" className="donut-lbl">
        is interest
      </text>
    </svg>
  );
}

function App() {
  const [values, setValues] = useState(INITIAL);
  const [touched, setTouched] = useState({});
  const [calculated, setCalculated] = useState(false);

  const errors = useMemo(() => validateAll(values), [values]);
  const isValid = Object.keys(errors).length === 0;

  const result = useMemo(
    () => (calculated && isValid ? computeEMI(values) : null),
    [calculated, isValid, values]
  );

  const handleChange = (name, val) =>
    setValues((prev) => ({ ...prev, [name]: val }));

  const handleBlur = (name) =>
    setTouched((prev) => ({ ...prev, [name]: true }));

  const handleSubmit = (e) => {
    e.preventDefault();
    setTouched({ loanAmount: true, interestRate: true, tenure: true });
    if (isValid) setCalculated(true);
    else {
      setCalculated(false);
      const first = Object.keys(errors)[0];
      document.getElementById(`field-${first}`)?.focus();
    }
  };

  const handleReset = () => {
    setValues(INITIAL);
    setTouched({});
    setCalculated(false);
  };

  return (
    <main className="page">
      <header className="head">
        <p className="eyebrow">Loan planning</p>
        <h1>EMI calculator</h1>
        <p className="sub">
          See what you'll pay every month — and how much of it goes to interest.
        </p>
      </header>

      <div className="layout">
        <form className="panel form" onSubmit={handleSubmit} noValidate>
          <div className="panel-head">
            <h2>Loan details</h2>
            <p>Adjust with the sliders or type a value.</p>
          </div>

          {Object.keys(FIELDS).map((name) => (
            <Field
              key={name}
              name={name}
              value={values[name]}
              error={errors[name]}
              touched={touched[name]}
              onChange={handleChange}
              onBlur={handleBlur}
            />
          ))}

          <div className="actions">
            <button type="submit" className="btn primary">
              Calculate EMI
            </button>
            <button type="button" className="btn ghost" onClick={handleReset}>
              Reset
            </button>
          </div>
        </form>

        <section className="panel result" aria-live="polite">
          {result ? (
            <>
              <p className="result-label">Monthly EMI</p>
              <p className="result-emi">{formatINR(result.emi)}</p>
              <p className="result-sub">for {formatTenure(result.months)}</p>

              <div className="chart-row">
                <Donut principal={result.principal} interest={result.interest} />
                <ul className="legend">
                  <li>
                    <span className="dot principal" />
                    <div>
                      <span>Principal</span>
                      <strong>{formatINR(result.principal)}</strong>
                    </div>
                  </li>
                  <li>
                    <span className="dot interest" />
                    <div>
                      <span>Total interest</span>
                      <strong>{formatINR(result.interest)}</strong>
                    </div>
                  </li>
                </ul>
              </div>

              <div className="total">
                <span>Total payment</span>
                <strong>{formatINR(result.total)}</strong>
              </div>
            </>
          ) : (
            <div className="empty">
              <div className="empty-icon" aria-hidden="true">₹</div>
              <h2>Your EMI will appear here</h2>
              <p>Enter the loan amount, rate and tenure, then select Calculate EMI.</p>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

export default App;