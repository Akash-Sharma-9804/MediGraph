import React from 'react'
import { Bell, Menu } from 'lucide-react'

const Navbar = ({ onMenuClick }) => {
  return (
    <nav className="fixed top-0 left-0 right-0 lg:left-64 h-16 z-30 bg-white border-b border-line">
      <div className="h-full flex items-center justify-between px-4 sm:px-6">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              onMenuClick?.()
            }}
            className="lg:hidden p-2 text-slate hover:text-ink hover:bg-paper rounded-sm transition-colors flex-shrink-0"
            aria-label="Open menu"
          >
            <Menu className="w-5 h-5" />
          </button>

          {/* Compact brand — only shown on mobile, since the sidebar (with the full brand) is hidden there */}
          <div className="flex items-center gap-2 lg:hidden min-w-0">
            <img
              src="/logo.png"
              alt="MediGraph logo"
              className="w-8 h-8 object-contain flex-shrink-0"
            />
            <span className="font-display font-semibold text-ink truncate">MediGraph</span>
          </div>
        </div>

        <div className="flex items-center gap-3 sm:gap-4">
          <button className="relative p-2 text-slate hover:text-ink hover:bg-paper rounded-sm transition-colors">
            <Bell className="w-5 h-5" />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-danger rounded-full"></span>
          </button>
          <div className="w-9 h-9 bg-teal rounded-full flex items-center justify-center text-white font-semibold text-sm">
            DR
          </div>
        </div>
      </div>
    </nav>
  )
}

export default Navbar