import {useEffect, useState} from 'react'
import {createRoot} from 'react-dom/client'
import {ArrowUpRight, Box, ChartNoAxesCombined, Crosshair, House, Moon, RefreshCw, Sun, User} from 'lucide-react'
import './style.css'

declare global {
  interface Window {
    Telegram?: {WebApp: {
      ready(): void
      expand(): void
      colorScheme: string
      openLink(url: string): void
    }}
  }
}
const tg = window.Telegram?.WebApp
const pages = [
  ['Главная', House], ['Рынок', ChartNoAxesCombined], ['Конструкторы', Crosshair],
  ['Инвентарь', Box], ['Профиль', User]
] as const
const links = [
  ['Торговая площадка', 'https://steamcommunity.com/market/search?appid=730'],
  ['Мой инвентарь', 'https://steamcommunity.com/my/inventory/']
]

function App() {
  const [page, select] = useState(0)
  const [dark, theme] = useState((localStorage.theme || tg?.colorScheme) !== 'light')
  const [status, update] = useState('Проверяем связь…')
  const pending = status === 'Проверяем связь…'
  async function check() {
    update('Проверяем связь…')
    try {
      const res = await fetch('/api/health', {cache:'no-store', signal:AbortSignal.timeout(5000)})
      const data = await res.json()
      if (!res.ok || data.status !== 'ok') throw Error()
      update('API на связи · v' + data.version)
    } catch {
      update('API недоступен')
    }
  }
  useEffect(() => { tg?.ready(); tg?.expand(); void check() }, [])
  function toggle() {
    localStorage.theme = dark ? 'light' : 'dark'
    theme(!dark)
  }
  return <div className={dark ? 'shell' : 'shell light'}>
    <main className="mx-auto max-w-xl">
      <header className="flex items-center justify-between">
        <strong className="text-2xl italic tracking-tight"><span>CS</span> HUB</strong>
        <button aria-label="Сменить тему" onClick={toggle}>{dark ? <Sun/> : <Moon/>}</button>
      </header>
      <section key={page}>
        <small>COUNTER-STRIKE 2 &nbsp; / &nbsp; 0{page+1}</small>
        <h1>{page ? pages[page][0] : 'Обзор'}</h1>
        {page === 0 && <div className="row mb-6">
          <div role="status">{status}</div>
          <button aria-label="Проверить связь" disabled={pending} onClick={check}>
            <RefreshCw className={pending ? 'animate-spin' : ''} size={18}/>
          </button>
        </div>}
        {(page === 1 || page === 3) && <p>Данные доступны на сайте Steam. {page === 3 && 'Для просмотра потребуется вход в Steam.'}</p>}
        {links.map(([label,url], i) => (page === 0 || page === 1+2*i) &&
          <a key={url} href={url} target="_blank" rel="noreferrer" className="row"
            onClick={event => {if(tg && location.hash.includes('tgWebAppVersion')) {event.preventDefault(); tg.openLink(url)}}}>
            <div><small>STEAM COMMUNITY</small><br/>{label}</div><ArrowUpRight/>
          </a>)}
        {page === 2 && <p>Редакторы прицела, биндов и ViewModel в разработке. Экспорт CFG пока недоступен.</p>}
        {page === 4 && <><p>Гостевой режим. Авторизация и привязка Steam пока недоступны.</p>
          <button className="row w-full" onClick={toggle}>Тема · {dark ? 'тёмная' : 'светлая'}<Sun/></button></>}
      </section>
    </main>
    <nav>{pages.map(([name,Icon],i) =>
      <button key={name} aria-current={page === i ? 'page' : undefined} onClick={() => select(i)}>
        <Icon size={21}/>{name}
      </button>)}</nav>
  </div>
}

createRoot(document.getElementById('root')!).render(<App/>)
