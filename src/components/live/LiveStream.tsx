// components/live/LiveStream.tsx
'use client'

import { useState, useEffect } from 'react'

interface LiveShow {
  id: string
  title: string
  description: string
  twitch_channel: string
  is_main_channel: boolean
  shows?: {
    title: string
    artwork_url?: string
  }
}

export function LiveStream() {
  const [currentShow, setCurrentShow] = useState<LiveShow | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    fetchCurrentShow()
  }, [])

  const fetchCurrentShow = async () => {
    try {
      const response = await fetch('/api/schedule/live')
      const data = await response.json()
      
      if (data.currentShows && data.currentShows.length > 0) {
        setCurrentShow(data.currentShows[0])
      }
    } catch (error) {
      console.error('Failed to fetch current show:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const twitchChannel = currentShow?.twitch_channel || 'ultrarecords'

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">LIVE NOW</h1>
        {currentShow && (
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse" />
            <span className="text-sm font-medium">LIVE</span>
          </div>
        )}
      </div>

      {/* Twitch Embed */}
      <div className="aspect-video bg-gray-900 rounded-lg overflow-hidden">
        {isLoading ? (
          <div className="w-full h-full flex items-center justify-center">
            <div className="w-8 h-8 border-2 border-white border-t-transparent rounded-full animate-spin" />
          </div>
        ) : (
          <iframe
            src={`https://player.twitch.tv/?channel=${twitchChannel}&parent=${window.location.hostname}&autoplay=false`}
            className="w-full h-full"
            allowFullScreen
          />
        )}
      </div>

      {/* Show Info */}
      {currentShow && (
        <div className="bg-gray-900 p-6 rounded-lg">
          <h2 className="text-xl font-bold mb-2">
            {currentShow.shows?.title || currentShow.title}
          </h2>
          <p className="text-gray-400 mb-4">
            {currentShow.description}
          </p>
          <div className="flex items-center space-x-4 text-sm text-gray-500">
            <span>Channel: {twitchChannel}</span>
            <span>•</span>
            <span>Live on Twitch</span>
          </div>
        </div>
      )}

      {/* Offline State */}
      {!currentShow && !isLoading && (
        <div className="bg-gray-900 p-8 rounded-lg text-center">
          <h2 className="text-xl font-bold mb-4">Currently Offline</h2>
          <p className="text-gray-400 mb-6">
            No live streams at the moment. Check back soon for live shows and DJ sets.
          </p>
          <a
            href={`https://twitch.tv/ultrarecords`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block bg-purple-600 text-white px-6 py-3 rounded-lg hover:bg-purple-700 transition-colors"
          >
            Follow on Twitch
          </a>
        </div>
      )}
    </div>
  )
}