import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useGarden } from '../context/GardenContext'
import { api, ApiError } from '../services/api'
import { loadImage, thumbnail, validateImage } from '../utils/images'

export function useDiagnosis(plantId) {
  const [selection, setSelection] = useState(null)
  const [preview, setPreview] = useState(null)
  const [error, setError] = useState(null)
  const [checking, setChecking] = useState(false)
  const [pending, setPending] = useState(false)
  const checkVersion = useRef(0)
  const request = useRef(null)
  const navigate = useNavigate()
  const { addDiagnosis } = useGarden()
  const file = selection?.file

  useEffect(() => {
    if (!file) {
      setPreview(null)
      return
    }
    const url = URL.createObjectURL(file)
    setPreview(url)
    return () => URL.revokeObjectURL(url)
  }, [file])

  useEffect(() => () => {
    checkVersion.current += 1
    request.current?.abort()
  }, [])

  async function choose(file) {
    if (request.current) return
    const version = ++checkVersion.current
    setSelection(null)
    setError(null)
    setChecking(false)
    if (!file) return
    const validation = validateImage(file)
    if (validation) {
      setError(validation)
      return
    }

    setChecking(true)
    try {
      const image = await loadImage(file)
      if (version !== checkVersion.current) return
      const { naturalWidth: width, naturalHeight: height } = image
      if (Math.max(width, height) > 10_000 || width * height > 25_000_000) {
        setError('dimensions')
        return
      }
      setSelection({ file, image })
    } catch {
      if (version === checkVersion.current) setError('invalidImage')
    } finally {
      if (version === checkVersion.current) setChecking(false)
    }
  }

  async function submit(event) {
    event.preventDefault()
    if (!selection || request.current) return
    const controller = new AbortController()
    request.current = controller
    setPending(true)
    setError(null)
    try {
      const image = thumbnail(selection.image)
      const result = await api.predict(selection.file, controller.signal)
      if (controller.signal.aborted) return
      const record = { id: crypto.randomUUID(), createdAt: new Date().toISOString(), image, result }
      const saved = addDiagnosis(record, plantId)
      navigate('/diagnose/results/' + record.id, { state: { notSaved: !saved } })
    } catch (error) {
      if (!controller.signal.aborted) setError(error instanceof ApiError ? error.message : 'unexpected')
    } finally {
      if (request.current === controller) {
        request.current = null
        if (!controller.signal.aborted) setPending(false)
      }
    }
  }

  function cancel() {
    request.current?.abort()
    request.current = null
    setPending(false)
  }

  return { file, preview, error, checking, pending, choose, submit, cancel }
}
