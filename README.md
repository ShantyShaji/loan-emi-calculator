
# Loan EMI Calculator

A simple and responsive Loan EMI Calculator built using React.js and JavaScript.

## Features

- Calculate monthly loan EMI.
- Calculate total interest payable.
- Calculate total loan repayment.
- Input validation.
- Handles zero interest rate.
- Indian Rupee currency formatting.
- Responsive design.

## Technologies Used

- React.js
- JavaScript
- CSS
- Vite

## Installation

1. Clone the repository:

   git clone https://github.com/ShantyShaji/loan-emi-calculator.git

2. Navigate to the project:

   cd loan-emi-calculator

3. Install dependencies:

   npm install

4. Start the development server:

   npm run dev

## EMI Formula

EMI = P × R × (1 + R)^N / ((1 + R)^N - 1)

Where:

- P = Principal loan amount
- R = Monthly interest rate
- N = Loan tenure in months

For zero interest:

EMI = P / N

## Author

Shantimol S
