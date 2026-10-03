# Bisheb Fullstack Frontend - Monorepo

A modern React monorepo using pnpm workspaces with React Aria components and Tailwind CSS.

## 📁 Project Structure

```
bisheb-fullstack-FE/
├── apps/
│   └── web/                    # Main web application (Vite + React)
├── packages/
│   ├── ui/                     # Reusable React Aria + Tailwind components
│   ├── types/                  # Shared TypeScript types
│   └── config/                 # Shared configuration constants
├── package.json                # Root workspace config
├── tsconfig.json               # Base TypeScript configuration
├── tailwind.config.js          # Tailwind CSS configuration
└── .eslintrc.json              # ESLint configuration
```

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- pnpm 8+

### Installation

```bash
# Install dependencies for the entire monorepo
pnpm install

# Development
pnpm dev

# Build all packages
pnpm build

# Type checking
pnpm type-check

# Linting
pnpm lint
```

## 📦 Packages

### `apps/web`
Main web application built with:
- **React 18** - UI library
- **Vite** - Build tool with fast HMR
- **React Aria** - Accessible component primitives
- **Tailwind CSS** - Utility-first CSS framework
- **TypeScript** - Type safety

**Commands:**
```bash
pnpm -F @bisheb/web dev      # Start dev server on http://localhost:5173
pnpm -F @bisheb/web build    # Build for production
pnpm -F @bisheb/web preview  # Preview production build
```

### `packages/ui`
Shared React component library with React Aria accessibility.

**Includes:**
- `Button` - Aria-compliant button component
- `Card` - Container component with header, title, and content sections

**Build:**
```bash
pnpm -F @bisheb/ui build
```

### `packages/types`
Shared TypeScript type definitions for the entire monorepo.

**Exports:**
- `User` - User type
- `ApiResponse<T>` - Generic API response wrapper

### `packages/config`
Shared configuration constants and utilities.

**Exports:**
- `API_BASE_URL` - Backend API endpoint
- `PAGINATION_DEFAULTS` - Pagination configuration

## 🎯 Development Workflow

### Adding Dependencies

**Root-level dev dependency** (applies to all packages):
```bash
pnpm add -D eslint
```

**Package-specific dependency**:
```bash
pnpm add -F @bisheb/web react-query
```

### Creating New Components

1. Create a new file in `packages/ui/src/YourComponent.tsx`
2. Export it from `packages/ui/src/index.ts`
3. Use it in `apps/web`:
   ```tsx
   import { YourComponent } from '@bisheb/ui'
   ```

### Sharing Types

Add to `packages/types/src/index.ts`:
```typescript
export interface YourType {
  // ...
}
```

Use across the monorepo:
```typescript
import type { YourType } from '@bisheb/types'
```

## 🎨 Styling

### Tailwind CSS
- Configured at root level with content paths for all packages
- Custom color palette under `primary` theme
- Utility classes available in all components

### Theme Customization
Edit `tailwind.config.js` to extend or modify the theme:
```javascript
extend: {
  colors: {
    primary: { /* ... */ }
  }
}
```

## 🔍 Code Quality

### TypeScript
```bash
pnpm type-check  # Check types without building
```

### ESLint
```bash
pnpm lint        # Run linter on all files
```

Configured for React + TypeScript with React Aria best practices.

### Prettier
Auto-formatting with Prettier. Format before committing:
```bash
npx prettier --write .
```

## 🧪 Testing

Add test framework of choice:
```bash
pnpm add -D vitest @testing-library/react
```

## 🔗 Workspace References

- Use `workspace:*` to reference packages in package.json
- TypeScript paths configured in root `tsconfig.json` for imports:
  ```typescript
  import { Button } from '@bisheb/ui'
  import type { User } from '@bisheb/types'
  import { API_BASE_URL } from '@bisheb/config'
  ```

## 📝 Environment Variables

Create `.env.local` in `apps/web/`:
```
VITE_API_URL=http://localhost:3000
```

Access in app:
```typescript
import { API_BASE_URL } from '@bisheb/config'
```

## 🚢 Deployment

### Build for Production
```bash
pnpm build
```

Build output in `apps/web/dist/`

### Deploy to Vercel, Netlify, etc.
```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel
```

## 📚 Resources

- [React Aria Documentation](https://react-spectrum.adobe.com/react-aria/)
- [Tailwind CSS Documentation](https://tailwindcss.com/docs)
- [Vite Documentation](https://vitejs.dev/)
- [pnpm Workspaces](https://pnpm.io/workspaces)
