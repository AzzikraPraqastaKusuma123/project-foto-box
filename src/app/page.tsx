'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import styles from './page.module.css';

type Screen = 'IDLE' | 'PAYMENT' | 'FRAME_SELECT' | 'PHOTO_SESSION' | 'REVIEW' | 'SHARE';

interface FrameMeta {
  id: string;
  name: string;
  tag: string;
  accent: string;
  bg: string;
  borderStyle: string;
}

const FRAMES: FrameMeta[] = [
  { id: 'polaroid', name: 'Polaroid White', tag: 'Classic', accent: '#1a1a1a', bg: 'linear-gradient(135deg,#fff 0%,#f0f0f0 100%)', borderStyle: '14px solid #fff' },
  { id: 'neon', name: 'Neon Night', tag: 'Trendy', accent: '#a855f7', bg: 'linear-gradient(135deg,#0f0019 0%,#1A0040 100%)', borderStyle: '3px solid rgba(168,85,247,0.8)' },
  { id: 'vintage', name: 'Vintage Film', tag: 'Retro', accent: '#92400e', bg: 'linear-gradient(135deg,#78350f 0%,#451a03 100%)', borderStyle: '5px solid #92400e' },
  { id: 'pastel', name: 'Pastel Dream', tag: 'Cute', accent: '#ec4899', bg: 'linear-gradient(135deg,#fce7f3 0%,#dbeafe 100%)', borderStyle: '3px solid #fbcfe8' },
  { id: 'minimal', name: 'Minimal Ink', tag: 'Modern', accent: '#111318', bg: 'linear-gradient(135deg,#111318 0%,#1e2330 100%)', borderStyle: '2px solid #374151' },
  { id: 'beach', name: 'Summer Wave', tag: 'Fresh', accent: '#0369a1', bg: 'linear-gradient(135deg,#38bdf8 0%,#0ea5e9 100%)', borderStyle: '3px solid #7dd3fc' },
];

const FILTERS = [
  { id: 'normal', name: 'Natural', icon: '◇', css: 'none' },
  { id: 'bw', name: 'Mono', icon: '◈', css: 'grayscale(100%) contrast(1.05)' },
  { id: 'warm', name: 'Warm', icon: '◉', css: 'sepia(50%) saturate(130%) brightness(1.03)' },
  { id: 'vivid', name: 'Vivid', icon: '◆', css: 'saturate(175%) contrast(1.07)' },
  { id: 'fade', name: 'Fade', icon: '◻', css: 'saturate(70%) brightness(1.08) contrast(0.9)' },
  { id: 'drama', name: 'Drama', icon: '▣', css: 'contrast(1.2) saturate(110%) brightness(0.95)' },
];

const PRICE = 'Rp 15.000';

