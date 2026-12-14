import { boot } from 'quasar/wrappers'

// Console greeting and the "Come Back!" tab-title blink. These used to live in
// Index.vue, which only ran them when the home page happened to load first and
// added another visibilitychange listener on every visit to it. Running them
// once from a boot file keeps the behaviour without the duplicate listeners.

function greet () {
  console.log('%c Jona Frank', 'font-weight: bold; font-size: 50px;color: red; text-shadow: 3px 3px 0 rgb(217,31,38) , 6px 6px 0 rgb(226,91,14) , 9px 9px 0 rgb(245,221,8) , 12px 12px 0 rgb(5,148,68) , 15px 15px 0 rgb(2,135,206) , 18px 18px 0 rgb(4,77,145) , 21px 21px 0 rgb(42,21,113)')
  console.log('%c Nice to see such an inquisitive person! If you liked what you see, give me a shoutout on LinkedIn, the link is on my website :)', 'color: red; font-family:monospace; font-size: 20px')
  console.log('%c If you plan to copy this, please do give due credit, jona.mailbox@gmail.com', 'color: orange; font-family:monospace; font-size: 16px')
}

function watchTabVisibility () {
  const changeTitle = 'ʕっ•ᴥ•ʔっ Come Back!'
  let title = document.title
  let blinkId = null
  let leftCount = 0

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      leftCount++
      title = document.title
      clearInterval(blinkId)
      blinkId = setInterval(() => {
        document.title = document.title === changeTitle ? title : changeTitle
      }, 100)
    } else {
      clearInterval(blinkId)
      document.title = title
      console.log(`%c You left me :: ${leftCount} time(s)! but glad you returned`, 'color: yellow; font-size: 12px')
    }
  })
}

export default boot(() => {
  const start = () => {
    greet()
    watchTabVisibility()
  }
  if (document.readyState === 'complete') start()
  else window.addEventListener('load', start, { once: true })
})
