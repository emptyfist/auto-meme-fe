type WebSocketMessage = {
  type?: string
  channel: string
  data: unknown
  timestamp?: number
}

type PayLoadData = {
  type: 'subscribe' | 'unsubscribe'
  channel: string
  params?: Record<string, unknown>
  request_id: string
}

type ChannelSubscription = {
  channel: string
  params?: Record<string, unknown>
  callback: (data: unknown) => void
  pageId: string
  requestId: string
}

// ========== WebSocket Manager ==========
class WebSocketManager {
  private ws: WebSocket | null = null
  private subscriptions = new Map<string, Set<ChannelSubscription>>() // channel -> subscriptions
  private pageChannels = new Map<string, string[]>() // pageId -> channels
  private reconnectAttempts = 0
  private readonly maxReconnectAttempts = 5
  private readonly reconnectDelay = 1000
  private isConnecting = false
  private isConnected = false
  private pendingRequests: PayLoadData[] = []

  constructor(private readonly baseUrl: string) {}

  async connect(): Promise<void> {
    return new Promise((resolve, reject) => {
      if (this.isConnected) {
        resolve()
        return
      }

      if (this.isConnecting) {
        const waitForConnection = () => {
          if (this.isConnected) {
            resolve()
          } else if (!this.isConnecting) {
            reject(new Error('Connection failed'))
          } else {
            setTimeout(waitForConnection, 100)
          }
        }
        waitForConnection()
        return
      }

      this.isConnecting = true

      try {
        this.ws = new WebSocket(this.baseUrl)

        this.ws.onopen = () => {
          console.log('WebSocket connected')
          this.isConnecting = false
          this.isConnected = true
          this.reconnectAttempts = 0
          this.processPendingRequests()
          resolve()
        }

        this.ws.onmessage = (event: MessageEvent) => {
          try {
            const messages = JSON.parse(event.data) as WebSocketMessage[]
            if (Array.isArray(messages)) {
              for (const message of messages) {
                this.handleMessage(message)
              }
            } else {
              this.handleMessage(messages)
            }
          } catch (error) {
            console.error('Failed to parse message:', error)
          }
        }

        this.ws.onclose = (event: CloseEvent) => {
          console.log('WebSocket disconnected:', event.code)
          this.isConnecting = false
          this.isConnected = false
          this.ws = null

          if (
            event.code !== 1000 &&
            this.reconnectAttempts < this.maxReconnectAttempts
          ) {
            setTimeout(() => {
              this.reconnectAttempts++
              console.log(
                `Reconnecting... (${this.reconnectAttempts}/${this.maxReconnectAttempts})`
              )
              this.connect()
                .then(() => this.resubscribeAll())
                .catch(console.error)
            }, this.reconnectDelay * this.reconnectAttempts)
          }
        }

        this.ws.onerror = (error: Event) => {
          console.error('WebSocket error:', error)
          this.isConnecting = false
          reject(error)
        }
      } catch (error) {
        this.isConnecting = false
        reject(error)
      }
    })
  }

  private processPendingRequests(): void {
    if (this.pendingRequests.length > 0) {
      console.log(`Processing ${this.pendingRequests.length} pending requests`)
      const requests = [...this.pendingRequests]
      this.pendingRequests = []
      requests.forEach((request) => this.sendRequest(request))
    }
  }

  private resubscribeAll(): void {
    const allRequests: PayLoadData[] = []

    this.subscriptions.forEach((subscriptions) => {
      subscriptions.forEach((sub) => {
        if (
          !allRequests.find(
            (r) => r.channel === sub.channel && r.request_id === sub.requestId
          )
        ) {
          allRequests.push({
            type: 'subscribe',
            channel: sub.channel,
            params: sub.params,
            request_id: sub.requestId,
          })
        }
      })
    })

    console.log(`Resubscribing to ${allRequests.length} channels`)
    allRequests.forEach((request) => this.sendRequest(request))
  }

  private handleMessage(message: WebSocketMessage): void {
    const callbacks = this.subscriptions.get(message.channel)
    if (callbacks) {
      callbacks.forEach((subscription) => {
        try {
          subscription.callback(message.data)
        } catch (error) {
          console.error(`Error in callback for ${message.channel}:`, error)
        }
      })
    }
  }

