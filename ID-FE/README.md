# Frontend Application (ID-FE)

Customer-facing React application for RKID Interior Design platform.

## Features

-   **Multi-step Wizard**: 9-step guided interior design journey
-   **OTP Authentication**: Secure phone-based login
-   **Floor Plan Upload**: S3 integration for image storage
-   **Room Planner**: Interactive room selection with furniture options
-   **Package Selection**: Essential, Premium, Luxury, Custom packages
-   **Real-time Quote Generation**: AI-powered cost estimation
-   **Site Visit Booking**: Schedule appointments

## Tech Stack

-   **Framework**: React 19.2 + TypeScript
-   **Build Tool**: Vite 7.2
-   **Styling**: TailwindCSS 4.0 (PostCSS)
-   **Routing**: React Router DOM 7.1
-   **HTTP Client**: Axios 1.7
-   **Validation**: Zod 3.24
-   **Icons**: Lucide React 0.468

## Project Structure

```
src/
├── customer/
│   ├── pages/
│   │   └── CustomerApp.tsx          # Main customer app
│   ├── components/
│   │   └── steps/
│   │       ├── StepPhone.tsx         # Step 1: Phone number
│   │       ├── StepOtp.tsx           # Step 2: OTP verification
│   │       ├── StepDetails.tsx       # Step 3: User details
│   │       ├── StepFloorPlan.tsx     # Step 4: Floor plan upload
│   │       ├── StepPlanner.tsx       # Step 5: Room planner
│   │       ├── StepReview.tsx        # Step 6: Review selections
│   │       ├── StepPackages.tsx      # Step 7: Package selection
│   │       ├── StepQuote.tsx         # Step 8: Quote generation
│   │       └── StepSuccess.tsx       # Step 9: Booking success
│   ├── hooks/
│   │   └── useAuth.tsx               # Authentication context
│   └── lib/
│       └── customerApi.ts            # API client
├── shared/
│   ├── types/
│   │   └── customer.types.ts         # TypeScript interfaces
│   └── components/
│       └── ui/                       # Reusable UI components
├── App.tsx                           # Root app component
├── main.tsx                          # Entry point
└── index.css                         # Global styles
```

## Environment Variables

Create `.env` file:

```env
VITE_API_BASE_URL=http://localhost:3000/api
```

## Development

```bash
cd RKID/ID-FE
npm install
npm run dev
```

Visit: `http://localhost:5173`

## Build

```bash
npm run build
npm run preview
```

## User Flow

1. **Step 1 (StepPhone)**: Enter mobile number → Send OTP
2. **Step 2 (StepOtp)**: Verify 6-digit OTP → Create session
3. **Step 3 (StepDetails)**: Enter name and email (optional)
4. **Step 4 (StepFloorPlan)**: Upload floor plan image + Enter carpet area
5. **Step 5 (StepPlanner)**: Select rooms → Choose furniture/add-ons
6. **Step 6 (StepReview)**: Review selections → Edit if needed
7. **Step 7 (StepPackages)**: Select package (Essential/Premium/Luxury/Custom)
8. **Step 8 (StepQuote)**: View AI-generated quote → Accept/Reject
9. **Step 9 (StepSuccess)**: Book site visit → Confirmation

## API Integration

-   **Auth**: `/api/customer/auth/*`
-   **Config**: `/api/packages`, `/api/rooms`, `/api/content/:key`
-   **Planner**: `/api/customer/planner/*`
-   **Files**: `/api/customer/files/*`
-   **Bookings**: `/api/customer/bookings/*`

## State Management

-   **Authentication**: Context API (useAuth hook)
-   **Planner Data**: Component state (lifted to CustomerApp)
-   **Form Validation**: Zod schemas (inline validation)

## Code Formatting

All code formatted with Prettier (tabWidth: 4, singleQuote: true, semi: true)

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Babel](https://babeljs.io/) (or [oxc](https://oxc.rs) when used in [rolldown-vite](https://vite.dev/guide/rolldown)) for Fast Refresh
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/) for Fast Refresh

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend updating the configuration to enable type-aware lint rules:

```js
export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...

      // Remove tseslint.configs.recommended and replace with this
      tseslint.configs.recommendedTypeChecked,
      // Alternatively, use this for stricter rules
      tseslint.configs.strictTypeChecked,
      // Optionally, add this for stylistic rules
      tseslint.configs.stylisticTypeChecked,

      // Other configs...
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```

You can also install [eslint-plugin-react-x](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-x) and [eslint-plugin-react-dom](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-dom) for React-specific lint rules:

```js
// eslint.config.js
import reactX from 'eslint-plugin-react-x'
import reactDom from 'eslint-plugin-react-dom'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...
      // Enable lint rules for React
      reactX.configs['recommended-typescript'],
      // Enable lint rules for React DOM
      reactDom.configs.recommended,
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```
