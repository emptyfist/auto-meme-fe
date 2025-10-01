// stores/subscriptionManager.ts - Centralized websocket subscribe manager
interface SubscriptionInfo {
  disconnect: () => void
  persistent?: boolean // keep subscription persistent
  category?: string // category
}

class SubscriptionManager {
  private activeSubscriptions = new Map<string, SubscriptionInfo>()

  /**
   * register new subscription
   * @param key subscription key
   * @param disconnectFn disconnect callback function
   * @param persistent flag for keep persistent (default: false)
   * @param category category
   */
  setSubscription(
    key: string,
    disconnectFn: () => void,
    persistent: boolean = false,
    category?: string
  ) {
    // unsubscribe all (exclude persistent)
    //this.disconnectAll([key]) // exclude itself

    // register new subscription
    this.activeSubscriptions.set(key, {
      disconnect: disconnectFn,
      persistent,
      category,
    })
    console.log(
      `Active subscription: ${key}${persistent ? ' (persistent)' : ''}`
    )
  }

  /**
   * disconnect all subscription (exclude persistent and exceptions)
   * @param exceptions exception for unsubscription
   */
  disconnectAll(exceptions: string[] = []) {
    this.activeSubscriptions.forEach(({ disconnect, persistent }, key) => {
      // persistent or in exception list, then skip it
      if (persistent || exceptions.includes(key)) {
        console.log(
          `Skipping disconnect: ${key} (${persistent ? 'persistent' : 'exception'})`
        )
        return
      }

      console.log(`Disconnecting: ${key}`)
      disconnect()
      this.activeSubscriptions.delete(key)
    })
  }

  /**
   * disconnect specified subscription
   * @param key key for subscription
   * @param force unsubscribe persistent
   */
  disconnectSubscription(key: string, force: boolean = false) {
    const subscription = this.activeSubscriptions.get(key)
    if (subscription) {
      if (subscription.persistent && !force) {
        console.log(`Cannot disconnect persistent subscription: ${key}`)
        return false
      }

      console.log(`Disconnecting: ${key}`)
      subscription.disconnect()
      this.activeSubscriptions.delete(key)
      return true
    }
    return false
  }

  removeSubscriptionState(key: string, force: boolean = false) {
    const subscription = this.activeSubscriptions.get(key)
    if (subscription) {
      if (subscription.persistent && !force) {
        console.log(`Cannot disconnect persistent subscription: ${key}`)
        return false
      }

      console.log(`Disconnecting: ${key}`)
      this.activeSubscriptions.delete(key)
      return true
    }
    return false
  }

  /**
   * disconnect by category
   * @param category
   * @param force unsubscribe persistent
   */
  disconnectByCategory(category: string, force: boolean = false) {
    this.activeSubscriptions.forEach(
      ({ disconnect, persistent, category: subCategory }, key) => {
        if (subCategory === category) {
          if (persistent && !force) {
            console.log(`Cannot disconnect persistent subscription: ${key}`)
            return
          }

          console.log(`Disconnecting by category [${category}]: ${key}`)
          disconnect()
          this.activeSubscriptions.delete(key)
        }
      }
    )
  }

  /**
   * force disconnect all (include persistent)
   */
  forceDisconnectAll() {
    this.activeSubscriptions.forEach(({ disconnect }, key) => {
      console.log(`Force disconnecting: ${key}`)
      disconnect()
    })
    this.activeSubscriptions.clear()
  }

  getActiveSubscriptions() {
    const subscriptions: Record<
      string,
      { persistent?: boolean; category?: string }
    > = {}
    this.activeSubscriptions.forEach(({ persistent, category }, key) => {
      subscriptions[key] = { persistent, category }
    })
    return subscriptions
  }

  hasSubscription(key: string): boolean {
    return this.activeSubscriptions.has(key)
  }

  getPersistentSubscriptions() {
    const persistent: string[] = []
    this.activeSubscriptions.forEach(({ persistent: isPersistent }, key) => {
      if (isPersistent) persistent.push(key)
    })
    return persistent
  }
}

export const subscriptionManager = new SubscriptionManager()
