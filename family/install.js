(() => {
  if (!/^https?:$/.test(location.protocol)) return

  const tree = document.querySelector('.hero a[href="#tree"]')
  if (!tree || document.getElementById('installApp')) return

  const styles = document.createElement('style')
  styles.textContent = `
    .archiveLaunch{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-top:1.7vw}
    .hero .archiveLaunch .pill{margin:0;min-height:44px}
    #installApp{background:#fffaf0ea;gap:7px}
    #installApp:hover{background:#fffaf0}
    #installGuide{width:min(92vw,475px);overscroll-behavior:contain;line-height:1.5}
    #installGuide .dismiss{position:absolute;top:9px;right:9px;font-size:28px;width:44px;height:44px}
    #installGuide h2{font-size:clamp(29px,7vw,38px);margin-bottom:12px}
    #installGuide details{background:#f3eddf;margin:10px 0;border:none;border-radius:13px;padding:0 16px}
    #installGuide summary{font:650 17px/1.4 system-ui,sans-serif;padding:14px 0;cursor:pointer}
    #installGuide ol{margin:0;padding:0 0 16px 22px}
    #installGuide li+li{margin-top:8px}
    #installGuide li::marker{color:var(--rust);font-weight:700}
    #installGuide .pill{margin:18px 0;width:100%;min-height:48px;font-size:16px}
    #installGuide svg{vertical-align:text-bottom}
    #installApp[hidden],#installGuide [hidden]{display:none}
    @media(max-width:740px){.archiveLaunch{margin-top:18px}}
    @media(max-width:385px){.archiveLaunch{gap:7px}.hero .archiveLaunch .pill{font-size:13px;gap:5px;padding:9px 11px}}
    @media(prefers-reduced-motion:no-preference){#installGuide[open]{animation:archivePop .16s ease-out}}
    @keyframes archivePop{from{opacity:0;transform:translateY(8px)}}
  `
  document.head.append(styles)
  const row = document.createElement('div')
  row.className = 'archiveLaunch'
  tree.before(row)
  row.append(tree)
  const icon = path => `<svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${path}"/></svg>`
  const button = document.createElement('button')
  button.id = 'installApp'
  button.className = 'pill'
  button.setAttribute('aria-haspopup','dialog')
  button.innerHTML = icon('M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5') + 'Install app'
  row.append(button)

  const guide = document.createElement('dialog')
  guide.id = 'installGuide'
  guide.setAttribute('aria-labelledby','installHeading')
  guide.innerHTML = `
    <button class="dismiss" aria-label="Close installation guide" autofocus>×</button>
    <div class="kicker">The Family Archive</div>
    <h2 id="installHeading">Keep Our Roots on your phone</h2>
    <p>Open the tree from your home screen. New stories and corrections appear automatically when you open the app online.</p>
    <div class="steps">
      <button class="pill solid" hidden>Install now</button>
      <details id="appleSteps">
        <summary>iPhone or iPad</summary>
        <ol>
          <li>Open this page in <b>Safari</b>.</li>
          <li>Tap <b>Share</b> ${icon('M12 15V2m-5 5 5-5 5 5M7 10H4v12h16V10h-3')}. You may need to tap <b>•••</b> first.</li>
          <li>Scroll down and tap <b>Add to Home Screen</b>. If it’s missing, look under <b>Edit Actions</b>.</li>
          <li>Leave <b>Open as Web App</b> on if shown, then tap <b>Add</b>.</li>
        </ol>
      </details>
      <details id="androidSteps">
        <summary>Android</summary>
        <ol>
          <li>Open this page in <b>Chrome</b> and tap the <b>⋮</b> menu.</li>
          <li>Choose <b>Add to Home screen</b> or <b>Install app</b>.</li>
          <li>Tap <b>Install</b> or <b>Add</b> to confirm.</li>
        </ol>
      </details>
    </div>
  `
  document.body.append(guide)
  const steps = guide.querySelector('.steps')
  const promptButton = steps.querySelector('button')
  const android = /Android/i.test(navigator.userAgent)
  const preferred = guide.querySelector(android ? '#androidSteps' : '#appleSteps')
  if (android) promptButton.after(preferred)
  const installed = matchMedia('(display-mode: standalone)')
  let promptEvent
  function markInstalled() {
    promptEvent = null
    button.hidden = true
    steps.hidden = true
    guide.querySelector('h2').textContent = 'Our Roots is installed'
  }
  if (installed.matches || navigator.standalone) markInstalled()
  window.addEventListener('appinstalled', markInstalled)
  window.addEventListener('beforeinstallprompt', event => {
    event.preventDefault()
    promptEvent = event
    promptButton.hidden = false
  })
  promptButton.onclick = async () => {
    const event = promptEvent
    if (!event) return
    promptEvent = null
    promptButton.hidden = true
    try {
      await event.prompt()
      if ((await event.userChoice).outcome === 'accepted') {
        guide.close()
        return
      }
    } catch {
      // Browser prompts expire. Keep the manual steps available.
    }
    preferred.open = true
    preferred.querySelector('summary').focus()
  }
  function showGuide() {
    if (!promptEvent) preferred.open = true
    if (!guide.open) guide.showModal()
  }
  button.onclick = showGuide
  guide.querySelector('.dismiss').onclick = () => guide.close()
  guide.addEventListener('close', () => {
    if (location.hash === '#install') history.replaceState(history.state, '', location.pathname + location.search)
  })
  function followLink() {
    if (location.hash === '#install') showGuide()
    else if (guide.open) guide.close()
  }
  window.addEventListener('hashchange', followLink)
  followLink()
})()
