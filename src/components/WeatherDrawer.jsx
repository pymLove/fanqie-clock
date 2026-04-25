import { useState, useEffect } from 'react'
import { getCurrentWeather } from '../utils/api'

export default function WeatherDrawer({ isOpen, onClose }) {
  const [weather, setWeather] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [locationName, setLocationName] = useState('')

  useEffect(() => {
    if (isOpen && !weather) {
      fetchWeatherWithLocation()
    }
  }, [isOpen])

  const fetchWeatherWithLocation = () => {
    if (!navigator.geolocation) {
      setError('浏览器不支持定位功能')
      setLocationName('上海')
      fetchWeather(31.2304, 121.4737)
      return
    }

    setLoading(true)
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords
        try {
          const controller = new AbortController()
          const timeoutId = setTimeout(() => controller.abort(), 5000)

          const response = await fetch(
            `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${latitude}&longitude=${longitude}&localityLanguage=zh`,
            { signal: controller.signal }
          )
          clearTimeout(timeoutId)
          const data = await response.json()
          const city = data.city || data.locality || data.principalSubdivision || '当前位置'
          setLocationName(city)
        } catch {
          setLocationName('当前位置')
        }
        await fetchWeather(latitude, longitude)
      },
      async (err) => {
        console.error('定位失败:', err)
        setError('定位失败，将显示默认地区天气')
        setLocationName('上海')
        await fetchWeather(31.2304, 121.4737)
      }
    )
  }

  const fetchWeather = async (lat, lon) => {
    try {
      const controller = new AbortController()
      const timeoutId = setTimeout(() => controller.abort(), 10000)

      const data = await getCurrentWeather(lat, lon)
      clearTimeout(timeoutId)
      setWeather(data)
      setError(null)
    } catch (err) {
      if (err.name === 'AbortError') {
        setError('请求超时')
      } else {
        setError('获取天气失败')
      }
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  if (!isOpen) return null

  const currentWeather = weather?.current_weather || {}
  const temperature = currentWeather.temperature ?? 23
  const weatherCode = currentWeather.weathercode ?? 0
  const windspeed = currentWeather.windspeed ?? 0

  const getWeatherIcon = (code) => {
    if (code === 0) return '☀️'
    if (code <= 3) return '⛅'
    if (code <= 49) return '🌫️'
    if (code <= 59) return '🌧️'
    if (code <= 69) return '🌨️'
    if (code <= 79) return '❄️'
    if (code <= 84) return '🌨️'
    if (code <= 86) return '❄️'
    if (code >= 95) return '⛈️'
    return '☀️'
  }

  const getWeatherText = (code) => {
    if (code === 0) return '晴'
    if (code <= 3) return '多云'
    if (code <= 49) return '雾'
    if (code <= 59) return '小雨'
    if (code <= 69) return '雨夹雪'
    if (code <= 79) return '小雪'
    if (code <= 84) return '阵雪'
    if (code <= 86) return '大雪'
    if (code >= 95) return '雷暴'
    return '晴'
  }

  return (
    <>
      <div className="fixed inset-0 bg-black/50 z-40" onClick={onClose}></div>
      <div className="fixed right-0 top-0 h-full w-80 bg-[#1a1a2e] z-50 shadow-lg">
        <div className="p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-lg font-medium text-white">今日天气</h2>
            <button onClick={onClose} className="w-8 h-8 flex items-center justify-center text-white/60 hover:text-white">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5">
                <path d="M6 6l12 12M6 18L18 6"/>
              </svg>
            </button>
          </div>

          {loading && (
            <div className="flex items-center justify-center h-40">
              <div className="text-white/60">加载中...</div>
            </div>
          )}

          {error && (
            <div className="flex flex-col items-center justify-center h-40 gap-4">
              <div className="text-red-400">{error}</div>
              <button onClick={fetchWeather} className="text-blue-400 hover:text-blue-300">
                点击重试
              </button>
            </div>
          )}

          {weather && !loading && !error && (
            <>
              <div className="bg-gradient-to-br from-blue-500 to-cyan-400 rounded-2xl p-6 mb-6">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-6xl font-bold text-white">{temperature}°</div>
                    <div className="text-white/80 mt-1">{getWeatherText(weatherCode)}</div>
                    <div className="text-white/60 text-sm mt-2">{locationName}</div>
                  </div>
                  <div className="text-6xl">{getWeatherIcon(weatherCode)}</div>
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex justify-between text-white/60 text-sm">
                  <span>体感温度</span>
                  <span className="text-white">{temperature - 2}°</span>
                </div>
                <div className="flex justify-between text-white/60 text-sm">
                  <span>湿度</span>
                  <span className="text-white">45%</span>
                </div>
                <div className="flex justify-between text-white/60 text-sm">
                  <span>风速</span>
                  <span className="text-white">{windspeed} km/h</span>
                </div>
                <div className="flex justify-between text-white/60 text-sm">
                  <span>空气质量</span>
                  <span className="text-white">良</span>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </>
  )
}
