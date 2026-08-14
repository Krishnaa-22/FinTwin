# FinTwin 🧬💰

### AI-Powered Financial Life Optimizer

> **One decision. Multiple consequences. One optimized future.**

FinTwin is an AI-powered financial life simulator that models a person's income, expenses, savings, and goals to understand how financial decisions affect their entire future.

Instead of simply asking:

> **"Can I afford this?"**

FinTwin asks:

> **"How will this decision affect everything else I want — and what is the best alternative?"**

---

## 🚀 The Problem

People rarely have just one financial goal.

They may want to:

* 🏍️ Buy a vehicle
* 🛡️ Build an emergency fund
* ✈️ Travel
* 🎓 Pay for higher education
* 🏠 Buy a house
* 📈 Invest
* 💳 Pay off debt

But all of these goals compete for the same limited pool of money.

A decision that looks affordable in isolation can silently delay several other goals.

Traditional finance apps primarily show:

> Balance → Spending → Progress

FinTwin focuses on:

> **Decision → Consequences → Optimization**

---

## 💡 What FinTwin Does

FinTwin creates a **digital model of a user's financial life**.

A user can define:

```text
Income
Expenses
Savings
Investments
Debt
Goals
Priorities
Deadlines
```

FinTwin then models how these variables interact.

For example:

```text
Buy ₹2L Bike
       ↓
Lower monthly cash flow
       ↓
Emergency Fund delayed 5 months
       ↓
House goal delayed 3 months
```

Instead of stopping there, FinTwin searches for an alternative:

```text
Delay Bike by 4 months
        +
Reduce Travel Allocation
        +
Increase Emergency Fund Allocation
        ↓
Major Goals remain achievable
```

---

# 🧠 Core Features

### Financial Twin

A live model of the user's financial situation.

Tracks:

* Income
* Expenses
* Savings
* Investments
* Debt
* Goal allocations
* Available cash flow

---

### 🎯 Goal Relationship Graph

Goals are treated as an interconnected system rather than isolated targets.

FinTwin identifies:

* Goal conflicts
* Dependencies
* Shared capital requirements
* Timeline changes
* Risk propagation

---

### ⚔️ Goal Collision Engine

Detects when one financial decision negatively affects other goals.

Example:

```text
Bike Purchase
    ↓
Emergency Fund  -5 months
House           -3 months
Trip            -1 month
```

---

### 🟢 Goal Dependency Engine

Not every relationship is negative.

FinTwin can identify situations where one decision can improve another goal.

Example:

```text
Reduce discretionary spending
        ↓
Higher monthly surplus
        ↓
Emergency Fund grows faster
        ↓
House allocation increases
```

---

### 🔮 What-If Simulator

Test financial decisions before making them.

Examples:

* What if I buy a bike?
* What if my salary drops 20%?
* What if I change jobs?
* What if my rent increases?
* What if I take a loan?
* What if I delay a goal?

The financial model is recalculated for the new scenario.

---

### 💥 Financial Stress Test

Simulates unexpected events such as:

* Job loss
* Income reduction
* Large emergency expenses
* Increased living costs
* Investment downturns

FinTwin determines which goals survive the scenario and what minimum changes are required.

---

### 🤖 AI Optimizer

Instead of only identifying problems, FinTwin searches for better combinations of:

* Goal priorities
* Deadlines
* Monthly allocations
* Spending
* Financial decisions

The result is an actionable alternative rather than just a warning.

---

### 🚨 Early Warning

Detects goals that are likely to miss their deadlines **before they actually fail**.

---

### 🕵️ Financial Autopsy

When a financial plan fails, FinTwin works backwards to explain why.

Example:

```text
Higher Bike EMI
       ↓
Lower Free Cash Flow
       ↓
Reduced Emergency Allocation
       ↓
Unexpected Expense
       ↓
Trip Budget Exceeded
```

This helps users understand the root cause rather than simply seeing that a goal failed.

---

### 🔄 Continuous Replanning

When income, expenses, or priorities change, FinTwin can recalculate the financial plan and recommend a new path.

---

# 🏗️ Architecture

