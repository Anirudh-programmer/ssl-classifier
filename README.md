# SSL Classifier — Self-Supervised Learning under Low Data Regime

A premium, production-quality AI image classification frontend built with **Next.js 14**, **Tailwind CSS**, **Framer Motion**, and **shadcn/ui** components.

---

## 🚀 Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Start development server
npm run dev

# 3. Open http://localhost:3000
```

---

## 🏗️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 14 App Router |
| Language | TypeScript |
| Styling | Tailwind CSS |
| Animations | Framer Motion |
| Components | shadcn/ui (Radix primitives) |
| Icons | Lucide React |
| HTTP | Axios |
| Fonts | DM Sans + Syne (Google Fonts) |

---

## 📁 Project Structure

```
src/
├── app/
│   ├── layout.tsx          # Root layout with metadata
│   ├── page.tsx            # Main page with all state
│   └── globals.css         # Design tokens + global styles
├── components/
│   ├── ui/
│   │   ├── button.tsx          # shadcn Button
│   │   ├── select.tsx          # shadcn Select (Radix)
│   │   ├── toast.tsx           # Toast notifications
│   │   ├── loading-overlay.tsx # Full-screen loading
│   │   └── confidence-ring.tsx # SVG circular progress
│   ├── sections/
│   │   └── HeroSection.tsx     # Hero with badges + stats
│   ├── Navbar.tsx
│   ├── ControlPanel.tsx        # Dataset/Arch/Mode selectors
│   ├── ImageUpload.tsx         # Drag & drop upload
│   ├── PredictionCard.tsx      # Animated result card
│   ├── ModelComparison.tsx     # 6-model comparison grid
│   ├── EmptyState.tsx
│   └── Footer.tsx
├── hooks/
│   └── useToast.ts
├── lib/
│   ├── api.ts              # Hugging Face API client
│   └── utils.ts            # cn(), confidence helpers
└── types/
    └── index.ts            # TypeScript interfaces
```

---

## 🔌 API Integration

Connected to: `https://anirudh9983-ssl.hf.space/predict`

**Parameters:**
- `dataset` — `cifar10` | `stl10`
- `arch` — `resnet` | `efficientnet` | `mobilenet`
- `mode` — `baseline` | `augmented`
- `image` — multipart file upload

**Features:**
- 120s timeout for cold starts
- Parallel model comparison (all 6 models run concurrently)
- Graceful error handling with user-friendly toasts
- Loading overlay with skeleton animations

---

## ✨ Design Highlights

- **Light theme** with soft gradient mesh background
- **Glassmorphism** navbar and cards
- **Framer Motion** spring animations throughout
- **Circular confidence ring** SVG visualization
- **DM Sans + Syne** font pairing
- **Responsive** mobile-first layout
- **Noise texture** subtle background overlay
- Toast notifications for success/error states

---

## 🛠️ Configuration

To point to a different API endpoint, edit `src/lib/api.ts`:

```ts
const API_BASE = "https://your-api.hf.space";
```

---

## 📦 Build for Production

```bash
npm run build
npm start
```
