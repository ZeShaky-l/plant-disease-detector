import { Link, Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import { PageHeading } from './components/Common'
import { useLanguage } from './context/LanguageContext'
import Dashboard from './pages/Dashboard'
import Diagnosis from './pages/Diagnosis'
import Results from './pages/Results'
import Garden from './pages/Garden'
import History from './pages/History'
import Assistant from './pages/Assistant'

function NotFound() {
  const { t } = useLanguage()
  return <>
    <PageHeading title="notFound" />
    <Link to="/" className="button primary">{t('backHome')}</Link>
  </>
}

export default function App() {
  return <Routes>
    <Route element={<Layout />}>
      <Route index element={<Dashboard />} />
      <Route path="diagnose" element={<Diagnosis />} />
      <Route path="diagnose/results/:id" element={<Results />} />
      <Route path="garden" element={<Garden />} />
      <Route path="history" element={<History />} />
      <Route path="assistant" element={<Assistant />} />
      <Route path="*" element={<NotFound />} />
    </Route>
  </Routes>
}
