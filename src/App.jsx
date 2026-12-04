import { Route, Routes } from 'react-router-dom'
import AppShell from './components/layout/AppShell.jsx'
import Dashboard from './pages/Dashboard.jsx'
import Recommend from './pages/Recommend.jsx'
import SoilTest from './pages/SoilTest.jsx'
import History from './pages/History.jsx'
import Crops from './pages/Crops.jsx'
import SoilGuide from './pages/SoilGuide.jsx'
import Report from './pages/Report.jsx'
import NotFound from './pages/NotFound.jsx'

export default function App() {
  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route index element={<Dashboard />} />
        <Route path="soil" element={<SoilTest />} />
        <Route path="recommend" element={<Recommend />} />
        <Route path="history" element={<History />} />
        <Route path="report/:id" element={<Report />} />
        <Route path="crops" element={<Crops />} />
        <Route path="guide" element={<SoilGuide />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}
