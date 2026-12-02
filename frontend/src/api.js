const API_URL = (
  import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api'
).replace(/\/+$/, '')

export function getToken() {
  return localStorage.getItem('token')
}

export function setToken(token) {
  if (token) {
    localStorage.setItem('token', token)
  } else {
    localStorage.removeItem('token')
  }
}

export async function api(path, { method = 'GET', body, auth = true } = {}) {
  const headers = {}
  const token = getToken()
  const url = `${API_URL}/${path.replace(/^\/+/, '')}`

  if (token && auth) {
    headers.Authorization = `Token ${token}`
  }

  let payload

  if (body instanceof FormData) {
    payload = body
  } else if (body !== undefined) {
    headers['Content-Type'] = 'application/json'
    payload = JSON.stringify(body)
  }

  const res = await fetch(url, {
    method,
    headers,
    body: payload,
  })

  const data = await res.json().catch(() => null)

  if (!res.ok) {
    if (res.status === 401) {
      setToken(null)
    }

    const error = new Error((data && data.detail) || 'Request failed')
    error.status = res.status
    error.data = data
    throw error
  }

  return data
}

export function errorMessages(error) {
  const data = error && error.data

  if (!data || typeof data !== 'object') {
    return [(error && error.message) || 'Something went wrong']
  }

  if (data.detail) {
    return [data.detail]
  }

  return Object.entries(data).flatMap(([field, msgs]) =>
    (Array.isArray(msgs) ? msgs : [msgs]).map((m) => `${field}: ${m}`)
  )
}