export default function PhotoBoxKiosk() {
  const [screen, setScreen] = useState<Screen>('IDLE');
  const [frame, setFrame] = useState<FrameMeta>(FRAMES[0]);
  const [photos, setPhotos] = useState<string[]>([]);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [filter, setFilter] = useState('normal');
  const [isRunning, setIsRunning] = useState(false);
  const [payState, setPayState] = useState<'idle' | 'waiting' | 'done'>('idle');
  const [flash, setFlash] = useState(false);
  const [shotNum, setShotNum] = useState(0); // 0-based index of shot in progress

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearTimer = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
  };

  // ── Camera ──────────────────────────────────────────────────────
  const startCamera = useCallback(async () => {
    try {
      const s = await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 1280 }, height: { ideal: 720 }, facingMode: 'user' },
      });
      streamRef.current = s;
      if (videoRef.current) {
        videoRef.current.srcObject = s;
        await videoRef.current.play();
      }
    } catch { }
  }, []);

  const stopCamera = useCallback(() => {
    streamRef.current?.getTracks().forEach(t => t.stop());
    streamRef.current = null;
  }, []);

  useEffect(() => {
    if (screen === 'PHOTO_SESSION') startCamera();
    return () => { if (screen === 'PHOTO_SESSION') stopCamera(); };
  }, [screen, startCamera, stopCamera]);

  useEffect(() => () => { stopCamera(); clearTimer(); }, [stopCamera]);

  // ── Capture ─────────────────────────────────────────────────────
  const captureSnap = useCallback((): string => {
    const v = videoRef.current!;
    const c = canvasRef.current!;
    c.width = v.videoWidth || 1280;
    c.height = v.videoHeight || 720;
    const ctx = c.getContext('2d')!;
    ctx.save();
    ctx.translate(c.width, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(v, 0, 0, c.width, c.height);
    ctx.restore();
    return c.toDataURL('image/jpeg', 0.92);
  }, []);

  // ── Photo Sequence (3 shots) ─────────────────────────────────────
  const startSequence = useCallback(() => {
    if (isRunning) return;
    setIsRunning(true);
    setPhotos([]);
    setShotNum(0);

    let shot = 0;

    const runShot = () => {
      if (shot >= 3) {
        setIsRunning(false);
        setCountdown(null);
        // Wait a beat then go to review
        timerRef.current = setTimeout(() => setScreen('REVIEW'), 600);
        return;
      }

      setShotNum(shot);
      let t = 3;
      setCountdown(t);

      const tick = () => {
        t -= 1;
        if (t <= 0) {
          setCountdown(null);
          // Flash effect
          setFlash(true);
          setTimeout(() => setFlash(false), 250);
          const img = captureSnap();
          setPhotos(prev => [...prev, img]);
          shot += 1;
          timerRef.current = setTimeout(runShot, 1100);
        } else {
          setCountdown(t);
          timerRef.current = setTimeout(tick, 1000);
        }
      };

      timerRef.current = setTimeout(tick, 1000);
    };

    timerRef.current = setTimeout(runShot, 500);
  }, [isRunning, captureSnap]);

  // ── Payment sim ──────────────────────────────────────────────────
  const simulatePay = () => {
    setPayState('waiting');
    setTimeout(() => {
      setPayState('done');
      setTimeout(() => {
        setPayState('idle');
        setScreen('FRAME_SELECT');
      }, 1400);
    }, 1800);
  };

  const reset = () => {
    stopCamera(); clearTimer();
    setScreen('IDLE');
    setPhotos([]); setFilter('normal');
    setFrame(FRAMES[0]); setPayState('idle');
    setIsRunning(false); setCountdown(null);
  };

  const currentFilterCss = FILTERS.find(f => f.id === filter)?.css ?? 'none';
  const selectedFrameMeta = frame;

  // ── Download helper ──────────────────────────────────────────────
  const downloadStrip = () => {
    if (photos.length === 0) return;
    // For demo: download first photo
    const a = document.createElement('a');
    a.href = photos[0];
    a.download = 'fotobox-strip.jpg';
    a.click();
  };

  return (
    <>
      <div className="blob blob-1" />
      <div className="blob blob-2" />
      <div className="blob blob-3" />

      <div className={`z-rel ${styles.root}`}>

        {/* ════════════════════════════════
            IDLE SCREEN
        ════════════════════════════════ */}
        {screen === 'IDLE' && (
          <div className={`${styles.page} ${styles.idlePage} animate-zoom`}>
            <div className={styles.idleLeft}>
              <div className={styles.idleEyebrow}>
                <span className={styles.dot} /> Open · Rp 15.000 / sesi
              </div>

              <h1 className={`t-display ${styles.idleHeading}`}>
                Foto Box<br />
                <span className="t-brand">Premium</span>
              </h1>

              <p className={`t-body t-sub ${styles.idleDesc}`}>
                Studio foto strip di ujung jarimu. 3 jepret otomatis, <br />
                6 tema frame eksklusif, cetak fisik + digital instan.
              </p>

              <div className={styles.pills}>
                {['3-shot strip', '6 tema frame', 'Filter artistik', 'Download ke HP'].map(p => (
                  <span key={p} className={styles.pill}>{p}</span>
                ))}
              </div>

              <div className={styles.idleCta}>
                <button
                  className={`btn btn-brand btn-xl ${styles.mainCta}`}
                  onClick={() => setScreen('PAYMENT')}
                >
                  Mulai Sesi Foto
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M12 5l7 7-7 7" /></svg>
                </button>
                <a href="/admin" className="btn btn-ghost btn-sm">Admin →</a>
              </div>
            </div>

            <div className={styles.idleRight}>
              <div className={styles.stripMockWrap}>
                <div className={styles.stripMock}>
                  <div className={styles.stripMockHeader}>📸 FOTO BOX PREMIUM</div>
                  {[
                    'linear-gradient(135deg,#f0fdf4,#dcfce7)',
                    'linear-gradient(135deg,#eff6ff,#dbeafe)',
                    'linear-gradient(135deg,#fdf2f8,#fce7f3)',
                  ].map((bg, i) => (
                    <div key={i} className={styles.stripMockSlot} style={{ background: bg }}>
                      <span style={{ fontSize: '2rem' }}>{['😊', '🤩', '😘'][i]}</span>
                    </div>
                  ))}
                  <div className={styles.stripMockFooter}>{new Date().toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' })}</div>
                </div>

                {/* Decorative circles */}
                <div className={styles.deco1} />
                <div className={styles.deco2} />
              </div>
            </div>
          </div>
        )}

        {/* ════════════════════════════════
            PAYMENT SCREEN
        ════════════════════════════════ */}
        {screen === 'PAYMENT' && (
          <div className={`${styles.page} ${styles.modalPage} animate-zoom`}>
            <div className={`panel ${styles.payPanel}`}>
              {/* Header */}
              <div className={styles.payTop}>
                <button className={`btn btn-ghost btn-sm ${styles.backBtn}`} onClick={reset}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><path d="M19 12H5M12 5l-7 7 7 7" /></svg>
                  Kembali
                </button>
              </div>

              <div className={`t-label t-muted`} style={{ marginBottom: 8 }}>LANGKAH 1 DARI 3</div>
              <h2 className="t-h2" style={{ marginBottom: 4 }}>Scan & Bayar</h2>
              <p className="t-body t-sub" style={{ marginBottom: 28 }}>Satu sesi foto · <strong style={{ color: 'var(--ink)' }}>{PRICE}</strong></p>

              {/* QR Area */}
              <div className={`${styles.qrArea} ${payState === 'done' ? styles.qrAreaDone : ''}`}>
                {payState === 'done' ? (
                  <div className={styles.qrSuccess}>
                    <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12" /></svg>
                    <span>Pembayaran Berhasil!</span>
                  </div>
                ) : (
                  <>
                    <div className={`${styles.qrInner} ${payState === 'waiting' ? styles.qrWaiting : ''}`}>
                      <QrCode />
                    </div>
                    {payState === 'waiting' && (
                      <div className={styles.qrScanline} />
                    )}
                    <div className={styles.qrBrand}>QRIS</div>
                  </>
                )}
              </div>

              <p className={`t-small t-muted`} style={{ textAlign: 'center', marginBottom: 20 }}>
                {payState === 'idle' && 'Scan dengan GoPay · OVO · DANA · BCA Mobile'}
                {payState === 'waiting' && 'Memproses pembayaran...'}
                {payState === 'done' && 'Lanjut memilih frame favoritmu ✨'}
              </p>

              <div className={styles.orLine}><span>atau gunakan</span></div>

              <button
                className={`btn btn-ghost btn-block ${styles.demoPayBtn}`}
                onClick={simulatePay}
                disabled={payState !== 'idle'}
              >
                ⚡ Demo — Lewati Pembayaran
              </button>
            </div>
          </div>
        )}

        {/* ════════════════════════════════
            FRAME SELECT SCREEN
        ════════════════════════════════ */}
        {screen === 'FRAME_SELECT' && (
          <div className={`${styles.page} ${styles.frameSelectPage} animate-up`}>
            <div className={styles.fsHeader}>
              <div>
                <div className="t-label t-muted" style={{ marginBottom: 8 }}>LANGKAH 2 DARI 3</div>
                <h2 className="t-h2">Pilih tema frame kamu</h2>
                <p className="t-body t-sub" style={{ marginTop: 4 }}>Pilihan frame ini akan membingkai semua 3 foto-mu.</p>
              </div>
              <button className="btn btn-ghost btn-sm" onClick={() => setScreen('PAYMENT')}>← Kembali</button>
            </div>

            <div className={styles.fsGrid}>
              {FRAMES.map((f, i) => (
                <button
                  key={f.id}
                  className={`${styles.fsCard} animate-up d-${Math.min(i + 1, 6)}`}
                  data-active={frame.id === f.id}
                  onClick={() => setFrame(f)}
                >
                  <div className={styles.fsThumb} style={{ background: f.bg, boxShadow: frame.id === f.id ? `0 0 0 3px ${f.accent}, 0 8px 24px rgba(0,0,0,0.1)` : undefined }}>
                    <div className={styles.fsThumbInner} style={{ border: f.borderStyle }}>
                      <span style={{ fontSize: '1.8rem', opacity: 0.65 }}>◻</span>
                    </div>
                  </div>
                  <div className={styles.fsCardInfo}>
                    <span className={`badge badge-gray t-label`} style={{ fontSize: '0.65rem' }}>{f.tag}</span>
                    <span className={styles.fsCardName}>{f.name}</span>
                  </div>
                  {frame.id === f.id && (
                    <div className={styles.fsCheck} style={{ background: f.accent }}>
                      <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round"><polyline points="20 6 9 17 4 12" /></svg>
                    </div>
                  )}
                </button>
              ))}
            </div>

            <div className={styles.fsFooter}>
              <div className={styles.fsSelectedInfo}>
                <div className={styles.fsColorDot} style={{ background: selectedFrameMeta.accent }} />
                <span className="t-body"><strong>{selectedFrameMeta.name}</strong> dipilih</span>
              </div>
              <button className="btn btn-brand btn-lg" onClick={() => setScreen('PHOTO_SESSION')}>
                Lanjut ke Studio
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><path d="M5 12h14M12 5l7 7-7 7" /></svg>
              </button>
            </div>
          </div>
        )}

        {/* ════════════════════════════════
            PHOTO SESSION SCREEN
        ════════════════════════════════ */}
        {screen === 'PHOTO_SESSION' && (
          <div className={`${styles.page} ${styles.studioPage} animate-in`}>
            {/* LEFT — Camera + controls */}
            <div className={styles.studioMain}>
              <div className={styles.studioTopBar}>
                <div className={styles.studioMeta}>
                  <div className={styles.recDot} />
                  <span className="t-mono t-small">LIVE · {selectedFrameMeta.name}</span>
                </div>

                <div className={styles.shotIndicators}>
                  {[0, 1, 2].map(i => (
                    <div
                      key={i}
                      className={`${styles.shotPip} ${photos.length > i ? styles.shotPipDone : isRunning && shotNum === i ? styles.shotPipActive : ''}`}
                    >
                      {photos.length > i ? (
                        <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round"><polyline points="20 6 9 17 4 12" /></svg>
                      ) : (
                        i + 1
                      )}
                    </div>
                  ))}
                </div>

                <button className="btn btn-ghost btn-xs" onClick={() => { stopCamera(); setScreen('FRAME_SELECT'); }}>
                  ✕ Batal
                </button>
              </div>

              {/* Camera viewport */}
              <div className={styles.viewport}>
                <video ref={videoRef} autoPlay playsInline muted className={styles.video} />

                {/* Frame overlay */}
                <div className={styles.frameOverlay} style={{
                  boxShadow: `inset 0 0 0 ${frame.id === 'polaroid' ? '14px rgba(255,255,255,0.95)' :
                    frame.id === 'neon' ? '6px rgba(168,85,247,0.75)' :
                      frame.id === 'vintage' ? '8px rgba(146,64,14,0.7)' :
                        frame.id === 'pastel' ? '6px rgba(251,207,232,0.9)' :
                          frame.id === 'minimal' ? '4px rgba(17,19,24,0.85)' :
                            '6px rgba(125,211,252,0.8)'}`
                }}>
                  {frame.id === 'neon' && <div className={styles.neonGlow} />}
                  {frame.id === 'vintage' && <div className={styles.vintageMask} />}
                </div>

                {/* Flash */}
                {flash && <div className={styles.flashOverlay} />}

                {/* Countdown */}
                {countdown !== null && (
                  <div className={styles.countdown}>{countdown}</div>
                )}

                {/* Grid guide */}
                <div className={styles.gridGuide}>
                  <div /><div /><div /><div />
                </div>
              </div>

              <canvas ref={canvasRef} style={{ display: 'none' }} />

              {/* Control bar */}
              <div className={styles.controlBar}>
                {!isRunning && photos.length === 0 ? (
                  <button className={`btn btn-brand btn-xl btn-block ${styles.snapBtn}`} onClick={startSequence}>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="12" cy="12" r="3" /><path d="M2 12c0-5.523 4.477-10 10-10s10 4.477 10 10-4.477 10-10 10S2 17.523 2 12z" /></svg>
                    Mulai 3 Foto Sekarang!
                  </button>
                ) : isRunning ? (
                  <div className={styles.runningMsg}>
                    <div className={styles.spinner} />
                    Foto {Math.min(shotNum + 1, 3)} dari 3 — Bersiap!
                  </div>
                ) : photos.length === 3 ? (
                  <div className={styles.runningMsg}>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--teal)" strokeWidth="2.5" strokeLinecap="round"><polyline points="20 6 9 17 4 12" /></svg>
                    Semua foto diambil! Memuat preview...
                  </div>
                ) : null}
              </div>
            </div>

            {/* RIGHT — Live photo strip preview */}
            <div className={styles.studioSidebar}>
              <div className={styles.sidebarLabel}>
                <span className="t-label t-muted">PREVIEW STRIP</span>
              </div>

              <div className={styles.liveStrip} style={{
                background: frame.id === 'polaroid' ? '#fff' :
                  frame.id === 'neon' ? '#0f0019' :
                    frame.id === 'vintage' ? '#78350f' :
                      frame.id === 'pastel' ? '#fff0f6' :
                        frame.id === 'minimal' ? '#111318' :
                          '#0369a1',
                boxShadow: `0 20px 60px rgba(0,0,0,0.2), 0 0 0 1px ${frame.accent}22`
              }}>
                {/* Strip header */}
                <div className={styles.liveStripHeader} style={{
                  color: ['neon', 'vintage', 'minimal'].includes(frame.id) ? 'rgba(255,255,255,0.6)' : 'rgba(0,0,0,0.45)',
                  borderBottom: `1px solid ${['neon', 'vintage', 'minimal'].includes(frame.id) ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.08)'}`
                }}>
                  📸 FOTO BOX
                </div>

                {/* Slots */}
                {[0, 1, 2].map(i => (
                  <div
                    key={i}
                    className={`${styles.liveStripSlot} ${photos[i] ? styles.liveStripSlotFilled : ''} animate-in`}
                    style={{
                      background: photos[i] ? 'transparent' :
                        ['neon', 'vintage', 'minimal'].includes(frame.id) ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.05)',
                      border: `1px dashed ${photos[i] ? 'transparent' :
                        ['neon', 'vintage', 'minimal'].includes(frame.id) ? 'rgba(255,255,255,0.15)' : 'rgba(0,0,0,0.12)'}`
                    }}
                  >
                    {photos[i] ? (
                      <img
                        src={photos[i]}
                        alt={`Shot ${i + 1}`}
                        className={styles.livePhoto}
                        style={{ filter: currentFilterCss }}
                      />
                    ) : (
                      <div className={`${styles.slotPlaceholder} ${isRunning && shotNum === i ? styles.slotActive : ''}`}>
                        {isRunning && shotNum === i ? (
                          countdown !== null ? (
                            <span className={styles.slotCountdown}>{countdown}</span>
                          ) : (
                            <div className={styles.slotSpinner} />
                          )
                        ) : (
                          <span style={{ color: ['neon', 'vintage', 'minimal'].includes(frame.id) ? 'rgba(255,255,255,0.25)' : 'rgba(0,0,0,0.2)', fontSize: '1.5rem' }}>{i + 1}</span>
                        )}
                      </div>
                    )}
                  </div>
                ))}

                {/* Strip footer */}
                <div className={styles.liveStripFooter} style={{
                  color: ['neon', 'vintage', 'minimal'].includes(frame.id) ? 'rgba(255,255,255,0.35)' : 'rgba(0,0,0,0.3)',
                  borderTop: `1px solid ${['neon', 'vintage', 'minimal'].includes(frame.id) ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)'}`
                }}>
                  {new Date().toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' })}
                </div>
              </div>

              {/* Tip */}
              <div className={styles.sidebarTip}>
                <span className="t-small t-muted">
                  {photos.length === 0 && !isRunning && '✨ Tekan tombol untuk mulai sesi'}
                  {isRunning && `⏳ Foto ${Math.min(shotNum + 1, 3)} sedang diambil...`}
                  {!isRunning && photos.length > 0 && photos.length < 3 && '📸 Lanjutkan sesi...'}
                  {!isRunning && photos.length === 3 && '🎉 Strip selesai! Pindah ke review...'}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* ════════════════════════════════
            REVIEW SCREEN
        ════════════════════════════════ */}
        {screen === 'REVIEW' && (
          <div className={`${styles.page} ${styles.reviewPage} animate-up`}>
            <div className={styles.reviewLeft}>
              <div className="t-label t-muted" style={{ marginBottom: 8 }}>LANGKAH 3 DARI 3 · REVIEW</div>
              <h2 className="t-h2" style={{ marginBottom: 6 }}>Gimana hasilnya? 👀</h2>
              <p className="t-body t-sub" style={{ marginBottom: 28 }}>Pilih filter, lihat preview strip, lalu cetak!</p>

              {/* Filter grid */}
              <div className="t-label t-muted" style={{ marginBottom: 10 }}>PILIH FILTER</div>
              <div className={styles.filterRow}>
                {FILTERS.map(f => (
                  <button
                    key={f.id}
                    className={`${styles.filterChip} ${filter === f.id ? styles.filterChipActive : ''}`}
                    onClick={() => setFilter(f.id)}
                  >
                    <span className={styles.filterIcon}>{f.icon}</span>
                    {f.name}
                  </button>
                ))}
              </div>

              {/* Photo grid — individual shots */}
              <div className="t-label t-muted" style={{ marginBottom: 10, marginTop: 28 }}>3 FOTO HASIL SESI</div>
              <div className={styles.photoGrid}>
                {photos.map((p, i) => (
                  <div key={i} className={`${styles.photoThumb} animate-zoom d-${i + 1}`}>
                    <img src={p} alt={`Foto ${i + 1}`} style={{ filter: currentFilterCss }} />
                    <div className={styles.photoThumbLabel}>Foto {i + 1}</div>
                  </div>
                ))}
              </div>

              <div className={styles.reviewActions}>
                <button className="btn btn-ghost" onClick={() => { setPhotos([]); setScreen('PHOTO_SESSION'); }}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><polyline points="1 4 1 10 7 10" /><path d="M3.51 15a9 9 0 1 0 .49-4" /></svg>
                  Ambil Ulang
                </button>
                <button className="btn btn-teal btn-lg" onClick={() => setScreen('SHARE')}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><polyline points="6 9 6 2 18 2 18 9" /><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" /><rect x="6" y="14" width="12" height="8" /></svg>
                  Cetak Sekarang!
                </button>
              </div>
            </div>

            {/* Right — full strip preview */}
            <div className={styles.reviewRight}>
              <div className="t-label t-muted" style={{ marginBottom: 14, display: 'block', textAlign: 'center' }}>PREVIEW STRIP FINAL</div>
              <div
                className={styles.finalStrip}
                style={{
                  background: frame.id === 'polaroid' ? '#fff' :
                    frame.id === 'neon' ? '#0f0019' :
                      frame.id === 'vintage' ? '#78350f' :
                        frame.id === 'pastel' ? '#fff0f6' :
                          frame.id === 'minimal' ? '#111318' :
                            '#0369a1',
                  boxShadow: `0 24px 72px rgba(0,0,0,0.22), 0 0 0 1px ${frame.accent}33`
                }}
              >
                <div className={styles.finalStripHeader} style={{
                  color: ['neon', 'vintage', 'minimal'].includes(frame.id) ? 'rgba(255,255,255,0.55)' : 'rgba(0,0,0,0.4)',
                }}>
                  <div className={styles.finalStripLine} style={{ background: frame.accent }} />
                  📸 FOTO BOX PREMIUM
                  <div className={styles.finalStripLine} style={{ background: frame.accent }} />
                </div>

                {photos.map((p, i) => (
                  <div key={i} className={styles.finalStripPhoto}>
                    <img src={p} alt={`Photo ${i + 1}`} style={{ filter: currentFilterCss }} />
                  </div>
                ))}

                <div className={styles.finalStripFooter} style={{
                  color: ['neon', 'vintage', 'minimal'].includes(frame.id) ? 'rgba(255,255,255,0.35)' : 'rgba(0,0,0,0.35)',
                  background: frame.accent + '22',
                }}>
                  {frame.name} · {new Date().toLocaleDateString('id-ID', { day: '2-digit', month: 'long', year: 'numeric' })}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ════════════════════════════════
            SHARE SCREEN
        ════════════════════════════════ */}
        {screen === 'SHARE' && (
          <div className={`${styles.page} ${styles.sharePage} animate-zoom`}>
            <div className={styles.shareInner}>
              <div className={styles.shareEmoji}>🎉</div>
              <h2 className="t-h2" style={{ marginBottom: 8 }}>Strip-mu sedang dicetak!</h2>
              <p className="t-body t-sub" style={{ marginBottom: 36 }}>
                Ambil hasil cetak di slot printer, atau scan QR untuk download ke HP kamu sekarang.
              </p>

              <div className={styles.shareCards}>
                {/* Download card */}
                <div className={`panel ${styles.shareCard}`}>
                  <div className={styles.shareCardIcon} style={{ color: 'var(--teal)' }}>
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" y1="15" x2="12" y2="3" /></svg>
                  </div>
                  <h3 className="t-h3" style={{ marginBottom: 4 }}>Download Digital</h3>
                  <p className="t-small t-muted" style={{ marginBottom: 16 }}>Scan QR untuk simpan ke HP</p>
                  <div className={styles.miniQr}>
                    <MiniQr />
                  </div>
                  <button className="btn btn-teal btn-sm btn-block" style={{ marginTop: 14 }} onClick={downloadStrip}>
                    Download (Demo)
                  </button>
                </div>

                {/* Print card */}
                <div className={`panel ${styles.shareCard}`}>
                  <div className={styles.shareCardIcon} style={{ color: 'var(--brand)' }}>
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><polyline points="6 9 6 2 18 2 18 9" /><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" /><rect x="6" y="14" width="12" height="8" /></svg>
                  </div>
                  <h3 className="t-h3" style={{ marginBottom: 4 }}>Cetak Fisik</h3>
                  <p className="t-small t-muted" style={{ marginBottom: 16 }}>Hasil cetak siap diambil sekarang</p>
                  <div className={styles.printerViz}>
                    <div className={styles.printerBody}>
                      <svg width="52" height="52" viewBox="0 0 24 24" fill="none" stroke="var(--ink-3)" strokeWidth="1.5" strokeLinecap="round"><polyline points="6 9 6 2 18 2 18 9" /><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" /><rect x="6" y="14" width="12" height="8" /></svg>
                    </div>
                    <div className={styles.paperEject} />
                  </div>
                  <div className={`badge badge-green`} style={{ margin: '14px auto 0', display: 'table' }}>✓ Mencetak...</div>
                </div>
              </div>

              <button className={`btn btn-ink btn-lg ${styles.doneBtn}`} onClick={reset}>
                Selesai — Kembali ke Layar Utama
              </button>
            </div>
          </div>
        )}
      </div>
    </>
  );
}

/* ─── SVG QR helpers ──────────────────────── */
function QrCode() {
  return (
    <svg viewBox="0 0 21 21" style={{ width: 180, height: 180, color: 'var(--ink)' }} xmlns="http://www.w3.org/2000/svg">
      <rect x="0" y="0" width="7" height="7" rx="1.2" fill="currentColor" />
      <rect x="1" y="1" width="5" height="5" rx=".7" fill="white" />
      <rect x="2" y="2" width="3" height="3" rx=".4" fill="currentColor" />
      <rect x="14" y="0" width="7" height="7" rx="1.2" fill="currentColor" />
      <rect x="15" y="1" width="5" height="5" rx=".7" fill="white" />
      <rect x="16" y="2" width="3" height="3" rx=".4" fill="currentColor" />
      <rect x="0" y="14" width="7" height="7" rx="1.2" fill="currentColor" />
      <rect x="1" y="15" width="5" height="5" rx=".7" fill="white" />
      <rect x="2" y="16" width="3" height="3" rx=".4" fill="currentColor" />
      {[
        [9, 0], [11, 0], [9, 2], [11, 2], [10, 4], [8, 6], [10, 6], [12, 6],
        [0, 8], [2, 8], [4, 8], [6, 8], [8, 8], [10, 8], [12, 8], [14, 8], [16, 8], [18, 8], [20, 8],
        [1, 10], [5, 10], [9, 10], [13, 10], [17, 10], [3, 12], [7, 12], [11, 12], [15, 12], [19, 12],
        [9, 12], [11, 14], [13, 14], [9, 16], [11, 16], [10, 18], [12, 18], [9, 20],
      ].map(([x, y], i) => <rect key={i} x={x} y={y} width="1" height="1" fill="currentColor" />)}
    </svg>
  );
}

function MiniQr() {
  return (
    <svg viewBox="0 0 21 21" style={{ width: 110, height: 110, color: 'var(--ink-2)' }} xmlns="http://www.w3.org/2000/svg">
      <rect x="0" y="0" width="7" height="7" rx="1.2" fill="currentColor" />
      <rect x="1" y="1" width="5" height="5" rx=".7" fill="white" />
      <rect x="2" y="2" width="3" height="3" rx=".4" fill="currentColor" />
      <rect x="14" y="0" width="7" height="7" rx="1.2" fill="currentColor" />
      <rect x="15" y="1" width="5" height="5" rx=".7" fill="white" />
      <rect x="16" y="2" width="3" height="3" rx=".4" fill="currentColor" />
      <rect x="0" y="14" width="7" height="7" rx="1.2" fill="currentColor" />
      <rect x="1" y="15" width="5" height="5" rx=".7" fill="white" />
      <rect x="2" y="16" width="3" height="3" rx=".4" fill="currentColor" />
      {[[9, 0], [10, 2], [9, 4], [8, 8], [10, 8], [12, 8], [9, 10], [12, 12], [10, 14], [8, 16], [11, 18], [9, 20]].map(([x, y], i) => (
        <rect key={i} x={x} y={y} width="1" height="1" fill="currentColor" />
      ))}
    </svg>
  );
}
