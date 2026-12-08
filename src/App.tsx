import { useEffect, useMemo, useRef, useState } from 'react'
import {
  Aperture, ArrowDownToLine, ArrowLeft, ArrowRight, ArrowUpRight, Bell, Check,
  ChevronDown, ChevronLeft, ChevronRight, CircleHelp, Clock3, Cloud, CloudUpload,
  Copy, Ellipsis, ExternalLink, FolderHeart, FolderOpen, Grid2X2, HardDrive,
  ImagePlus, LayoutDashboard, Link2, ListFilter, LockKeyhole, LogOut, Menu,
  MoreHorizontal, Plus, Search, Settings, Share2, ShieldCheck, SlidersHorizontal,
  Star, Trash2, Upload, Users, X,
} from 'lucide-react'
import { cn } from './lib/utils'

const initialCollections = [
  { id: 1, title: 'The Rahmans Wedding', client: 'Aisha & Reza Rahman', date: 'OCT 24, 2024', count: 248, cover: 'photo-1537633552985-df8429e8048b', status: 'Published', color: 'sand' },
  { id: 2, title: 'Sunday in Ubud', client: 'Kirana Family', date: 'OCT 18, 2024', count: 86, cover: 'photo-1470252649378-9c29740c9fa8', status: 'Published', color: 'sage' },
  { id: 3, title: 'Golden Hour', client: 'Nadia & Fajar', date: 'OCT 12, 2024', count: 132, cover: 'photo-1519741497674-611481863552', status: 'Draft', color: 'rose' },
  { id: 4, title: 'Little Moments', client: 'The Wijaya Family', date: 'OCT 08, 2024', count: 64, cover: 'photo-1511895426328-dc8714191300', status: 'Published', color: 'blue' },
  { id: 5, title: 'A Day to Remember', client: 'Laras & Dimas', date: 'SEP 30, 2024', count: 196, cover: 'photo-1511285560929-80b456fea0bc', status: 'Published', color: 'lavender' },
  { id: 6, title: 'Morning Light', client: 'Putri Pratama', date: 'SEP 22, 2024', count: 94, cover: 'photo-1517841905240-472988babdf9', status: 'Published', color: 'cream' },
]

const photos = [
  ['photo-1537633552985-df8429e8048b', 'The Rahmans Wedding', '2.4 MB'],
  ['photo-1519741497674-611481863552', 'Golden Hour', '3.1 MB'],
  ['photo-1511285560929-80b456fea0bc', 'A Day to Remember', '2.8 MB'],
  ['photo-1511895426328-dc8714191300', 'Little Moments', '1.9 MB'],
  ['photo-1470252649378-9c29740c9fa8', 'Sunday in Ubud', '2.2 MB'],
  ['photo-1517841905240-472988babdf9', 'Morning Light', '1.7 MB'],
  ['photo-1522673607200-164d1b6ce486', 'The Rahmans Wedding', '2.6 MB'],
  ['photo-1523438885200-e635ba2c371e', 'Golden Hour', '3.4 MB'],
  ['photo-1513278974582-3e1b4a4fa21c', 'A Day to Remember', '2.1 MB'],
  ['photo-1529636798458-92182e662485', 'Sunday in Ubud', '2.9 MB'],
  ['photo-1469334031218-e382a71b716b', 'Little Moments', '1.8 MB'],
  ['photo-1518621012118-50b6f6c0d68a', 'Morning Light', '2.5 MB'],
]

const navGroups = [
  { label: 'WORKSPACE', items: [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'collections', label: 'Collections', icon: FolderOpen },
    { id: 'library', label: 'Library', icon: Grid2X2 },
    { id: 'starred', label: 'Starred', icon: Star, badge: '12' },
  ] },
  { label: 'PUBLISH', items: [
    { id: 'homepage', label: 'Homepage', icon: Aperture },
  ] },
  { label: 'ACCOUNT', items: [
    { id: 'billing', label: 'Billing', icon: CreditIcon },
    { id: 'settings', label: 'Settings', icon: Settings },
  ] },
]

function CreditIcon({ size = 18 }: { size?: number }) { return <span className="credit-icon" style={{ width: size, height: size }}>Rp</span> }

function imageUrl(id: string, width = 720) { return `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${width}&q=85` }

