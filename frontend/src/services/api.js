const baseUrl = (import.meta.env.VITE_API_BASE_URL || '').trim().replace(/\/+$/, '')

export class ApiError extends Error {}

async function request(path, options = {}) {
  const timeout = AbortSignal.timeout(60_000)
  const signal = options.signal ? AbortSignal.any([options.signal, timeout]) : timeout
  let response
  try {
    response = await fetch(baseUrl + path, { ...options, signal })
  } catch (error) {
    if (options.signal?.aborted) throw error
    throw new ApiError(timeout.aborted ? 'timeout' : 'network')
  }

  if (!response.ok) {
    const codes = { 400: 'invalidImage', 413: 'tooLarge', 415: 'unsupported', 422: 'invalidImage' }
    throw new ApiError(codes[response.status] || (response.status >= 500 ? 'unavailable' : 'unexpected'))
  }

  try {
    return await response.json()
  } catch (error) {
    if (options.signal?.aborted) throw error
    throw new ApiError(timeout.aborted ? 'timeout' : 'unexpected')
  }
}

const isLabel = (label) => typeof label === 'string' && label.trim().length > 0
const isScore = (score) => Number.isFinite(score) && score >= 0 && score <= 100

export const api = {
  health: (signal) => request('/health', { signal }),
  classes: (signal) => request('/api/v1/classes', { signal }),
  modelInfo: (signal) => request('/api/v1/model-info', { signal }),

  async predict(file, signal) {
    const body = new FormData()
    body.append('file', file)
    const data = await request('/api/v1/predict', { method: 'POST', body, signal })
    const result = data?.result

    if (data?.success !== true || !isLabel(result?.prediction) || !isScore(result.confidence)
      || !Array.isArray(result.top_predictions) || result.top_predictions.length !== 3
      || !result.top_predictions.every((item) => Number.isInteger(item?.class_id)
        && isLabel(item.disease) && isScore(item.confidence))) {
      throw new ApiError('unexpected')
    }

    return result
  },
}
