// components/layout/Header.tsx
'use client'

import Link from 'next/link'
import { useState } from 'react'
import { useAuth } from '@/components/providers/AuthProvider'
import { Search } from '@/components/ui/Search'
import { UserMenu } from '@/components/ui/UserMenu'

export function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const { user, signOut } = useAuth()

  return (
    <header className="bg-black border-b border-gray-800 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center">
            <div className="text-2xl font-bold tracking-tight">
              ULTRA
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-8">
            <Link 
              href="/live" 
              className="text-white hover:text-gray-300 font-medium transition-colors"
            >
              LIVE
            </Link>
            <Link 
              href="/shows" 
              className="text-white hover:text-gray-300 font-medium transition-colors"
            >
              SHOWS
            </Link>
            <Link 
              href="/mixes" 
              className="text-white hover:text-gray-300 font-medium transition-colors"
            >
              MIXES
            </Link>
            <Link 
              href="/artists" 
              className="text-white hover:text-gray-300 font-medium transition-colors"
            >
              ARTISTS
            </Link>
            <Link 
              href="/editorial" 
              className="text-white hover:text-gray-300 font-medium transition-colors"
            >
              EDITORIAL
            </Link>
          </nav>

          {/* Search and User Menu */}
          <div className="flex items-center space-x-4">
            <Search />
            {user ? (
              <UserMenu user={user} onSignOut={signOut} />
            ) : (
              <Link 
                href="/auth/signin" 
                className="bg-white text-black px-4 py-2 text-sm font-medium hover:bg-gray-200 transition-colors"
              >
                SIGN IN
              </Link>
            )}
          </div>

          {/* Mobile menu button */}
          <button
            className="md:hidden"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            aria-label="Toggle menu"
          >
            <div className="w-6 h-6 flex flex-col justify-center items-center">
              <span className={`bg-white block h-0.5 w-6 transition-all duration-300 ${
                isMenuOpen ? 'rotate-45 translate-y-1' : ''
              }`} />
              <span className={`bg-white block h-0.5 w-6 mt-1 transition-all duration-300 ${
                isMenuOpen ? 'opacity-0' : ''
              }`} />
              <span className={`bg-white block h-0.5 w-6 mt-1 transition-all duration-300 ${
                isMenuOpen ? '-rotate-45 -translate-y-1' : ''
              }`} />
            </div>
          </button>
        </div>

        {/* Mobile Navigation */}
        {isMenuOpen && (
          <div className="md:hidden pb-4">
            <nav className="flex flex-col space-y-4">
              <Link href="/live" className="text-white hover:text-gray-300 font-medium">
                LIVE
              </Link>
              <Link href="/shows" className="text-white hover:text-gray-300 font-medium">
                SHOWS
              </Link>
              <Link href="/mixes" className="text-white hover:text-gray-300 font-medium">
                MIXES
              </Link>
              <Link href="/artists" className="text-white hover:text-gray-300 font-medium">
                ARTISTS
              </Link>
              <Link href="/editorial" className="text-white hover:text-gray-300 font-medium">
                EDITORIAL
              </Link>
            </nav>
          </div>
        )}
      </div>
    </header>
  )
}