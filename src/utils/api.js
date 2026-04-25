import http from './request'

const BASE_URL = 'https://api.open-meteo.com/v1/forecast'

export const getCurrentWeather = async (latitude, longitude) => {
  const params = {
    latitude,
    longitude,
    current_weather: true,
    hourly: 'temperature_2m',
    timezone: 'Asia/Shanghai',
  }

  const queryString = new URLSearchParams(params).toString()
  return http.get(`${BASE_URL}?${queryString}`)
}

export const getLocationName = async (latitude, longitude) => {
  try {
    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), 5000)

    const response = await fetch(
      `https://ipapi.co/${latitude}/${longitude}/json/`,
      { signal: controller.signal }
    )
    clearTimeout(timeoutId)

    if (!response.ok) throw new Error('Failed')

    const data = await response.json()
    return data.city || data.region || '当前位置'
  } catch {
    return '当前位置'
  }
}
