// components/home/HomepageHero.tsx
'use client'

import { useState, useEffect } from 'react'
import { usePlayer } from '@/components/providers/PlayerProvider'
import { PlayIcon } from '@heroicons/react/24/solid'
import Link from 'next/link'

interface FeaturedContent {
  id: string
  type: 'episode' | 'mix' | 'editorial'
  slug: string
  title: string
  description: string
  artwork_url?: string
  tags?: string[]
  // DSP mappings for episodes/mixes
  spotify_uri?: string
  youtube_video_id?: string
  soundcloud_id?: string
  apple_music_id?: string
}

export function HomepageHero() {
  const [featuredContent, setFeaturedContent] = useState<FeaturedContent[]>([])
  const [currentIndex, setCurrentIndex] = useState(0)
  const { playTrack } = usePlayer()

  useEffect(() => {
    fetchFeaturedContent()
  }, [])

  useEffect(() => {
    if (featuredContent.length > 1) {
      const interval = setInterval(() => {
        setCurrentIndex((prev) => (prev + 1) % featuredContent.length)
      }, 8000)
      
      return () => clearInterval(interval)
    }
  }, [featuredContent])

  const fetchFeaturedContent = async () => {
    try {
      const response = await fetch('/api/homepage/hero')
      const data = await response.json()
      setFeaturedContent(data.content || [])
    } catch (error) {
      console.error('Failed to fetch featured content:', error)
    }
  }

  const handlePlay = async (content: FeaturedContent) => {
    if (content.type === 'editorial') return

    const track = {
      id: content.id,
      title: content.title,
      artist: 'Ultra Records', // You might want to get actual artist info
      duration: 0, // You might want to fetch duration
      provider: 'youtube' as const, // Default provider
      providerId: content.youtube_video_id || content.spotify_uri || '',
      deepLink: `https://youtube.com/watch?v=${content.youtube_video_id}`
    }

    await playTrack(track)
  }

  if (featuredContent.length === 0) {
    return (
      <section className="relative h-[70vh] bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-4xl md:text-6xl font-bold mb-4">ULTRA RECORDS</h1>
          <p className="text-xl text-gray-400">Electronic Music Platform</p>
        </div>
      </section>
    )
  }

  const currentContent = featuredContent[currentIndex]

  return (
    <section className="relative h-[70vh] overflow-hidden">
      {/* Background Image */}
      {currentContent.artwork_url && (
        <div 
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url(${currentContent.artwork_url})` }}
        >
          <div className="absolute inset-0 bg-black bg-opacity-60" />
        </div>
      )}

      {/* Content */}
      <div className="relative z-10 h-full flex items-center">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
          <div className="max-w-2xl">
            <div className="mb-4">
              {currentContent.tags && (
                <div className="flex flex-wrap gap-2 mb-4">
                  {currentContent.tags.slice(0, 3).map((tag) => (
                    <span
                      key={tag}
                      className="text-xs font-medium text-gray-300 uppercase tracking-wide"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              )}
            </div>

            <h1 className="text-4xl md:text-6xl font-bold mb-6 leading-tight">
              {currentContent.title}
            </h1>

            <p className="text-lg md:text-xl text-gray-300 mb-8 line-clamp-3">
              {currentContent.description}
            </p>

            <div className="flex items-center space-x-4">
              {currentContent.type !== 'editorial' && (
                <button
                  onClick={() => handlePlay(currentContent)}
                  className="flex items-center space-x-2 bg-white text-black px-8 py-4 rounded-full font-medium hover:bg-gray-200 transition-colors"
                >
                  <PlayIcon className="w-5 h-5" />
                  <span>PLAY</span>
                </button>
              )}

              <Link
                href={`/${currentContent.type === 'episode' ? 'shows' : currentContent.type}/${currentContent.slug}`}
                className="border border-white text-white px-8 py-4 rounded-full font-medium hover:bg-white hover:text-black transition-colors"
              >
                {currentContent.type === 'editorial' ? 'READ MORE' : 'VIEW DETAILS'}
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Dots */}
      {featuredContent.length > 1 && (
        <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 flex space-x-2">
          {featuredContent.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentIndex(index)}
              className={`w-3 h-3 rounded-full transition-colors ${
                index === currentIndex ? 'bg-white' : 'bg-white bg-opacity-40'
              }`}
            />
          ))}
        </div>
      )}
    </section>
  )
}