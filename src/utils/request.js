const BASE_URL = import.meta.env.VITE_API_BASE_URL || ''

class HttpRequest {
  constructor(baseUrl = '') {
    this.baseUrl = baseUrl
  }

  async request(url, options = {}) {
    const fullUrl = this.baseUrl + url

    const defaultOptions = {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
    }

    const config = { ...defaultOptions, ...options }

    if (config.body && typeof config.body === 'object' && !(config.body instanceof FormData)) {
      config.body = JSON.stringify(config.body)
    }

    if (config.body instanceof FormData) {
      delete config.headers['Content-Type']
    }

    try {
      const response = await fetch(fullUrl, config)

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        throw new Error(errorData.message || `请求失败: ${response.status}`)
      }

      return await response.json()
    } catch (error) {
      console.error('请求错误:', error)
      throw error
    }
  }

  get(url, params = {}, options = {}) {
    const queryString = new URLSearchParams(params).toString()
    const fullUrl = queryString ? `${url}?${queryString}` : url
    return this.request(fullUrl, { ...options, method: 'GET' })
  }

  post(url, data = {}, options = {}) {
    return this.request(url, { ...options, method: 'POST', body: data })
  }

  put(url, data = {}, options = {}) {
    return this.request(url, { ...options, method: 'PUT', body: data })
  }

  delete(url, options = {}) {
    return this.request(url, { ...options, method: 'DELETE' })
  }

  patch(url, data = {}, options = {}) {
    return this.request(url, { ...options, method: 'PATCH', body: data })
  }
}

const http = new HttpRequest(BASE_URL)

export default http
