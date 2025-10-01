// wsManager.ts

type Callback = (data: unknown) => void

type SubscribeParams = {
  address: string
  network: string
  user_id: string
}
const VITE_API_URL_WS =
  import.meta.env.VITE_API_URL_WS || 'http://localhost:3000'

class WSManager {
  private ws: WebSocket | null = null
  private callbacks: Map<string, Callback> = new Map()
  private connected = false
  private waitingSubscriptions: {
    channel: string
    callback: Callback
    params?: SubscribeParams
  }[] = []

  constructor() {
    this.connect()
  }

  private connect() {
    this.ws = new WebSocket(VITE_API_URL_WS)

    this.ws.onopen = () => {
      console.log('✅ WebSocket connected')
      this.connected = true

      // 🔁 process queued subscriptions
      this.waitingSubscriptions.forEach(({ channel, callback, params }) => {
        this.subscribe(channel, callback, params)
      })
      this.waitingSubscriptions = []
    }

    this.ws.onmessage = (event) => {
      const message = JSON.parse(event.data)
      const { channel, data } = message

      const callback = this.callbacks.get(channel)
      if (callback) callback(data)
    }

    this.ws.onclose = () => {
      console.log('❌ WebSocket disconnected. Retrying...')
      this.connected = false
      setTimeout(() => this.connect(), 3000)
    }
  }

  subscribe(channel: string, callback: Callback, params?: SubscribeParams) {
    if (!this.connected) {
      this.waitingSubscriptions.push({ channel, callback, params })
      return
    }

    this.callbacks.set(channel, callback)

    const msg = {
      type: 'subscribe',
      channel,
      params: params,
      request_id: `tokenStore-${Date.now()}`,
    }

    this.ws?.send(JSON.stringify(msg))
  }

  unsubscribe(channel: string) {
    if (this.ws?.readyState === WebSocket.OPEN) {
      const msg = {
        action: 'unsubscribe',
        channel,
        request_id: `tokenStore-unsub-${Date.now()}`,
      }
      this.ws.send(JSON.stringify(msg))
    }

    this.callbacks.delete(channel)
  }
}

export const wsManager = new WSManager()
