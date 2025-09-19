// components/player/PlayerBar.tsx
'use client'

import { usePlayer } from '@/components/providers/PlayerProvider'
import { PlayIcon, PauseIcon } from '@heroicons/react/24/solid'
import { formatTime } from '@/lib/utils'

export function PlayerBar() {
  const { state, playTrack, pauseTrack } = usePlayer()

  if (!state.currentTrack) return null

  const { currentTrack, playbackState, isLoading } = state

  const handlePlayPause = () => {
    if (playbackState?.isPlaying) {
      pauseTrack()
    } else if (currentTrack) {
      playTrack(currentTrack)
    }
  }

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-black border-t border-gray-800 px-4 py-3 z-50">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        {/* Track Info */}
        <div className="flex items-center space-x-4 flex-1 min-w-0">
          <button
            onClick={handlePlayPause}
            disabled={isLoading}
            className="w-10 h-10 bg-white text-black rounded-full flex items-center justify-center hover:bg-gray-200 transition-colors disabled:opacity-50"
          >
            {isLoading ? (
              <div className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin" />
            ) : playbackState?.isPlaying ? (
              <PauseIcon className="w-5 h-5" />
            ) : (
              <PlayIcon className="w-5 h-5 ml-0.5" />
            )}
          </button>

          <div className="min-w-0 flex-1">
            <div className="text-sm font-medium text-white truncate">
              {currentTrack.title}
            </div>
            <div className="text-xs text-gray-400 truncate">
              {currentTrack.artist}
            </div>
          </div>
        </div>

        {/* Progress */}
        {playbackState && (
          <div className="flex items-center space-x-2 flex-1 max-w-md">
            <span className="text-xs text-gray-400 w-10 text-right">
              {formatTime(playbackState.currentTime)}
            </span>
            <div className="flex-1 h-1 bg-gray-700 rounded-full">
              <div 
                className="h-full bg-white rounded-full transition-all duration-100"
                style={{ 
                  width: `${playbackState.duration > 0 
                    ? (playbackState.currentTime / playbackState.duration) * 100 
                    : 0}%` 
                }}
              />
            </div>
            <span className="text-xs text-gray-400 w-10">
              {formatTime(playbackState.duration)}
            </span>
          </div>
        )}

        {/* Provider Badge */}
        <div className="flex items-center space-x-2">
          <span className="text-xs text-gray-400">
            Playing via {currentTrack.provider}
          </span>
        </div>
      </div>
    </div>
  )
}