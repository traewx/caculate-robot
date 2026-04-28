import { BrowserRouter as Router, Routes, Route } from "react-router-dom"
import Home from "@/pages/Home"
import Taxonomy from "@/pages/Taxonomy"
import Settings from "@/pages/Settings"
import { AppShell } from "@/components/AppShell"
import { ToastHost } from "@/components/ToastHost"

export default function App() {
  return (
    <Router>
      <Routes>
        <Route element={<AppShell />}>
          <Route path="/" element={<Home />} />
          <Route path="/taxonomy" element={<Taxonomy />} />
          <Route path="/settings" element={<Settings />} />
        </Route>
      </Routes>
      <ToastHost />
    </Router>
  )
}
