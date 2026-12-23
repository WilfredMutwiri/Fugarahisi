import { Suspense, lazy } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import Login from './pages/Login'
import { useStore } from './store/AppStore'

// Pages are loaded on demand so farmers on slow or metered connections download less up front.
const Dashboard = lazy(() => import('./pages/Dashboard'))
const Animals = lazy(() => import('./pages/Animals'))
const AnimalDetail = lazy(() => import('./pages/AnimalDetail'))
const Health = lazy(() => import('./pages/Health'))
const Production = lazy(() => import('./pages/Production'))
const Vets = lazy(() => import('./pages/Vets'))
const Market = lazy(() => import('./pages/Market'))
const Finance = lazy(() => import('./pages/Finance'))
const Profile = lazy(() => import('./pages/Profile'))

function PageLoader() {
  return <div className="grid h-64 place-items-center"><div className="size-8 animate-spin rounded-full border-4 border-forest-200 border-t-forest-700" /></div>
}

export default function App() {
  const { loggedIn } = useStore()
  if (!loggedIn) return <Login />
  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Dashboard />} />
          <Route path="animals" element={<Animals />} />
          <Route path="animals/:id" element={<AnimalDetail />} />
          <Route path="health" element={<Health />} />
          <Route path="production" element={<Production />} />
          <Route path="vets" element={<Vets />} />
          <Route path="market" element={<Market />} />
          <Route path="finance" element={<Finance />} />
          <Route path="profile" element={<Profile />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </Suspense>
  )
}
