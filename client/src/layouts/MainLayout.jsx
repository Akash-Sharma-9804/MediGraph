import React, { useState, useRef, useEffect } from 'react'
import { Outlet } from 'react-router-dom'
import Navbar from '../components/Navbar'
import Sidebar from '../components/Sidebar'

const MainLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const openSidebar = () => setSidebarOpen(true)
  const closeSidebar = () => setSidebarOpen(false)

  useEffect(() => {
    document.body.classList.toggle('overflow-hidden', sidebarOpen)
    return () => document.body.classList.remove('overflow-hidden')
  }, [sidebarOpen])

  return (
    <div className="min-h-screen bg-paper text-ink font-body">
      <Navbar onMenuClick={openSidebar} />
     <Sidebar
  isOpen={sidebarOpen}
  onClose={closeSidebar}
/>

      <main className="pt-16 lg:pl-64 min-h-screen overflow-x-hidden">
  <div className="w-full max-w-6xl mx-auto px-4 py-4 sm:px-6 sm:py-6 lg:px-8 lg:py-8">
    <Outlet />
  </div>
</main>
    </div>
  )
}

export default MainLayout