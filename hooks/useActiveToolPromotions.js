import { useEffect, useState } from 'react'
import { getActiveToolPromotions } from '@/lib/promo/toolPromotions'

/**
 * 订阅工具活动 / 免费试用切换状态的共享 Hook。
 * 确保多个组件复用同一套定时刷新逻辑，避免重复定时器。
 */
export default function useActiveToolPromotions(refreshIntervalMs = 60000) {
  const [promoData, setPromoData] = useState(() => getActiveToolPromotions())

  useEffect(() => {
    const syncPromos = () => setPromoData(getActiveToolPromotions())
    syncPromos()
    const timer = setInterval(syncPromos, refreshIntervalMs)
    return () => clearInterval(timer)
  }, [refreshIntervalMs])

  return promoData
}
