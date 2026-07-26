# ✦ Lumina — Personal Finance Desktop App

> A sleek, privacy-first desktop financial manager built in **Philippine Peso (₱)**. Track balances, monitor expenses, manage scheduled debt installments, and export reports — all locally on your machine.

---

## 🚀 Features

- **Personalized Onboarding:** Adaptive welcome setup saving your preferred display nickname.
- **Dynamic Balance Engine:** Track Cash and GCash wallet balances with dynamic timeframe breakdowns (All-Time, Year, Month, Week, Date).
- **Adaptive Slang Categorization:** Localized transaction classifier mapping local terms (e.g. *chuchu* ➔ Food).
- **Debt & Installment Manager:** Automated payment execution with automatic wallet balance deduction.
- **Export & Analytics:** Built-in PDF and CSV report export tools for accounting and tax records.
- **Modern UI:** Built with sleek glassmorphism, responsive dark mode, and custom Lumina branding.

---

## 🛠️ Tech Stack

- **Desktop Engine:** [Electron](https://www.electronjs.org/)
- **Frontend Framework:** [React 18](https://react.dev/) + [Vite](https://vitejs.dev/)
- **Styling & Components:** [Tailwind CSS](https://tailwindcss.com/) + Google Material Symbols
- **Charts & PDF Export:** [Recharts](https://recharts.org/) + [jsPDF](https://github.com/parallax/jsPDF)
- **Packager:** [electron-builder](https://www.electron.build/)

---

## 📥 Download Windows Executable (.exe)

You can download the latest standalone **NSIS Setup Installer** or **Portable Executable** directly from GitHub Releases:

👉 **[Download Latest Lumina Desktop Release](https://github.com/your-username/lumina-finance/releases)**

---

## 💻 Local Setup & Development

### 1. Prerequisites
- **Node.js** v18 or higher
- **npm** (included with Node.js)

### 2. Installation
```bash
# Clone the repository
git clone https://github.com/your-username/lumina-finance.git
cd "Lumina - Personal Finance"

# Install dependencies
npm install
```

### 3. Run Locally (Dev Server)
```bash
npm run dev
```
Open [http://localhost:5173](http://localhost:5173) in your browser.

### 4. Run Desktop App (Electron Dev Mode)
```bash
npm run electron:dev
```

### 5. Build Desktop Executable (.exe)
```bash
npm run dist
```
The compiled output (`Lumina Setup 1.0.0.exe` and `Lumina 1.0.0.exe`) will be generated inside the `release/` directory.

---

## 📦 Automated GitHub Releases

Automated builds are configured using **GitHub Actions** (`.github/workflows/release.yml`).

To trigger an automated release build:
```bash
# Tag a new release version
git tag -a v1.0.0 -m "Release version 1.0.0"

# Push tag to GitHub
git push origin v1.0.0
```
GitHub Actions will automatically package the app on a Windows runner and upload the `.exe` installer directly to the **Releases** page.

---

## 📄 License

Distributed under the MIT License. See `LICENSE` for details.
