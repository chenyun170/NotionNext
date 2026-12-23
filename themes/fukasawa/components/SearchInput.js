import { useGlobal } from '@/lib/global'
import { useRouter } from 'next/router'
import { useImperativeHandle, useRef, useState } from 'react'
import { useFukasawaGlobal } from '@/themes/fukasawa'
import { siteConfig } from '@/lib/config'

const SearchInput = (props) => {
  const { keyword, cRef } = props
  const { searchModal } = useFukasawaGlobal()
  const [onLoading, setLoadingState] = useState(false)
  const { locale } = useGlobal()
  const router = useRouter()
  const searchInputRef = useRef()

  useImperativeHandle(cRef, () => ({
    focus: () => searchInputRef?.current?.focus()
  }))

  const handleSearch = () => {
    if (siteConfig('ALGOLIA_APP_ID')) {
      searchModal?.current?.openSearch()
      return
    }
    const key = searchInputRef.current.value
    if (key && key !== '') {
      setLoadingState(true)
      // 使用 encodeURIComponent 确保特殊字符不会导致路由错误
      router.push({ pathname: '/search/' + encodeURIComponent(key) }).then(() => {
        setLoadingState(false)
      })
    } else {
      router.push({ pathname: '/' })
    }
  }

  const handleKeyUp = (e) => {
    if (e.keyCode === 13) handleSearch()
    if (e.keyCode === 27) searchInputRef.current.value = ''
  }

  return (
    <div className='relative w-full group'>
      {/* 搜索输入框：提高字号和点击区域，减轻长时间阅读后的识别负担 */}
      <input
        ref={searchInputRef}
        type='text'
        placeholder={locale.SEARCH.ARTICLES}
        className='h-10 w-full rounded-lg border border-stone-200/80 bg-stone-100/70 pl-3.5 pr-16 text-sm text-stone-900 outline-none transition-all placeholder:text-stone-500 focus:border-[#1c5a4a] focus:bg-white dark:border-stone-700/80 dark:bg-white/5 dark:text-stone-200 dark:placeholder:text-stone-400 dark:focus:border-[#6bc4a6] dark:focus:bg-stone-900'
        onKeyUp={handleKeyUp}
        onFocus={() => siteConfig('ALGOLIA_APP_ID') && searchModal?.current?.openSearch()}
        defaultValue={keyword || ''}
      />
      
      {/* 搜索图标：绝对定位在右侧 */}
      <div 
        className='absolute right-1 top-1/2 -translate-y-1/2 cursor-pointer flex h-9 w-9 items-center justify-center rounded-md'
        onClick={handleSearch}
      >
        <i className={`text-xs transition-colors duration-200 ${onLoading ? 'fa-spinner animate-spin text-[#1c5a4a] dark:text-[#6bc4a6]' : 'fa-search text-stone-500 group-hover:text-[#1c5a4a] dark:text-stone-400 dark:group-hover:text-[#6bc4a6]'}`} />
      </div>

      {/* 清除按钮：仅在有搜索词时显示 */}
      {keyword && (
        <div 
          className='absolute right-9 top-1/2 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-md cursor-pointer'
          onClick={() => { searchInputRef.current.value = ''; handleSearch(); }}
        >
          <i className='fas fa-times text-xs text-stone-500 hover:text-stone-800 dark:text-stone-400 dark:hover:text-stone-200' />
        </div>
      )}
    </div>
  )
}

export default SearchInput
