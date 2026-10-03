import { Button } from '@bisheb/ui'

export default function App() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 to-primary-100">
      <div className="container mx-auto px-4 py-16">
        <h1 className="text-4xl font-bold text-primary-900 mb-4">
          Bisheb Fullstack App
        </h1>
        <p className="text-lg text-primary-700 mb-8">
          React + React Aria + Tailwind CSS Monorepo
        </p>
        <Button variant="primary">Get Started</Button>
      </div>
    </div>
  )
}
