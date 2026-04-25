import { useState, useEffect } from 'react'
import './App.css'
import WeatherDrawer from './components/WeatherDrawer'

function App() {
  const [isRunning, setIsRunning] = useState(false)
  const [timeLeft, setTimeLeft] = useState(25 * 60) // 25 minutes in seconds
  const [mode, setMode] = useState('focus') // 'focus', 'short', 'long'
  const [showWeather, setShowWeather] = useState(false)

  const CIRCUMFERENCE = 565.48

  const today = new Date()
  const year = today.getFullYear()
  const month = today.getMonth() + 1
  const date = today.getDate()
  const dayNames = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六']
  const day = dayNames[today.getDay()]
  const dateDisplay = `${year}年${month}月${date}日 ${day}`

  const totalTime = mode === 'focus' ? 25 * 60 : mode === 'short' ? 5 * 60 : 15 * 60
  const progress = timeLeft / totalTime
  const strokeDashoffset = CIRCUMFERENCE * (1 - progress)

  const minutes = Math.floor(timeLeft / 60)
  const seconds = timeLeft % 60
  const timeDisplay = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`

  const modeLabel = mode === 'focus' ? '专注' : mode === 'short' ? '短休息' : '长休息'

  useEffect(() => {
    let interval = null
    if (isRunning && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft(prev => prev - 1)
      }, 1000)
    } else if (timeLeft === 0) {
      setIsRunning(false)
    }
    return () => clearInterval(interval)
  }, [isRunning, timeLeft])

  const handlePlay = () => {
    setIsRunning(true)
  }

  const handlePause = () => {
    setIsRunning(false)
  }

  const handleReset = () => {
    setIsRunning(false)
    setTimeLeft(totalTime)
  }

  const handleSkip = () => {
    setIsRunning(false)
    setTimeLeft(totalTime)
  }

  const handleModeChange = (newMode) => {
    setMode(newMode)
    setIsRunning(false)
    setTimeLeft(newMode === 'focus' ? 25 * 60 : newMode === 'short' ? 5 * 60 : 15 * 60)
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#1a1a2e] to-[#16213e] flex flex-col">
      {/* Header */}
      <header className="flex justify-between items-center px-6 py-4">
        <div className="flex gap-3">
          <button className="w-6 h-6 text-white/80 hover:text-white transition-colors">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M3 12h18M3 6h18M3 18h18"/>
            </svg>
          </button>
        </div>
        <div className="absolute left-1/2 -translate-x-1/2">
          <span className="text-sm text-white/70">{dateDisplay}</span>
        </div>
        <div className="flex gap-3">
          <button className="w-6 h-6 text-white/80 hover:text-white transition-colors">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 3v18h18"/>
              <path d="M7 16l4-4 4 2 5-6"/>
            </svg>
          </button>
          <button onClick={() => setShowWeather(true)} className="w-6 h-6 text-white/80 hover:text-white transition-colors">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <circle cx="12" cy="12" r="3"/>
              <path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/>
            </svg>
          </button>
        </div>
      </header>

      {/* Weather Drawer */}
      <WeatherDrawer isOpen={showWeather} onClose={() => setShowWeather(false)} />

      {/* Main Content */}
      <main className="flex-1 flex flex-col items-center justify-center px-5 gap-6">
        {/* Tomato Icon */}
        <div className="animate-float">
          <svg viewBox="0 0 100 100" width="60" height="60">
            <ellipse cx="50" cy="55" rx="40" ry="38" fill="#e74c3c"/>
            <ellipse cx="35" cy="45" rx="8" ry="12" fill="rgba(255,255,255,0.2)"/>
            <path d="M50 20 Q45 10 40 18 Q50 15 55 10 Q58 18 50 20" fill="#27ae60"/>
          </svg>
        </div>

        {/* Timer Display */}
        <div className="relative w-60 h-60">
          <svg className="absolute top-0 left-0 w-full h-full -rotate-90" viewBox="0 0 200 200">
            <circle
              cx="100"
              cy="100"
              r="90"
              fill="none"
              strokeWidth="8"
              stroke="rgba(255,255,255,0.1)"
            />
            <circle
              cx="100"
              cy="100"
              r="90"
              fill="none"
              strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray={CIRCUMFERENCE}
              strokeDashoffset={strokeDashoffset}
              stroke="#e74c3c"
              style={{ transition: 'stroke-dashoffset 0.3s ease' }}
            />
          </svg>
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-center">
            <span className="block text-5xl font-bold tracking-widest text-white bg-gray-500 rounded-2xl px-4 py-2">{timeDisplay}</span>
            <span className="block text-base text-white/60 mt-3">{modeLabel}</span>
          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center gap-4">
          <button onClick={handleReset} className="w-11 h-11 rounded-full bg-white/10 text-white/80 hover:bg-white/20 hover:text-white transition-all flex items-center justify-center">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5">
              <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/>
              <path d="M3 3v5h5"/>
            </svg>
          </button>
          <button onClick={isRunning ? handlePause : handlePlay} className="w-16 h-16 rounded-full bg-red-500 text-white hover:bg-red-600 transition-all flex items-center justify-center hover:scale-105">
            {isRunning ? (
              <svg viewBox="0 0 24 24" fill="currentColor" className="w-7 h-7">
                <rect x="6" y="4" width="4" height="16"/>
                <rect x="14" y="4" width="4" height="16"/>
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" fill="currentColor" className="w-7 h-7">
                <path d="M8 5v14l11-7z"/>
              </svg>
            )}
          </button>
          <button onClick={handleSkip} className="w-11 h-11 rounded-full bg-white/10 text-white/80 hover:bg-white/20 hover:text-white transition-all flex items-center justify-center">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5">
              <path d="M5 4l10 8-10 8V4z"/>
              <path d="M19 5v14"/>
            </svg>
          </button>
        </div>

        {/* Mode Tabs */}
        <div className="flex bg-white/10 rounded-full p-1">
          <button
            onClick={() => handleModeChange('focus')}
            className={`px-5 py-2.5 rounded-full text-sm font-medium transition-all ${mode === 'focus' ? 'bg-gray-500 text-white' : 'text-white/60 hover:text-white/80'}`}
          >
            专注
          </button>
          <button
            onClick={() => handleModeChange('short')}
            className={`px-5 py-2.5 rounded-full text-sm font-medium transition-all ${mode === 'short' ? 'bg-gray-500 text-white' : 'text-white/60 hover:text-white/80'}`}
          >
            短休息
          </button>
          <button
            onClick={() => handleModeChange('long')}
            className={`px-5 py-2.5 rounded-full text-sm font-medium transition-all ${mode === 'long' ? 'bg-gray-500 text-white' : 'text-white/60 hover:text-white/80'}`}
          >
            长休息
          </button>
        </div>

        {/* Progress Dots */}
        <div className="flex gap-2">
          <span className="w-2 h-2 rounded-full bg-red-500"></span>
          <span className="w-2 h-2 rounded-full bg-red-500"></span>
          <span className="w-2 h-2 rounded-full bg-white/30"></span>
          <span className="w-2 h-2 rounded-full bg-white/30"></span>
        </div>
      </main>
    </div>
  )
}

export default App
