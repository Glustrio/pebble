import { StoreProvider } from './store'
import { useRoute, navigate, type RouteKey } from './router'
import { HomeRoute } from '../ui/routes/HomeRoute'
import { LearnRoute } from '../ui/routes/LearnRoute'
import { PracticeRoute } from '../ui/routes/PracticeRoute'
import { ReviewRoute } from '../ui/routes/ReviewRoute'
import { SimulateRoute } from '../ui/routes/SimulateRoute'
import { DashboardRoute } from '../ui/routes/DashboardRoute'
import { ResourcesRoute } from '../ui/routes/ResourcesRoute'

const NAV: { key: RouteKey; label: string }[] = [
  { key: 'home', label: 'Home' },
  { key: 'learn', label: 'Learn' },
  { key: 'practice', label: 'Practice' },
  { key: 'review', label: 'Review' },
  { key: 'simulate', label: 'Simulate' },
  { key: 'dashboard', label: 'Progress' },
  { key: 'resources', label: 'Textbook' },
]

function Chrome() {
  const route = useRoute()
  return (
    <div className="layout">
      <header className="topbar">
        <button className="brand" onClick={() => navigate('home')}>
          🪨 Pebble
        </button>
        <nav className="nav">
          {NAV.map((n) => (
            <button
              key={n.key}
              className={route.key === n.key ? 'nav-link active' : 'nav-link'}
              onClick={() => navigate(n.key)}
            >
              {n.label}
            </button>
          ))}
        </nav>
      </header>
      <main className="content">
        {route.key === 'home' && <HomeRoute />}
        {route.key === 'learn' && <LearnRoute param={route.param} />}
        {route.key === 'practice' && <PracticeRoute />}
        {route.key === 'review' && <ReviewRoute />}
        {route.key === 'simulate' && <SimulateRoute param={route.param} />}
        {route.key === 'dashboard' && <DashboardRoute />}
        {route.key === 'resources' && <ResourcesRoute />}
        {route.key === 'editor' && <div className="card">Editor — coming in a later phase.</div>}
      </main>
      <footer className="footer">
        Grounded in Blitzstein &amp; Hwang, <em>Introduction to Probability</em> (2nd ed.). Local-first;
        your data stays in this browser.
      </footer>
    </div>
  )
}

export function App() {
  return (
    <StoreProvider>
      <Chrome />
    </StoreProvider>
  )
}
