// app/layout.tsx
import { Inter } from 'next/font/google'
import './globals.css'
import { PlayerProvider } from '@/components/providers/PlayerProvider'
import { AuthProvider } from '@/components/providers/AuthProvider'
import { Header } from '@/components/layout/Header'
import { Footer } from '@/components/layout/Footer'
import { PlayerBar } from '@/components/player/PlayerBar'

const inter = Inter({ subsets: ['latin'] })

export const metadata = {
  title: 'Ultra Records',
  description: 'Electronic music label and platform',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={`${inter.className} bg-black text-white min-h-screen`}>
        <AuthProvider>
          <PlayerProvider>
            <Header />
            <main className="flex-1">
              {children}
            </main>
            <Footer />
            <PlayerBar />
          </PlayerProvider>
        </AuthProvider>
      </body>
    </html>
  )
}
