// lib/utils.ts
export function formatTime(seconds: number): string {
  const hours = Math.floor(seconds / 3600)
  const minutes = Math.floor((seconds % 3600) / 60)
  const remainingSeconds = Math.floor(seconds % 60)

  if (hours > 0) {
    return `${hours}:${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`
  }
  
  return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`
}

export function cn(...classes: (string | undefined | false)[]): string {
  return classes.filter(Boolean).join(' ')
}!state.playerManager) return

    dispatch({ type: 'SET_LOADING', payload: true })
    dispatch({ type: 'SET_CURRENT_TRACK', payload: track })

    try {
      await state.playerManager.playTrack(track)
    } catch (error) {
      console.error('Failed to play track:', error)
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false })
    }
  }

  const pauseTrack = async () => {
    if (!state.playerManager) return
    await state.playerManager.pause()
  }

  const seekTo = async (position: number) => {
    if (!state.playerManager) return
    await state.playerManager.seek(position)
  }

  const setVolume = async (volume: number) => {
    if (!state.playerManager) return
    await state.playerManager.setVolume(volume)
  }

  return (
    <PlayerContext.Provider value={{
      state,
      dispatch,
      playTrack,
      pauseTrack,
      seekTo,
      setVolume
    }}>
      {children}
    </PlayerContext.Provider>
  )
}

export function usePlayer() {
  const context = useContext(PlayerContext)
  if (!context) {
    throw new Error('usePlayer must be used within a PlayerProvider')
  }
  return context
}