```text
┌────────────────────┐
│     User Input     │
│                    │
│ Income             │
│ Expenses           │
│ Savings            │
│ Goals              │
│ Priorities         │
│ Decisions          │
└─────────┬──────────┘
          │
          ▼
┌────────────────────┐
│      Frontend      │
│                    │
│ React              │
│ TypeScript         │
│ Vite               │
│ Tailwind CSS       │
└─────────┬──────────┘
          │
          ▼
┌────────────────────┐
│ Financial Engine   │
│                    │
│ Cash Flow          │
│ Goal Graph         │
│ Collision Engine   │
│ Dependency Engine  │
│ Scenario Simulator │
└─────────┬──────────┘
          │
          ▼
┌────────────────────┐
│ Optimization / AI  │
│                    │
│ Scenario reasoning │
│ Optimization       │
│ Recommendations    │
└─────────┬──────────┘
          │
          ▼
┌────────────────────┐
│      FinTwin       │
│                    │
│ Optimal Plan       │
│ Goal Impact        │
│ Risk Alerts        │
│ What-If Results    │
└────────────────────┘
```

---

# 🖥️ Product Experience

FinTwin is designed around a financial intelligence dashboard rather than a traditional budgeting interface.

### Overview

A high-level view of:

* Financial health
* Goal progress
* Cash flow
* Goal collisions
* Recommendations
* Financial timeline

### Goals

Explore each goal and understand how it interacts with the rest of the financial plan.

### Financial Twin

Visualize the user's financial system as an interconnected model.

### What-If

Create and compare financial scenarios.

### Stress Test

Test resilience against unexpected financial shocks.

### Insights

Receive early warnings and optimization opportunities.

### Financial Autopsy

Understand why a financial plan succeeded or failed.

---

# 🎬 Killer Demo

The core FinTwin demonstration:

### Step 1

Judge says:

> **"I want to buy a ₹2L bike."**

FinTwin simulates the decision.

### Step 2

FinTwin identifies:

```text
🔴 Emergency Fund
Delayed by 5 months

🟡 House
Delayed by 3 months

🟢 Still affordable
```

### Step 3

The judge changes the scenario:

> **"What if my salary drops 20%?"**

FinTwin stress-tests the entire financial future.

### Step 4

FinTwin responds:

> **"Your original plan is no longer achievable. Here's the minimum change required to preserve your highest-priority goals."**

This is the core idea behind FinTwin:

**Don't just track the present. Simulate the consequences of the future.**

---

# 🎨 Design

FinTwin uses a premium financial-intelligence aesthetic built around:

* Deep olive
* Warm silver
* Off-white
* Charcoal
* Subtle glassmorphism
* Data visualization
* Minimal motion
* High information density

The goal is to make FinTwin feel like a **financial command center**, rather than a conventional budgeting application.

---

# 🛠️ Tech Stack

### Frontend

* React
* TypeScript
* Vite
* Tailwind CSS
* Lucide React
* Recharts

### Intelligence Layer

The architecture separates deterministic financial calculations from AI reasoning.

Financial calculations should remain reproducible and explainable, while AI can be used for interpretation, scenario reasoning, and recommendations.

---

# ⚙️ Getting Started

Clone the repository:

```bash
git clone https://github.com/Krishnaa-22/FinTwin.git
cd FinTwin
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Open the local development URL shown by Vite.

---

# 📁 Project Structure

```text
FinTwin/
│
├── public/
│
├── src/
│   ├── components/
│   ├── pages/
│   ├── data/
│   ├── hooks/
│   ├── lib/
│   └── ...
│
├── package.json
├── vite.config.*
├── tailwind.config.*
└── README.md
```

---

# 🔐 Financial Safety

FinTwin is a financial planning and simulation prototype.

It does **not** replace a qualified financial advisor.

The system should clearly distinguish:

* simulated outcomes
* assumptions
* estimates
* deterministic calculations
* AI-generated recommendations

Users should verify important financial decisions independently before acting on them.

---

# 🌍 Future Scope

FinTwin could evolve into a broader **Financial Operating System**.

Potential extensions include:

* 👨‍👩‍👧 Family and couple financial planning
* 🏦 Bank account integrations
* 🧬 Personalized financial behavior models
* 📱 Real-time financial risk alerts
* 🌍 Life-event simulations
* 🏢 SME financial twins
* 🤖 Approved financial-action agents
* 📊 Personalized financial-product comparison
* 🔮 Retirement and long-term life simulation
* 🔗 Open APIs for banks and fintech platforms

---

# 🏆 Why FinTwin?

Most financial tools answer:

> **"Where is my money?"**

FinTwin answers:

> **"Where can my money take me?"**

The key differentiation is the **Goal Conflict + Dependency + Optimization layer**.

We don't just forecast finances.

### We optimize the future.

---

# 👥 Team

**FinTwin — ORIGINS 2026**

Built for the CSI-VITC ORIGINS 2026 Hackathon.

Team:

* Add team member names here
* Add team member names here
* Add team member names here
* Add team member names here

---

# 📄 License

This project is open source.

Add your chosen OSI-compliant license here before submission.
