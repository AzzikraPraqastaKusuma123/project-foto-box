'use client';

import { useState } from 'react';
import styles from './admin.module.css';

type Tab = 'overview' | 'frames' | 'transactions' | 'settings';

const DAILY = [45, 62, 38, 74, 91, 55, 80];
const DAYS = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];

const FRAMES = [
    { id: 1, name: 'Polaroid White', emoji: '🤍', bg: 'linear-gradient(135deg,#f8f8f8,#e8e8e8)', status: true, sessions: 318 },
    { id: 2, name: 'Neon Night', emoji: '💜', bg: 'linear-gradient(135deg,#0f0019,#3d0066)', status: true, sessions: 224 },
    { id: 3, name: 'Vintage Film', emoji: '🎞️', bg: 'linear-gradient(135deg,#78350f,#451a03)', status: true, sessions: 197 },
    { id: 4, name: 'Pastel Dream', emoji: '🌸', bg: 'linear-gradient(135deg,#fce7f3,#dbeafe)', status: false, sessions: 89 },
    { id: 5, name: 'Minimal Ink', emoji: '🖤', bg: 'linear-gradient(135deg,#111318,#1e2330)', status: true, sessions: 142 },
    { id: 6, name: 'Summer Wave', emoji: '🌊', bg: 'linear-gradient(135deg,#38bdf8,#0ea5e9)', status: false, sessions: 43 },
];

const TRX = [
    { id: '#A-0912', time: '10 mnt lalu', frame: 'Neon Night', type: 'Cetak Fisik', amount: 'Rp 15.000', ok: true, pending: false },
    { id: '#A-0911', time: '25 mnt lalu', frame: 'Polaroid White', type: 'Digital', amount: 'Rp 10.000', ok: true, pending: false },
    { id: '#A-0910', time: '1 jam lalu', frame: 'Vintage Film', type: 'Cetak + Digital', amount: 'Rp 20.000', ok: true, pending: false },
    { id: '#A-0909', time: '2 jam lalu', frame: 'Pastel Dream', type: 'Cetak Fisik', amount: 'Rp 15.000', ok: false, pending: true },
    { id: '#A-0908', time: '3 jam lalu', frame: 'Minimal Ink', type: 'Cetak Fisik', amount: 'Rp 15.000', ok: true, pending: false },
    { id: '#A-0907', time: '5 jam lalu', frame: 'Summer Wave', type: 'Digital', amount: 'Rp 10.000', ok: false, pending: false },
];

const STATS = [
    { label: 'Hari Ini', value: 'Rp 450.000', sub: '+30 sesi hari ini', icon: '💰', color: 'var(--brand)' },
    { label: 'Minggu Ini', value: 'Rp 2.100.000', sub: '140 sesi', icon: '📈', color: 'var(--teal)' },
    { label: 'Bulan Ini', value: 'Rp 8.500.000', sub: '566 sesi', icon: '📅', color: 'var(--purple)' },
    { label: 'Total Semua Waktu', value: 'Rp 15.200.000', sub: '1.013 pengguna', icon: '🏆', color: 'var(--blue)' },
];

const maxBar = Math.max(...DAILY);