function Button({ children, variant = 'primary', className, onClick, ...props }: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'outline' | 'ghost' | 'soft'; ref?: React.Ref<HTMLButtonElement> }) {
  return <button className={cn('button', `button-${variant}`, className)} onClick={onClick} {...props}>{children}</button>
}

function App() {
  const [activePage, setActivePage] = useState('collections')
  const [collections, setCollections] = useState(initialCollections)
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('All collections')
  const [createOpen, setCreateOpen] = useState(false)
  const [collectionTitle, setCollectionTitle] = useState('')
  const [clientName, setClientName] = useState('')
  const [toast, setToast] = useState('')
  const [mobileOpen, setMobileOpen] = useState(false)
  const [selectedPhotos, setSelectedPhotos] = useState<number[]>([])
  const [pinEnabled, setPinEnabled] = useState(true)
  const [connected, setConnected] = useState(true)
  const fileRef = useRef<HTMLInputElement>(null)
  const createButtonRef = useRef<HTMLButtonElement>(null)
  const dialogRef = useRef<HTMLFormElement>(null)

  useEffect(() => {
    if (!createOpen) return
    const dialog = dialogRef.current
    if (!dialog) return
    const appShell = document.querySelector<HTMLElement>('.app-shell')
    const background = appShell ? Array.from(appShell.children).filter(element => !element.classList.contains('modal-backdrop')) : []
    const previousActive = document.activeElement as HTMLElement | null
    const focusable = () => Array.from(dialog.querySelectorAll<HTMLElement>('button, input, textarea, select, [tabindex]:not([tabindex="-1"])')).filter(element => !element.hasAttribute('disabled'))
    background.forEach(element => element.setAttribute('inert', ''))
    focusable()[0]?.focus()
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        setCreateOpen(false)
        return
      }
      if (event.key !== 'Tab') return
      const elements = focusable()
      if (!elements.length) return
      const first = elements[0]
      const last = elements[elements.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      background.forEach(element => element.removeAttribute('inert'))
      previousActive?.focus()
    }
  }, [createOpen])

  const pageLabel = navGroups.flatMap(group => group.items).find(item => item.id === activePage)?.label ?? 'Collections'
  const visibleCollections = useMemo(() => collections.filter(item => {
    const matchesSearch = `${item.title} ${item.client}`.toLowerCase().includes(search.toLowerCase())
    const matchesFilter = filter === 'All collections' || item.status === filter
    return matchesSearch && matchesFilter
  }), [collections, search, filter])

  function notify(message: string) {
    setToast(message)
    window.setTimeout(() => setToast(''), 2600)
  }

  function createCollection(event: React.FormEvent) {
    event.preventDefault()
    if (!collectionTitle.trim()) return
    setCollections(current => [{
      id: Date.now(), title: collectionTitle.trim(), client: clientName.trim() || 'New client', date: 'JUST NOW',
      count: 0, cover: 'photo-1492691527719-9d1e07e534b4', status: 'Draft', color: 'sand',
    }, ...current])
    setCreateOpen(false)
    setCollectionTitle('')
    setClientName('')
    notify('Collection created. Add your first photos.')
  }

  function handleUpload(files: FileList | null) {
    if (!files?.length) return
    const rejected = Array.from(files).filter(file => file.size > 5 * 1024 * 1024).length
    if (rejected) notify(`${rejected} file${rejected > 1 ? 's' : ''} exceeded 5 MB limit`)
    else notify(`${files.length} photo${files.length > 1 ? 's' : ''} ready to upload`)
  }

  function togglePhoto(index: number) {
    setSelectedPhotos(current => current.includes(index) ? current.filter(item => item !== index) : [...current, index])
  }

  const sidebar = <aside className={cn('sidebar', mobileOpen && 'sidebar-open')}>
    <div className="brand"><div className="brand-mark"><Aperture size={20} strokeWidth={1.7} /></div><span className="display">framefolk</span><button className="collapse-button" aria-label="Close menu" onClick={() => setMobileOpen(false)}><X size={17} /></button></div>
    <button className="workspace-switch"><div className="workspace-avatar">A</div><div className="workspace-copy"><strong>Aruna Studio</strong><span>Creator workspace</span></div><ChevronDown size={15} className="workspace-chevron" /></button>
    <div className="sidebar-scroll">
      {navGroups.map(group => <div className="nav-group" key={group.label}>
        <div className="nav-label">{group.label}</div>
        {group.items.map(item => {
          const Icon = item.icon
          return <button key={item.id} className={cn('nav-item', activePage === item.id && 'nav-active')} onClick={() => { setActivePage(item.id); setMobileOpen(false) }}><Icon size={17} strokeWidth={1.8} /><span>{item.label}</span>{'badge' in item && <span className="nav-badge">{item.badge}</span>}</button>
        })}
      </div>)}
    </div>
    <div className="sidebar-bottom">
      <div className="storage-card"><div className="storage-top"><span>Storage used</span><span>2.4 / 10 GB</span></div><div className="storage-track"><div className="storage-value" /></div><div className="storage-caption"><Cloud size={13} /> Google Drive connected</div></div>
      <button className="help-button" onClick={() => notify('Help center is coming soon')}><CircleHelp size={17} /><span>Help & support</span><ArrowUpRight size={14} /></button>
      <div className="profile"><div className="profile-avatar">AR</div><div className="profile-copy"><strong>Adinda Rahma</strong><span>Studio plan</span></div><button className="icon-button profile-menu" aria-label="Profile menu"><MoreHorizontal size={19} /></button></div>
    </div>
  </aside>

  return <div className="app-shell">
    {mobileOpen && <button className="mobile-scrim" aria-label="Close menu" onClick={() => setMobileOpen(false)} />}
    {sidebar}
    <main className="main-area">
      <header className="topbar">
        <button className="mobile-menu" aria-label="Open menu" onClick={() => setMobileOpen(true)}><Menu size={20} /></button>
        <div className="breadcrumbs"><span>Workspace</span><ChevronRight size={14} /><strong>{pageLabel}</strong></div>
        <div className="topbar-right"><button className="icon-button top-search" onClick={() => document.getElementById('collection-search')?.focus()} aria-label="Search"><Search size={18} /></button><button className="icon-button notification-button" aria-label="Notifications" onClick={() => notify('You are all caught up')}><Bell size={18} /><i /></button><div className="topbar-divider" /><button className="view-site" onClick={() => notify('Your homepage preview is opening')}><ExternalLink size={14} /> View site</button></div>
      </header>

      {activePage === 'collections' && <section className="page-content animate-in">
        <div className="page-heading"><div><div className="eyebrow">ARUNA STUDIO / 2024</div><h1 className="display">Collections</h1><p className="heading-copy">A quiet home for every story you capture.</p></div><Button ref={createButtonRef} onClick={() => setCreateOpen(true)}><Plus size={17} /> Create collection</Button></div>
        <div className="welcome-banner"><img src={imageUrl('photo-1470252649378-9c29740c9fa8', 1400)} alt="Soft morning landscape" /><div className="banner-overlay" /><div className="banner-content"><span className="banner-kicker">SEASON OF STORIES · 2024</span><h2 className="display">A studio for the<br />in-between moments.</h2><p>Shape a gallery your clients will want to return to.</p></div><div className="banner-edition">VOL. 04</div></div>
        <div className="stats-row"><div className="stat-card"><div className="stat-index">01</div><div><span className="stat-label">Active collections</span><strong>{collections.length.toString().padStart(2, '0')} <small>of 30</small></strong></div><div className="stat-trend"><span>↗</span> 2 this month</div></div><div className="stat-card"><div className="stat-index">02</div><div><span className="stat-label">Photos delivered</span><strong>1,248 <small>photos</small></strong></div><div className="stat-trend">Across all galleries</div></div><div className="stat-card"><div className="stat-index">03</div><div><span className="stat-label">Client views</span><strong>3,842 <small>views</small></strong></div><div className="stat-trend"><span>↗</span> 18% this week</div></div></div>
        <div className="section-heading"><div><h2 className="display">Your collections <span className="count-pill">{collections.length}</span></h2><p>All your client galleries in one place.</p></div><button className="text-link" onClick={() => notify('Showing all collections')}>View analytics <ArrowRight size={14} /></button></div>
        <div className="toolbar"><div className="search-wrap"><Search size={16} /><input id="collection-search" placeholder="Search collections..." value={search} onChange={event => setSearch(event.target.value)} /><kbd>⌘ K</kbd></div><div className="toolbar-actions"><label className="select-wrap"><ListFilter size={15} /><select value={filter} onChange={event => setFilter(event.target.value)}><option>All collections</option><option>Published</option><option>Draft</option></select><ChevronDown size={14} /></label><button className="view-toggle active" aria-label="Grid view"><Grid2X2 size={16} /></button><button className="view-toggle" aria-label="List view" onClick={() => notify('List view is coming soon')}><Menu size={17} /></button></div></div>
        {visibleCollections.length ? <div className="collection-grid">{visibleCollections.map(item => <article className="collection-card" key={item.id}><div className="card-image-wrap"><img className="collection-image" src={imageUrl(item.cover)} alt={item.title} /><div className="image-shade" /><span className={cn('status-tag', item.status === 'Draft' && 'status-draft')}><i />{item.status}</span><button className="card-more" aria-label={`More options for ${item.title}`} onClick={() => notify(`${item.title} options`)}><Ellipsis size={19} /></button><div className="image-bottom"><span><ImagePlus size={13} /> {item.count} photos</span><span><Clock3 size={12} /> {item.date}</span></div></div><div className="card-body"><div><h3>{item.title}</h3><p>{item.client}</p></div><button className="card-arrow" aria-label={`Open ${item.title}`} onClick={() => notify(`Opening ${item.title}`)}><ArrowUpRight size={16} /></button></div></article>)}</div> : <div className="empty-state"><FolderOpen size={28} /><strong>No collections found</strong><span>Try another search or filter.</span></div>}
        <div className="bottom-note"><div className="note-icon"><FolderHeart size={16} /></div><div><strong>Make room for your next story</strong><span>Your Pro plan includes up to 30 active collections.</span></div><button onClick={() => setActivePage('billing')}>Explore plans <ArrowRight size={14} /></button></div>
      </section>}

      {activePage === 'overview' && <section className="page-content animate-in"><div className="page-heading overview-heading"><div><div className="eyebrow">MONDAY / 28 OCTOBER 2024</div><h1 className="display">Good morning, Adinda</h1><p className="heading-copy">Your studio is in motion. Here is where to pick up.</p></div><div className="overview-actions"><Button variant="outline" onClick={() => notify('Homepage preview is opening')}><ExternalLink size={15} /> View homepage</Button><Button ref={createButtonRef} onClick={() => setCreateOpen(true)}><Plus size={17} /> Create collection</Button></div></div><div className="overview-hero"><div className="overview-hero-copy"><span className="banner-kicker">STUDIO NOTE / 04</span><h2 className="display">Make space for<br />the next story.</h2><p>Six collections are live. Your next gallery can start here.</p><div className="overview-hero-actions"><Button onClick={() => setActivePage('collections')}>Open collections <ArrowRight size={15} /></Button><button className="overview-text-action" onClick={() => setActivePage('library')}>Browse library <ArrowUpRight size={14} /></button></div></div><img src={imageUrl('photo-1519741497674-611481863552', 800)} alt="Couple celebrating" /><div className="overview-hero-index">ARUNA STUDIO<br /><span>FIELD NOTES</span></div></div><div className="stats-row overview-stats"><div className="stat-card"><div className="stat-icon stat-icon-olive"><FolderOpen size={17} /></div><div><span className="stat-label">Active collections</span><strong>06 <small>of 30</small></strong></div><div className="stat-trend">+2 this month</div></div><div className="stat-card"><div className="stat-icon stat-icon-peach"><ImagePlus size={17} /></div><div><span className="stat-label">Photos delivered</span><strong>1,248</strong></div><div className="stat-trend">Across all galleries</div></div><div className="stat-card"><div className="stat-icon stat-icon-blue"><Users size={17} /></div><div><span className="stat-label">Client views</span><strong>3,842</strong></div><div className="stat-trend"><span>↗</span> 18% this week</div></div></div><div className="section-heading"><div><h2 className="display">Recently updated</h2><p>Your latest client galleries.</p></div><button className="text-link" onClick={() => setActivePage('collections')}>All collections <ArrowRight size={14} /></button></div><div className="recent-grid">{collections.slice(0, 3).map(item => <article className="recent-card" key={item.id} onClick={() => notify(`Opening ${item.title}`)}><img src={imageUrl(item.cover, 480)} alt={item.title} /><div><span>{item.date}</span><h3>{item.title}</h3><p>{item.client} · {item.count} photos</p></div><ArrowUpRight size={16} /></article>)}</div></section>}

      {activePage === 'library' && <section className="page-content animate-in"><div className="page-heading"><div><div className="eyebrow">ALL YOUR IMAGES</div><h1 className="display">Library</h1><p className="heading-copy">Every frame, ready when you need it.</p></div><Button onClick={() => fileRef.current?.click()}><Upload size={16} /> Upload photos</Button></div><div className="library-summary"><div className="library-summary-icon"><HardDrive size={18} /></div><div><strong>1,248 photos</strong><span>Across {collections.length} collections · 2.4 GB used</span></div><button onClick={() => setActivePage('settings')}>Manage storage <ArrowRight size={14} /></button></div><div className="toolbar"><div className="search-wrap"><Search size={16} /><input placeholder="Search your library..." value={search} onChange={event => setSearch(event.target.value)} /><kbd>⌘ K</kbd></div><div className="toolbar-actions"><label className="select-wrap"><SlidersHorizontal size={15} /><select><option>All collections</option>{collections.map(item => <option key={item.id}>{item.title}</option>)}</select><ChevronDown size={14} /></label><button className="view-toggle active"><Grid2X2 size={16} /></button><button className="view-toggle"><Menu size={17} /></button></div></div><div className="photo-grid">{photos.filter(photo => photo[1].toLowerCase().includes(search.toLowerCase())).map((photo, index) => <button className={cn('photo-tile', selectedPhotos.includes(index) && 'photo-selected')} key={`${photo[0]}-${index}`} onClick={() => togglePhoto(index)}><img src={imageUrl(photo[0], 480)} alt={photo[1]} /><span className="photo-check">{selectedPhotos.includes(index) && <Check size={14} />}</span><div className="photo-hover"><span>{photo[1]}</span><small>{photo[2]}</small></div></button>)}</div>{selectedPhotos.length > 0 && <div className="selection-bar"><span>{selectedPhotos.length} selected</span><button onClick={() => notify('Download prepared')}><ArrowDownToLine size={15} /> Download</button><button onClick={() => { setSelectedPhotos([]); notify('Removed from starred') }}><Star size={15} /> Star</button><button onClick={() => setSelectedPhotos([])}><X size={15} /> Clear</button></div>}</section>}

      {activePage === 'starred' && <section className="page-content animate-in"><div className="page-heading"><div><div className="eyebrow">THE ONES YOU LOVE</div><h1 className="display">Starred</h1><p className="heading-copy">Your favorite frames, all together.</p></div><Button variant="outline" onClick={() => setActivePage('library')}><Grid2X2 size={16} /> Browse library</Button></div><div className="photo-grid starred-grid">{photos.slice(0, 8).map((photo, index) => <button className="photo-tile" key={photo[0]} onClick={() => notify(`${photo[1]} · ${photo[2]}`)}><img src={imageUrl(photo[0], 480)} alt={photo[1]} /><span className="star-indicator"><Star size={14} fill="currentColor" /></span><div className="photo-hover"><span>{photo[1]}</span><small>{photo[2]}</small></div></button>)}</div></section>}

      {activePage === 'billing' && <section className="page-content animate-in"><div className="page-heading"><div><div className="eyebrow">YOUR MEMBERSHIP</div><h1 className="display">Billing</h1><p className="heading-copy">A little more room for the work you love.</p></div><Button variant="outline" onClick={() => notify('Invoice history opened')}><ArrowDownToLine size={15} /> Invoice history</Button></div><div className="billing-current"><div className="current-plan-icon"><CreditIcon size={20} /></div><div className="current-plan-copy"><span>YOUR CURRENT PLAN</span><h2 className="display">Pro <span>Active</span></h2><p>Your plan renews on November 28, 2024</p></div><div className="current-plan-price"><strong>Rp99.000</strong><span>/ month</span></div><button className="icon-button"><Ellipsis size={19} /></button></div><div className="billing-usage"><div className="usage-heading"><div><strong>Plan usage</strong><span>Resets on your renewal date</span></div><button onClick={() => setActivePage('settings')}>View storage <ArrowRight size={14} /></button></div><div className="usage-item"><div><span>Active collections</span><strong>{collections.length} <small>/ 30</small></strong></div><div className="usage-track"><i style={{ width: `${collections.length / 30 * 100}%` }} /></div></div><div className="usage-item"><div><span>Storage used</span><strong>2.4 GB <small>/ 10 GB</small></strong></div><div className="usage-track"><i style={{ width: '24%' }} /></div></div></div><div className="plans-title"><h2 className="display">Find your fit</h2><span>Simple plans, made for every season of your work.</span></div><div className="plan-grid">{[{ name: 'Basic', price: '49.000', desc: 'A lovely start for getting your work out there.', galleries: '10 active collections' }, { name: 'Pro', price: '99.000', desc: 'Room to grow your studio and your stories.', galleries: '30 active collections', popular: true }, { name: 'Studio', price: '199.000', desc: 'For the busy studios with plenty to share.', galleries: '100 active collections' }].map(plan => <div className={cn('plan-card', plan.popular && 'plan-popular')} key={plan.name}>{plan.popular && <span className="popular-tag">MOST LOVED</span>}<h3 className="display">{plan.name}</h3><p>{plan.desc}</p><div className="plan-price"><span>Rp</span><strong>{plan.price}</strong><small>/ month</small></div><div className="plan-feature"><Check size={15} /> {plan.galleries}</div><div className="plan-feature"><Check size={15} /> Google Drive storage</div><div className="plan-feature"><Check size={15} /> PIN-protected galleries</div><Button variant={plan.popular ? 'primary' : 'outline'} className="plan-action" onClick={() => notify(plan.popular ? 'You are already on Pro' : `${plan.name} plan selected`)}>{plan.popular ? 'Current plan' : `Choose ${plan.name}`} {plan.popular ? <Check size={15} /> : <ArrowRight size={15} />}</Button></div>)}</div><div className="billing-footnote">Save 10% with 3 months or 20% with 6 months. <button onClick={() => notify('Contact support for billing questions')}>Need a hand? <ArrowUpRight size={13} /></button></div></section>}

      {activePage === 'homepage' && <section className="page-content animate-in"><div className="page-heading"><div><div className="eyebrow">YOUR LITTLE CORNER OF THE INTERNET</div><h1 className="display">Homepage</h1><p className="heading-copy">Make it feel like you, from the very first hello.</p></div><Button onClick={() => notify('Homepage changes published')}><Check size={16} /> Publish changes</Button></div><div className="homepage-layout"><div className="settings-card homepage-settings"><div className="settings-card-heading"><div><h2 className="display">Your public profile</h2><p>A welcoming place for people to find your work.</p></div><span className="published-pill"><i /> LIVE</span></div><label className="field-label">Studio name<input defaultValue="Aruna Studio" /></label><label className="field-label">A little about you<textarea defaultValue="Stories, softly told. Wedding and portrait photography across Bali and beyond." rows={4} /></label><label className="field-label">Your public link<div className="url-field"><Link2 size={15} /><span>framefolk.studio/</span><input defaultValue="arunastudio" /><button onClick={() => notify('Link copied to clipboard')}><Copy size={14} /></button></div></label><div className="settings-divider" /><div className="switch-row"><div><strong>Show client galleries</strong><span>Let visitors browse your published work.</span></div><button className="toggle-switch on" aria-label="Toggle client galleries"><i /></button></div></div><div className="homepage-preview"><div className="preview-top"><span>LIVE PREVIEW</span><button onClick={() => notify('Opening preview')}><ArrowUpRight size={14} /></button></div><div className="preview-site"><img src={imageUrl('photo-1519741497674-611481863552', 640)} alt="Studio homepage cover" /><div className="preview-site-shade" /><div className="preview-site-copy"><div className="preview-logo">A</div><span>ARUNA STUDIO</span><h3 className="display">Stories,<br />softly told.</h3><p>Wedding & portrait photography · Bali</p></div></div><div className="preview-caption"><span>framefolk.studio/arunastudio</span><ExternalLink size={13} /></div></div></div></section>}

      {activePage === 'settings' && <section className="page-content animate-in"><div className="page-heading"><div><div className="eyebrow">MAKE YOURSELF AT HOME</div><h1 className="display">Settings</h1><p className="heading-copy">Your space, your way.</p></div><Button onClick={() => notify('Settings saved')}><Check size={16} /> Save changes</Button></div><div className="settings-layout"><div className="settings-menu"><button className="selected"><Users size={16} /> Profile</button><button onClick={() => notify('Branding settings selected')}><Aperture size={16} /> Branding</button><button onClick={() => setActivePage('settings')}><HardDrive size={16} /> Storage</button><button onClick={() => notify('Security settings selected')}><ShieldCheck size={16} /> Security</button><button onClick={() => notify('Notification settings selected')}><Bell size={16} /> Notifications</button></div><div className="settings-main"><div className="settings-card"><div className="settings-card-heading"><div><h2 className="display">Your profile</h2><p>The details your clients see when they visit.</p></div></div><div className="avatar-edit"><div className="large-avatar">AR</div><div><strong>Profile photo</strong><span>A little face to go with your name.</span><button onClick={() => notify('Photo picker opened')}>Change photo</button></div></div><label className="field-label">Your name<input defaultValue="Adinda Rahma" /></label><label className="field-label">Email address<input defaultValue="hello@arunastudio.com" /></label><label className="field-label">Studio name<input defaultValue="Aruna Studio" /></label><label className="field-label">About you<textarea defaultValue="Photographer drawn to the quiet, beautiful in-between moments." rows={3} /></label></div><div className="settings-card drive-card"><div className="settings-card-heading"><div><h2 className="display">Google Drive</h2><p>Your photos live safely in your own Drive.</p></div><span className={cn('drive-connected', !connected && 'drive-disconnected')}><i /> {connected ? 'Connected' : 'Disconnected'}</span></div><div className="drive-account"><div className="drive-logo"><Cloud size={19} /></div><div><strong>{connected ? 'adinda.rahma@gmail.com' : 'No account connected'}</strong><span>{connected ? 'Google Drive · 2.4 GB used' : 'Connect a Google account to store photos'}</span></div>{connected ? <button onClick={() => { setConnected(false); notify('Google Drive disconnected') }}>Disconnect</button> : <Button variant="outline" onClick={() => { setConnected(true); notify('Google Drive connected') }}>Connect Drive</Button>}</div><div className="drive-info"><ShieldCheck size={15} /><span>Your photos stay in your Drive. We only access the folder you choose.</span></div></div></div></div></section>}

      <footer className="app-footer"><span>Made for the moments that matter.</span><span>FRAMEFOLK © 2024</span></footer>
    </main>

    <input ref={fileRef} type="file" accept="image/*" multiple hidden onChange={event => handleUpload(event.target.files)} />
    {createOpen && <div className="modal-backdrop" onMouseDown={event => { if (event.target === event.currentTarget) setCreateOpen(false) }}><form ref={dialogRef} className="create-modal animate-in" role="dialog" aria-modal="true" aria-labelledby="create-collection-title" aria-describedby="create-collection-description" onSubmit={createCollection}><div className="modal-top"><div className="modal-icon"><FolderHeart size={20} /></div><button type="button" className="icon-button" onClick={() => setCreateOpen(false)} aria-label="Close"><X size={19} /></button></div><div className="modal-heading"><div className="eyebrow">A NEW STORY BEGINS</div><h2 id="create-collection-title" className="display">Create a collection</h2><p id="create-collection-description">Give this gallery a name your client will remember.</p></div><label className="field-label">Collection name<input autoFocus placeholder="e.g. The Rahmans Wedding" value={collectionTitle} onChange={event => setCollectionTitle(event.target.value)} required /></label><label className="field-label">Client name <span className="optional-label">OPTIONAL</span><input placeholder="e.g. Aisha & Reza" value={clientName} onChange={event => setClientName(event.target.value)} /></label><div className="modal-settings"><div className="pin-setting-icon"><LockKeyhole size={16} /></div><div><strong>Protect with a PIN</strong><span>Only guests with your PIN can view.</span></div><button type="button" className={cn('toggle-switch', pinEnabled && 'on')} aria-label="Toggle PIN" onClick={() => setPinEnabled(!pinEnabled)}><i /></button></div><div className="modal-actions"><Button type="button" variant="outline" onClick={() => setCreateOpen(false)}>Cancel</Button><Button type="submit"><Plus size={16} /> Create collection</Button></div></form></div>}
    <div className="sr-only" role="status" aria-live="polite" aria-atomic="true">{toast}</div>
    {toast && <div className="toast"><div aria-hidden="true"><Check size={15} /></div><span>{toast}</span><button aria-label="Dismiss notification" onClick={() => setToast('')}><X size={15} /></button></div>}
  </div>
}

export default App
