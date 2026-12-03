import { useEffect } from 'react'

/** Sets the browser tab title while the page is shown. */
export default function useTitle(title) {
  useEffect(() => {
    const previous = document.title
    document.title = title
    return () => {
      document.title = previous
    }
  }, [title])
}
