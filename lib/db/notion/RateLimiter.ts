import fs from 'fs'

interface QueueItem<T> {
  key: string
  requestFunc: () => Promise<T>
  resolve: (value: T) => void
  reject: (err: unknown) => void
}

export class RateLimiter {
  private queue: Array<QueueItem<unknown>> = []
  private inflight = new Set<string>()
  private isProcessing = false
  private lastRequestTime = 0
  private requestCount = 0
  private windowStart = Date.now()
  private lockDisabled = false

  constructor(
    private maxRequestsPerMinute = 200,
    private lockFilePath?: string
  ) { }

  private disableFileLock(reason: string, err: unknown) {
    const fileError = err as NodeJS.ErrnoException
    if (process.env.BUILD_MODE !== 'true') {
      console.warn(
        `[RateLimiter] ${reason}; file lock disabled (${fileError.code || 'unknown'}).`
      )
    }
    this.lockDisabled = true
  }

  private async acquireLock() {
    if (!this.lockFilePath || this.lockDisabled) return false

    const startedWait = Date.now()
    while (true) {
      // 如果锁文件存在且创建时间过久（>30秒），认为是陈旧锁，直接清理避免多进程死等
      try {
        if (fs.existsSync(this.lockFilePath)) {
          const stats = fs.statSync(this.lockFilePath)
          const age = Date.now() - stats.ctimeMs
          if (age > 30 * 1000) {
            fs.unlinkSync(this.lockFilePath)
            console.warn('[限流] 删除陈旧锁文件:', this.lockFilePath)
          }
        }
      } catch (err) {
        const fileError = err as NodeJS.ErrnoException
        if (fileError.code !== 'ENOENT') {
          this.disableFileLock('Failed to inspect lock file', err)
          return false
        }
      }

      try {
        fs.writeFileSync(this.lockFilePath, process.pid.toString(), { flag: 'wx' })
        return true
      } catch (err: unknown) {
        const fileError = err as NodeJS.ErrnoException
        if (fileError.code === 'EEXIST') {
          if (Date.now() - startedWait > 45 * 1000) {
            this.disableFileLock('Timed out waiting for lock file', err)
            return false
          }
          await new Promise(res => setTimeout(res, 100))
        } else {
          this.disableFileLock('Failed to create lock file', err)
          return false
        }
      }
    }
  }

  private releaseLock(hasLock: boolean) {
    if (!this.lockFilePath || !hasLock) return
    try { if (fs.existsSync(this.lockFilePath)) fs.unlinkSync(this.lockFilePath) }
    catch (err) { console.warn('[限流] 释放锁失败:', err) }
  }

  public enqueue<T>(key: string, requestFunc: () => Promise<T>): Promise<T> {
    if (this.inflight.has(key)) {
      return new Promise((resolve, reject) => {
        const interval = setInterval(() => {
          if (!this.inflight.has(key)) {
            clearInterval(interval)
            this.enqueue(key, requestFunc).then(resolve).catch(reject)
          }
        }, 50)
      })
    }

    return new Promise((resolve, reject) => {
      this.queue.push({
        key,
        requestFunc,
        resolve: value => resolve(value as T),
        reject
      })
      if (!this.isProcessing) void this.processQueue()
    })
  }

  private async processQueue() {
    if (this.queue.length === 0) { this.isProcessing = false; return }
    this.isProcessing = true

    let hasLock = false
    try {
      hasLock = await this.acquireLock()
      const now = Date.now()
      const elapsed = now - this.windowStart

      if (elapsed > 60_000) { this.requestCount = 0; this.windowStart = now }
      if (this.requestCount >= this.maxRequestsPerMinute) {
        const waitTime = 60_000 - elapsed + 100
        await new Promise(res => setTimeout(res, waitTime))
        this.requestCount = 0
        this.windowStart = Date.now()
      }

      const minInterval = 300
      const waitTime = Math.max(0, minInterval - (now - this.lastRequestTime))
      if (waitTime > 0) await new Promise(res => setTimeout(res, waitTime))

      const { key, requestFunc, resolve, reject } = this.queue.shift()!
      this.inflight.add(key)

      try {
        const result = await requestFunc()
        this.lastRequestTime = Date.now()
        this.requestCount++
        resolve(result)
      } catch (err) { reject(err) }
      finally { this.inflight.delete(key) }

    } catch (err) {
      console.error('限流队列异常', err)
    } finally {
      this.releaseLock(hasLock)
      setTimeout(() => { void this.processQueue() }, 0)
    }
  }
}
