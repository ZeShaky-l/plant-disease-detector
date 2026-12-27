import { useState } from 'react'
import AssistantChat from '../components/AssistantChat'
import { PageHeading } from '../components/Common'

export default function Assistant() {
  const [messages, setMessages] = useState([])

  function preview(text) {
    setMessages((previous) => [...previous, { id: crypto.randomUUID(), text, role: 'user' }])
  }

  return <>
    <PageHeading title="assistant" description="assistantIntro" />
    <AssistantChat messages={messages} onSend={preview} />
  </>
}