  private sendRequest(request: PayLoadData): void {
    if (this.ws?.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(request))
      console.log(`Sent:`, request)
    } else {
      if (request.type === 'subscribe') {
        this.pendingRequests.push(request)
        console.log(`Queued request: ${request.channel}`)
      }
    }
  }

  /**
   * Subscribe single channel
   */
  async subscribe(
    pageId: string,
    channel: string,
    callback: (data: unknown) => void,
    params?: Record<string, unknown>
  ): Promise<void> {
    await this.connect()

    const requestId = `${channel}-${Date.now()}`

    const subscription: ChannelSubscription = {
      channel,
      params,
      callback,
      pageId,
      requestId,
    }

    if (!this.subscriptions.has(channel)) {
      this.subscriptions.set(channel, new Set())
    }
    this.subscriptions.get(channel)!.add(subscription)

    const pageChannels = this.pageChannels.get(pageId) || []
    if (!pageChannels.includes(channel)) {
      pageChannels.push(channel)
      this.pageChannels.set(pageId, pageChannels)
    }

    const request: PayLoadData = {
      type: 'subscribe',
      channel,
      params,
      request_id: requestId,
    }

    this.sendRequest(request)
    console.log(`🎯 Page '${pageId}' subscribed to: ${channel}`)
  }

  /**
   * Multiple channel subscribe
   */
  async subscribeToChannels(
    pageId: string,
    channels: Array<{
      channel: string
      callback: (data: unknown) => void
      params?: Record<string, unknown>
    }>
  ): Promise<void> {
    this.unsubscribePageChannels(pageId)

    await Promise.all(
      channels.map(({ channel, callback, params }) =>
        this.subscribe(pageId, channel, callback, params)
      )
    )

    console.log(`🎯 Page '${pageId}' subscribed to ${channels.length} channels`)
  }

  /**
   * unsubscribe all channels in page
   */
  unsubscribePageChannels(pageId: string): void {
    const channels = this.pageChannels.get(pageId)
    if (!channels) return

    console.log(`Unsubscribing page '${pageId}' from: [${channels.join(', ')}]`)

    channels.forEach((channel) => {
      const callbacks = this.subscriptions.get(channel)
      if (callbacks) {
        const toRemove = Array.from(callbacks).filter(
          (cb) => cb.pageId === pageId
        )

        toRemove.forEach((sub) => {
          callbacks.delete(sub)

          const request: PayLoadData = {
            type: 'unsubscribe',
            channel,
            request_id: sub.requestId,
            params: sub.params,
          }
          this.sendRequest(request)
        })

        if (callbacks.size === 0) {
          this.subscriptions.delete(channel)
        }
      }
    })

    this.pageChannels.delete(pageId)
  }

  /**
   * unsubscribe all
   */
  unsubscribeAll(): void {
    console.log('Unsubscribing from all channels')

    this.subscriptions.forEach((callbacks, channel) => {
      callbacks.forEach((sub) => {
        const request: PayLoadData = {
          type: 'unsubscribe',
          channel,
          request_id: sub.requestId,
        }
        this.sendRequest(request)
      })
    })

    this.subscriptions.clear()
    this.pageChannels.clear()
  }

  /**
   * disconnect ws
   */
  disconnect(): void {
    this.unsubscribeAll()
    if (this.ws) {
      this.ws.close(1000)
      this.ws = null
    }
    this.isConnected = false
  }

  // ========== check state ==========
  isChannelConnected(): boolean {
    return this.isConnected
  }

  getActiveChannels(): string[] {
    return Array.from(this.subscriptions.keys())
  }

  getStats() {
    return {
      totalChannels: this.subscriptions.size,
      totalPages: this.pageChannels.size,
      isConnected: this.isConnected,
      channels: Array.from(this.subscriptions.entries()).map(
        ([channel, callbacks]) => ({
          channel,
          subscribers: callbacks.size,
          pages: Array.from(
            new Set(Array.from(callbacks).map((cb) => cb.pageId))
          ),
        })
      ),
    }
  }
}

// ========== websocket instance (singleton) ==========
export const wsManager = new WebSocketManager(
  import.meta.env.VITE_API_URL_WS ||
    (import.meta.env.DEV ? 'ws://localhost:8080/ws' : 'wss://your-api.com/ws')
)
