'use client'

import { useEffect, useRef, useState } from 'react'
import { Music2, Pause, Play, SkipBack, SkipForward, Volume2 } from 'lucide-react'
import { cn } from '@/lib/utils'

const tracks = [
  {
    title: 'Sleep',
    description: 'Ambient piano and strings',
    src: 'https://upload.wikimedia.org/wikipedia/commons/f/f8/Scott_Buckley_-_Sleep.oga',
    page: 'https://commons.wikimedia.org/wiki/File:Scott_Buckley_-_Sleep.oga',
  },
  {
    title: 'Solace',
    description: 'Strings, synth and piano',
    src: 'https://upload.wikimedia.org/wikipedia/commons/8/89/Scott_Buckley_-_Solace.oga',
    page: 'https://commons.wikimedia.org/wiki/File:Scott_Buckley_-_Solace.oga',
  },
  {
    title: 'Amberlight',
    description: 'Piano and orchestral tones',
    src: 'https://upload.wikimedia.org/wikipedia/commons/b/bf/Scott_Buckley_-_Amberlight.oga',
    page: 'https://commons.wikimedia.org/wiki/File:Scott_Buckley_-_Amberlight.oga',
  },
]

const defaultVolume = 0.15

function formatTime(seconds: number) {
  if (!Number.isFinite(seconds)) return '0:00'
  const minutes = Math.floor(seconds / 60)
  const remainingSeconds = Math.floor(seconds % 60)
  return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`
}

export function MusicPreview() {
  const audioRef = useRef<HTMLAudioElement>(null)
  const [trackIndex, setTrackIndex] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const [volume, setVolume] = useState(defaultVolume)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [hasError, setHasError] = useState(false)
  const track = tracks[trackIndex]

  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return

    audio.volume = volume
    if (audio.readyState >= 1 && Number.isFinite(audio.duration)) {
      setDuration(audio.duration)
    }
  }, [volume])

  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return

    if (isPlaying) {
      void audio.play().catch(() => {
        setIsPlaying(false)
        setHasError(true)
      })
    } else {
      audio.pause()
    }
  }, [isPlaying, trackIndex])

  function changeTrack(direction: number) {
    setTrackIndex((index) => (index + direction + tracks.length) % tracks.length)
    setCurrentTime(0)
    setDuration(0)
    setHasError(false)
  }

  function playTrack(index: number) {
    if (index === trackIndex) {
      if (audioRef.current) audioRef.current.currentTime = 0
      setCurrentTime(0)
    } else {
      setTrackIndex(index)
      setCurrentTime(0)
      setDuration(0)
      setHasError(false)
    }
    setIsPlaying(true)
  }

  async function togglePlayback() {
    const audio = audioRef.current
    if (!audio) return

    if (audio.paused) {
      try {
        await audio.play()
        setIsPlaying(true)
        setHasError(false)
      } catch {
        setIsPlaying(false)
        setHasError(true)
      }
      return
    }

    audio.pause()
    setIsPlaying(false)
  }

  function seekTo(value: number) {
    const audio = audioRef.current
    if (!audio || !duration) return
    const nextTime = (value / 100) * duration
    audio.currentTime = nextTime
    setCurrentTime(nextTime)
  }

  return (
    <div className="grid w-full max-w-md gap-2.5 font-sans">
      <section aria-label="Music preview player" className="rounded-xl border border-border/80 bg-background/80 p-3.5">
        <div className="flex items-center gap-3">
          <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <Music2 className="size-4" aria-hidden />
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium">{track.title}</p>
            <p className="mt-1 truncate text-xs text-muted-foreground">{track.description}</p>
          </div>
          <span className="font-mono text-[10px] text-muted-foreground" aria-label="Playback time">
            {formatTime(currentTime)} / {formatTime(duration)}
          </span>
        </div>

        <label className="sr-only" htmlFor="music-preview-seek">Seek within track</label>
        <input
          id="music-preview-seek"
          type="range"
          min="0"
          max="100"
          step="0.1"
          value={duration ? (currentTime / duration) * 100 : 0}
          disabled={!duration}
          onChange={(event) => seekTo(Number(event.currentTarget.value))}
          className="mt-3 h-1.5 w-full cursor-pointer accent-primary disabled:cursor-default"
        />

        <div className="mt-2 flex items-center justify-between gap-3">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => changeTrack(-1)}
              aria-label="Play previous track"
              className="flex size-8 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <SkipBack className="size-3.5" aria-hidden />
            </button>
            <button
              type="button"
              onClick={togglePlayback}
              aria-label={isPlaying ? 'Pause music' : 'Play music'}
              className="flex size-8 items-center justify-center rounded-full bg-primary text-primary-foreground transition-opacity hover:opacity-85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {isPlaying ? <Pause className="size-3.5" aria-hidden /> : <Play className="size-3.5" aria-hidden />}
            </button>
            <button
              type="button"
              onClick={() => changeTrack(1)}
              aria-label="Play next track"
              className="flex size-8 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <SkipForward className="size-3.5" aria-hidden />
            </button>
          </div>

          <label className="flex items-center gap-2 text-[10px] text-muted-foreground">
            <Volume2 className="size-3.5 shrink-0" aria-hidden />
            <span className="sr-only">Preview volume</span>
            <input
              type="range"
              min="0"
              max="1"
              step="0.01"
              value={volume}
              onChange={(event) => setVolume(Number(event.currentTarget.value))}
              aria-label="Preview volume, starts low"
              className="h-1.5 w-16 cursor-pointer accent-primary"
            />
            <span className="w-7 text-right tabular-nums">{Math.round(volume * 100)}%</span>
          </label>
        </div>

        <p className="mt-2 text-[10px] text-muted-foreground">
          <a href={track.page} target="_blank" rel="noreferrer" className="underline decoration-border underline-offset-2 hover:text-foreground">
            {track.title} by Scott Buckley
          </a>
          {' · '}
          <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noreferrer" className="underline decoration-border underline-offset-2 hover:text-foreground">
            CC BY 4.0
          </a>
        </p>
        {hasError && <p role="status" className="mt-2 text-[10px] text-destructive">Audio could not load. Try another track.</p>}
        <audio
          ref={audioRef}
          src={track.src}
          preload="metadata"
          aria-hidden="true"
          onLoadedMetadata={(event) => setDuration(event.currentTarget.duration || 0)}
          onDurationChange={(event) => setDuration(event.currentTarget.duration || 0)}
          onPlay={(event) => {
            setDuration(event.currentTarget.duration || 0)
            setCurrentTime(event.currentTarget.currentTime)
            setIsPlaying(true)
          }}
          onTimeUpdate={(event) => setCurrentTime(event.currentTarget.currentTime)}
          onEnded={() => changeTrack(1)}
          onError={() => {
            setHasError(true)
            setIsPlaying(false)
          }}
        />
      </section>

      <div className="rounded-xl border border-border/80 bg-background/80 p-3.5">
        <div className="mb-2.5 flex items-center justify-between text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
          <span>Playlist</span>
          <span>{tracks.length} tracks</span>
        </div>
        <ol className="flex flex-col gap-1">
          {tracks.map((playlistTrack, index) => {
            const isCurrent = index === trackIndex
            return (
              <li key={playlistTrack.title}>
                <button
                  type="button"
                  onClick={() => playTrack(index)}
                  aria-label={isCurrent && isPlaying ? `Restart ${playlistTrack.title}` : `Play ${playlistTrack.title}`}
                  aria-current={isCurrent ? 'true' : undefined}
                  className={cn(
                    'flex w-full items-center gap-2.5 rounded-lg px-2 py-1.5 text-left text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                    isCurrent ? 'bg-primary/10 text-foreground' : 'text-muted-foreground hover:bg-secondary/70 hover:text-foreground',
                  )}
                >
                  <span className="w-4 font-mono text-[10px]">{String(index + 1).padStart(2, '0')}</span>
                  <span className={cn(
                    'flex size-5 shrink-0 items-center justify-center rounded-full',
                    isCurrent ? 'bg-primary/15 text-primary' : 'bg-secondary text-muted-foreground',
                  )}>
                    <Music2 className="size-3" aria-hidden />
                  </span>
                  <span className="min-w-0 flex-1 truncate font-medium">{playlistTrack.title}</span>
                  <span className="text-[10px]">{isCurrent ? (isPlaying ? 'Playing' : 'Paused') : 'Play'}</span>
                </button>
              </li>
            )
          })}
        </ol>
      </div>
    </div>
  )
}