export default function AdminDashboard() {
    const [tab, setTab] = useState<Tab>('overview');
    const [priceA, setPriceA] = useState(15000);
    const [priceB, setPriceB] = useState(20000);
    const [priceC, setPriceC] = useState(10000);
    const [saved, setSaved] = useState(false);

    const save = () => { setSaved(true); setTimeout(() => setSaved(false), 2500); };

    const NAV = [
        { id: 'overview', icon: <ChartIcon />, label: 'Overview' },
        { id: 'frames', icon: <LayersIcon />, label: 'Kelola Frame' },
        { id: 'transactions', icon: <CreditCardIcon />, label: 'Transaksi' },
        { id: 'settings', icon: <SettingsIcon />, label: 'Pengaturan' },
    ] as const;

    return (
        <>
            <div className="blob blob-1" />
            <div className="blob blob-2" />

            <div className={`z-rel ${styles.layout}`}>
                {/* ── SIDEBAR ── */}
                <aside className={styles.sidebar}>
                    <div className={styles.brand}>
                        <div className={styles.brandMark}>F</div>
                        <div className={styles.brandText}>
                            <span className={styles.brandName}>FotoBox</span>
                            <span className={styles.brandTag}>Admin Panel</span>
                        </div>
                    </div>

                    <div className={styles.navSection}>
                        <span className={styles.navSectionLabel}>Menu</span>
                        {NAV.map(n => (
                            <button
                                key={n.id}
                                className={`${styles.navItem} ${tab === n.id ? styles.navActive : ''}`}
                                onClick={() => setTab(n.id)}
                            >
                                <span className={styles.navIcon}>{n.icon}</span>
                                {n.label}
                                {tab === n.id && <span className={styles.navPip} />}
                            </button>
                        ))}
                    </div>

                    <div className={styles.sidebarFooter}>
                        <div className={styles.userCard}>
                            <div className={styles.userAvatar}>A</div>
                            <div>
                                <div className={styles.userName}>Admin</div>
                                <div className={styles.userEmail}>admin@fotobox.id</div>
                            </div>
                        </div>
                    </div>
                </aside>

                {/* ── MAIN ── */}
                <div className={styles.mainArea}>
                    {/* Topbar */}
                    <div className={styles.topbar}>
                        <div className={styles.topbarLeft}>
                            <h2>
                                {tab === 'overview' && 'Dashboard Overview'}
                                {tab === 'frames' && 'Kelola Frame'}
                                {tab === 'transactions' && 'Riwayat Transaksi'}
                                {tab === 'settings' && 'Pengaturan'}
                            </h2>
                            <span className={styles.topbarSub}>Rabu, 5 Maret 2026 · 15.27 WIB</span>
                        </div>
                        <div className={styles.topbarRight}>
                            <a href="/" target="_blank" className="btn btn-ghost btn-sm">
                                <MonitorIcon /> Lihat Kiosk
                            </a>
                        </div>
                    </div>

                    {/* Content */}
                    <div className={styles.content}>

                        {/* ══ OVERVIEW ══ */}
                        {tab === 'overview' && (
                            <div className="animate-up">
                                {/* Stat cards */}
                                <div className={styles.statRow}>
                                    {STATS.map((s, i) => (
                                        <div key={i} className={`${styles.statCard} d-${i + 1} animate-up`}>
                                            <div className={styles.statAccentBar} style={{ background: s.color }} />
                                            <div className={styles.statTop}>
                                                <span className={styles.statLabel}>{s.label}</span>
                                                <div className={styles.statIconWrap} style={{ background: s.color + '18' }}>
                                                    <span style={{ fontSize: '1rem' }}>{s.icon}</span>
                                                </div>
                                            </div>
                                            <div className={styles.statVal}>{s.value}</div>
                                            <div className={styles.statSub}>
                                                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><polyline points="18 15 12 9 6 15" /></svg>
                                                {s.sub}
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                {/* Chart row */}
                                <div className={styles.twoCol}>
                                    <div className={styles.panelCard}>
                                        <div className={styles.panelTitle}>Sesi per Hari · Minggu Ini</div>
                                        <div className={styles.barChart}>
                                            {DAILY.map((v, i) => (
                                                <div key={i} className={styles.barCol}>
                                                    <span className={styles.barNum}>{v}</span>
                                                    <div className={styles.barTrack}>
                                                        <div className={styles.barFill} style={{ height: `${(v / maxBar) * 100}%` }} />
                                                    </div>
                                                    <span className={styles.barDay}>{DAYS[i]}</span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                    <div className={styles.panelCard}>
                                        <div className={styles.panelTitle}>Frame Terpopuler</div>
                                        {FRAMES.filter(f => f.status).slice(0, 4).map((f, i) => (
                                            <div key={f.id} className={styles.rankRow}>
                                                <span className={styles.rankNum}>{i + 1}</span>
                                                <span className={styles.rankEmoji}>{f.emoji}</span>
                                                <span className={styles.rankName}>{f.name}</span>
                                                <span className={styles.rankCount}>{f.sessions} sesi</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                {/* Recent transactions */}
                                <div className={styles.tableCard}>
                                    <div className={styles.tableHeader}>
                                        <span className="t-h3">Transaksi Terbaru</span>
                                        <button className="btn btn-ghost btn-sm" onClick={() => setTab('transactions')}>
                                            Lihat Semua →
                                        </button>
                                    </div>
                                    <table className="table" style={{ padding: '0 8px' }}>
                                        <thead>
                                            <tr>
                                                <th>ID</th><th>Waktu</th><th>Frame</th><th>Paket</th><th>Nominal</th><th>Status</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {TRX.slice(0, 4).map(t => (
                                                <tr key={t.id}>
                                                    <td className="t-mono" style={{ color: 'var(--brand)', fontWeight: 700 }}>{t.id}</td>
                                                    <td className="t-muted t-small">{t.time}</td>
                                                    <td style={{ fontWeight: 500 }}>{t.frame}</td>
                                                    <td className="t-small">{t.type}</td>
                                                    <td style={{ fontWeight: 700 }}>{t.amount}</td>
                                                    <td>
                                                        <span className={`badge ${t.ok ? 'badge-green' : t.pending ? 'badge-yellow' : 'badge-red'}`}>
                                                            {t.ok ? '✓ Sukses' : t.pending ? '⏳ Pending' : '✗ Gagal'}
                                                        </span>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        )}

                        {/* ══ FRAMES ══ */}
                        {tab === 'frames' && (
                            <div className="animate-up">
                                <div className={styles.framesToolbar}>
                                    <div>
                                        <div className="t-h3" style={{ marginBottom: 4 }}>Library Frame</div>
                                        <p className="t-small t-muted">Upload PNG transparan dari Canva untuk ditambahkan sebagai frame baru</p>
                                    </div>
                                    <label className="btn btn-brand btn-sm" style={{ cursor: 'pointer' }}>
                                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" /></svg>
                                        Upload Frame
                                        <input type="file" accept="image/png" style={{ display: 'none' }} />
                                    </label>
                                </div>

                                <div className={styles.framesGrid}>
                                    {FRAMES.map(f => (
                                        <div key={f.id} className={styles.frameRow}>
                                            <div className={styles.frameThumbAdmin} style={{ background: f.bg }}>
                                                <span>{f.emoji}</span>
                                            </div>
                                            <div className={styles.frameInfo}>
                                                <div className={styles.frameName}>{f.name}</div>
                                                <div className={styles.frameStat}>{f.sessions} sesi · {f.status ? 'Aktif' : 'Nonaktif'}</div>
                                            </div>
                                            <div className={styles.frameActions}>
                                                <span className={`badge ${f.status ? 'badge-green' : 'badge-gray'}`}>
                                                    {f.status ? '● Aktif' : '○ Off'}
                                                </span>
                                                <button className="btn btn-ghost btn-xs">Edit</button>
                                            </div>
                                        </div>
                                    ))}

                                    <label className={styles.uploadCard}>
                                        <div className={styles.uploadIconAdmin}>+</div>
                                        <span className="t-small" style={{ fontWeight: 600 }}>Upload Frame Baru</span>
                                        <span className="t-small t-muted">PNG transparan · Max 5 MB</span>
                                        <input type="file" accept="image/png" style={{ display: 'none' }} />
                                    </label>
                                </div>
                            </div>
                        )}

                        {/* ══ TRANSACTIONS ══ */}
                        {tab === 'transactions' && (
                            <div className="animate-up">
                                <div className={styles.filterBar} style={{ marginBottom: 16 }}>
                                    {['Semua', 'Hari Ini', 'Minggu Ini', 'Bulan Ini'].map((f, i) => (
                                        <button key={f} className={`btn btn-sm ${i === 0 ? 'btn-brand' : 'btn-ghost'}`}>{f}</button>
                                    ))}
                                    <div style={{ marginLeft: 'auto' }}>
                                        <input className="form-input" placeholder="🔍 Cari ID / Frame..." style={{ fontSize: '0.85rem', padding: '9px 14px' }} />
                                    </div>
                                </div>

                                <div className={styles.tableCard}>
                                    <table className="table">
                                        <thead>
                                            <tr>
                                                <th>ID Transaksi</th><th>Waktu</th><th>Frame</th><th>Paket</th><th>Nominal</th><th>Status</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {TRX.map(t => (
                                                <tr key={t.id}>
                                                    <td className="t-mono" style={{ color: 'var(--brand)', fontWeight: 700 }}>{t.id}</td>
                                                    <td className="t-muted t-small">{t.time}</td>
                                                    <td style={{ fontWeight: 500 }}>{t.frame}</td>
                                                    <td className="t-small">{t.type}</td>
                                                    <td style={{ fontWeight: 700 }}>{t.amount}</td>
                                                    <td>
                                                        <span className={`badge ${t.ok ? 'badge-green' : t.pending ? 'badge-yellow' : 'badge-red'}`}>
                                                            {t.ok ? '✓ Sukses' : t.pending ? '⏳ Pending' : '✗ Gagal'}
                                                        </span>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        )}

                        {/* ══ SETTINGS ══ */}
                        {tab === 'settings' && (
                            <div className={`animate-up ${styles.settingsGrid}`}>
                                <div className={styles.settingCard}>
                                    <div className={styles.settingTitle}>💰 Harga Per Sesi</div>
                                    <div className="form-field">
                                        <label className="form-label">Cetak Fisik (Rp)</label>
                                        <input type="number" className="form-input" value={priceA} onChange={e => setPriceA(+e.target.value)} />
                                    </div>
                                    <div className="form-field">
                                        <label className="form-label">Cetak + Digital (Rp)</label>
                                        <input type="number" className="form-input" value={priceB} onChange={e => setPriceB(+e.target.value)} />
                                    </div>
                                    <div className="form-field">
                                        <label className="form-label">Digital Saja (Rp)</label>
                                        <input type="number" className="form-input" value={priceC} onChange={e => setPriceC(+e.target.value)} />
                                    </div>
                                    <button className={`btn btn-block ${saved ? 'btn-teal' : 'btn-brand'}`} style={{ marginTop: 4 }} onClick={save}>
                                        {saved ? '✓ Tersimpan!' : 'Simpan Harga'}
                                    </button>
                                </div>

                                <div className={styles.settingCard}>
                                    <div className={styles.settingTitle}>🖨️ Pengaturan Printer</div>
                                    <div className="form-field">
                                        <label className="form-label">Model Printer</label>
                                        <select className="form-input">
                                            <option>Canon SELPHY CP1500</option>
                                            <option>DNP DS620</option>
                                            <option>Mitsubishi CP-D90DW</option>
                                        </select>
                                    </div>
                                    <div className="form-field">
                                        <label className="form-label">Ukuran Kertas</label>
                                        <select className="form-input">
                                            <option>4R (10×15cm) · Strip</option>
                                            <option>A6 (10×14.8cm)</option>
                                        </select>
                                    </div>
                                    <div className="form-field">
                                        <label className="form-label">Kualitas Cetak</label>
                                        <select className="form-input">
                                            <option>Best Quality (720 dpi)</option>
                                            <option>Standard (360 dpi)</option>
                                        </select>
                                    </div>
                                    <button className="btn btn-ghost btn-block" style={{ marginTop: 4 }}>🖨️ Test Print</button>
                                </div>

                                <div className={styles.settingCard}>
                                    <div className={styles.settingTitle}>📣 Layar Kiosk</div>
                                    <div className="form-field">
                                        <label className="form-label">Tagline Utama</label>
                                        <input type="text" className="form-input" defaultValue="Cetak kenangan indah mu bersama orang-orang terkasih." />
                                    </div>
                                    <div className="form-field">
                                        <label className="form-label">Reset Idle (detik)</label>
                                        <input type="number" className="form-input" defaultValue={180} />
                                    </div>
                                    <div className="form-field">
                                        <label className="form-label">Maks Ulang Foto</label>
                                        <input type="number" className="form-input" defaultValue={3} />
                                    </div>
                                    <button className="btn btn-brand btn-block" style={{ marginTop: 4 }}>Simpan</button>
                                </div>

                                <div className={styles.settingCard}>
                                    <div className={styles.settingTitle}>🔐 Keamanan Admin</div>
                                    <div className="form-field">
                                        <label className="form-label">Password Baru</label>
                                        <input type="password" className="form-input" placeholder="min 8 karakter" />
                                    </div>
                                    <div className="form-field">
                                        <label className="form-label">Konfirmasi Password</label>
                                        <input type="password" className="form-input" placeholder="ulangi password baru" />
                                    </div>
                                    <button className="btn btn-ghost btn-block" style={{ marginTop: 4 }}>Perbarui Password</button>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </>
    );
}

/* ── Inline SVG Icons ── */
const ChartIcon = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
        <line x1="18" y1="20" x2="18" y2="10" /><line x1="12" y1="20" x2="12" y2="4" /><line x1="6" y1="20" x2="6" y2="14" />
    </svg>
);
const LayersIcon = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
        <polygon points="12 2 2 7 12 12 22 7 12 2" /><polyline points="2 17 12 22 22 17" /><polyline points="2 12 12 17 22 12" />
    </svg>
);
const CreditCardIcon = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
        <rect x="1" y="4" width="22" height="16" rx="2" /><line x1="1" y1="10" x2="23" y2="10" />
    </svg>
);
const SettingsIcon = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
        <circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
    </svg>
);
const MonitorIcon = () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
        <rect x="2" y="3" width="20" height="14" rx="2" /><line x1="8" y1="21" x2="16" y2="21" /><line x1="12" y1="17" x2="12" y2="21" />
    </svg>
);
