import React, { useState, useEffect } from 'react'
import { Routes, Route } from 'react-router-dom'
import MainLayout from './layouts/MainLayout'
import Home from './pages/Home'
import Dashboard from './pages/Dashboard'
import Patients from './pages/Patients'
import PatientDetails from './pages/PatientDetails'
import Medications from './pages/Medications'
import Doctors from './pages/Doctors'
import InteractionExplorer from './pages/InteractionExplorer'
import GraphExplorer from './pages/GraphExplorer'
import About from './pages/About'

function App() {
  return (
    <Routes>
      <Route path="/" element={<MainLayout />}>
        <Route index element={<Home />} />
        <Route path="patients" element={<Patients />} />
        <Route path="patients/:id" element={<PatientDetails />} />
        <Route path="medications" element={<Medications />} />
        <Route path="doctors" element={<Doctors />} />
        <Route path="interactions" element={<InteractionExplorer />} />
        <Route path="graph" element={<GraphExplorer />} />
        <Route path="about" element={<About />} />
      </Route>
    </Routes>
  )
}

export default App
