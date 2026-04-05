import React, { useState, useEffect, useCallback, useMemo } from 'react'

/* global chrome */

const ACCENT = '#0F6A4E'
const ACCENT_LIGHT = '#12855f'
const ACCENT_DARK = '#0a4f3a'

// Duration options: 1min, 2min (testing), then 1-11 months, 1 year
const DURATION_OPTIONS = [
  // { value: -1, label: 'min', number: 1 },       // 1 minute (testing)
  // { value: -2, label: 'min', number: 2 },       // 2 minutes (testing)
  { value: 1, label: 'month', number: 1 },
  { value: 2, label: 'months', number: 2 },
  { value: 3, label: 'months', number: 3 },
  { value: 4, label: 'months', number: 4 },
  { value: 5, label: 'months', number: 5 },
  { value: 6, label: 'months', number: 6 },
  { value: 7, label: 'months', number: 7 },
  { value: 8, label: 'months', number: 8 },
  { value: 9, label: 'months', number: 9 },
  { value: 10, label: 'months', number: 10 },
  { value: 11, label: 'months', number: 11 },
  { value: 12, label: 'year', number: 1 },
]

function monthsToMs(months) {
  // Handle special testing values
  if (months === -1) return 1 * 60 * 1000 // 1 minute
  if (months === -2) return 2 * 60 * 1000 // 2 minutes

  // Normal calculation: 1 month ≈ 30.44 days
  return months * 30.44 * 24 * 60 * 60 * 1000
}

function App() {
  const [blockDurationInMonths, setBlockDurationInMonths] = useState(1)
  const [cooldownDuration, setCooldownDuration] = useState(30)
  const [customKeywords, setCustomKeywords] = useState([])
  const [newKeyword, setNewKeyword] = useState('')
  const [totalBlocked, setTotalBlocked] = useState(0)
  const [dailyBlocked, setDailyBlocked] = useState(0)
  const [loading, setLoading] = useState(true)
  const [blockUntilTimestamp, setBlockUntilTimestamp] = useState(0)
  const [hasSaved, setHasSaved] = useState(false)
  const [hasSetupBefore, setHasSetupBefore] = useState(false)
  const [showSavedToast, setShowSavedToast] = useState(false)
  const [needsSave, setNeedsSave] = useState(true)
  const [now, setNow] = useState(Date.now())

  const isLocked = blockUntilTimestamp > 0 && now < blockUntilTimestamp

  // Update "now" every 60s so remaining time ticks
  useEffect(() => {
    if (!isLocked) return
    const id = setInterval(() => setNow(Date.now()), 60000)
    return () => clearInterval(id)
  }, [isLocked])

  // Compute remaining time string
  const remainingTimeText = useMemo(() => {
    if (!isLocked) return ''
    const diff = blockUntilTimestamp - now
    if (diff <= 0) return 'Expired'
    const totalMinutes = Math.floor(diff / 60000)
    const days = Math.floor(totalMinutes / 1440)
    const hours = Math.floor((totalMinutes % 1440) / 60)
    const mins = totalMinutes % 60
    const parts = []
    if (days > 0) parts.push(`${days} day${days !== 1 ? 's' : ''}`)
    if (hours > 0) parts.push(`${hours} hour${hours !== 1 ? 's' : ''}`)
    if (parts.length === 0) parts.push(`${mins} min${mins !== 1 ? 's' : ''}`)
    return parts.join(' ')
  }, [isLocked, blockUntilTimestamp, now])

  // Load config from storage
  useEffect(() => {
    chrome.storage.local.get(null, (result) => {
      if (result.blockDurationInMonths !== undefined) setBlockDurationInMonths(result.blockDurationInMonths)
      if (result.cooldownDuration !== undefined) setCooldownDuration(Math.max(result.cooldownDuration, 30))
      if (result.customKeywords !== undefined) setCustomKeywords(result.customKeywords)
      if (result.totalBlocked !== undefined) setTotalBlocked(result.totalBlocked)
      if (result.dailyBlocked !== undefined) setDailyBlocked(result.dailyBlocked)
      if (result.blockUntilTimestamp !== undefined) setBlockUntilTimestamp(result.blockUntilTimestamp)
      if (result.hasSaved !== undefined) {
        setHasSaved(result.hasSaved)
        setNeedsSave(!result.hasSaved)
      }
      if (result.hasSetupBefore !== undefined) {
        setHasSetupBefore(result.hasSetupBefore)
      } else if (result.hasSaved) {
        // Retroactive fix for users who already setup once
        setHasSetupBefore(true)
        try { chrome.storage.local.set({ hasSetupBefore: true }); } catch (e) {}
      }
      setLoading(false)
    })
  }, [])

  const handleDurationSelect = (val) => {
    if (isLocked) return
    setBlockDurationInMonths(val)
    setNeedsSave(true)
  }

  const handleSave = () => {
    if (isLocked) return
    const timestamp = Date.now() + monthsToMs(blockDurationInMonths)
    chrome.storage.local.set({
      blockDurationInMonths,
      blockUntilTimestamp: timestamp,
      cooldownDuration,
      hasSaved: true,
      hasSetupBefore: true
    }, () => {
      setBlockUntilTimestamp(timestamp)
      setHasSaved(true)
      setHasSetupBefore(true)
      setNeedsSave(false)
      setShowSavedToast(true)
      setTimeout(() => setShowSavedToast(false), 1500)
    })
  }

  const handleCooldown = (val) => {
    const clamped = Math.max(val, 30)
    setCooldownDuration(clamped)
    chrome.storage.local.set({ cooldownDuration: clamped })
  }

  const addKeyword = () => {
    const kw = newKeyword.trim().toLowerCase()
    if (!kw || customKeywords.includes(kw)) return
    const updated = [...customKeywords, kw]
    setCustomKeywords(updated)
    setNewKeyword('')
    chrome.storage.local.set({ customKeywords: updated })
  }

  const removeKeyword = (kw) => {
    const updated = customKeywords.filter(k => k !== kw)
    setCustomKeywords(updated)
    chrome.storage.local.set({ customKeywords: updated })
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') addKeyword()
  }

  const resetStats = () => {
    chrome.runtime.sendMessage({ type: 'RESET_STATS' }, () => {
      setTotalBlocked(0)
      setDailyBlocked(0)
    })
  }

  if (loading) {
    return (
      <div style={{
        background: '#111',
        width: '380px',
        minHeight: '540px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: '#666'
      }}>
        Loading...
      </div>
    )
  }

  return (
    <div style={{
      background: '#111111',
      width: '380px',
      minHeight: '540px',
      fontFamily: "'Segoe UI', -apple-system, BlinkMacSystemFont, Roboto, sans-serif",
      color: '#e5e5e5',
      position: 'relative',
      overflow: 'hidden'
    }}>

      {/* Header */}
      <div style={{
        padding: '16px 20px 14px',
        borderBottom: '1px solid #222',
        background: 'linear-gradient(135deg, #111 0%, #1a1a1a 100%)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{
            width: '36px', height: '36px',
            borderRadius: '10px',
            background: `linear-gradient(135deg, ${ACCENT}, ${ACCENT_DARK})`,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: `0 4px 12px ${ACCENT}40`
          }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
            </svg>
          </div>
          <div>
            <div style={{ fontSize: '16px', fontWeight: '700', letterSpacing: '0.5px' }}>NafsBlock</div>
            <div style={{ fontSize: '11px', color: '#666', marginTop: '1px' }}>Discipline Shield</div>
          </div>
        </div>

        {/* Status indicator */}
        <div style={{
          marginTop: '10px',
          display: 'flex', alignItems: 'center', gap: '6px'
        }}>
          <div style={{
            width: '6px', height: '6px',
            borderRadius: '50%',
            background: isLocked ? '#22c55e' : (hasSaved ? '#f59e0b' : '#666'),
            boxShadow: isLocked ? '0 0 6px #22c55e' : (hasSaved ? '0 0 6px #f59e0b' : 'none')
          }} />
          <span style={{ fontSize: '12px', color: '#888' }}>
            {isLocked ? 'Protection Locked & Active' : (hasSaved ? 'Duration Expired' : 'Not Configured')}
          </span>
        </div>
      </div>

      {/* Scrollable Content */}
      <div style={{
        padding: '14px 20px',
        maxHeight: '440px',
        overflowY: 'auto'
      }}>

        {/* Onboarding Message — shown when not yet saved */}
        {!hasSaved && (
          <div style={{
            marginBottom: '14px',
            background: 'linear-gradient(135deg, #0F172A, #1E293B)',
            borderRadius: '12px',
            padding: '16px',
            border: `1px solid ${ACCENT}40`,
            textAlign: 'center'
          }}>
            <div style={{
              fontSize: '20px',
              marginBottom: '8px'
            }}>🛡️</div>
            <div style={{
              fontSize: '14px',
              color: '#e5e5e5',
              fontWeight: '600',
              marginBottom: '6px'
            }}>
              Welcome to NafsBlock
            </div>
            <div style={{
              fontSize: '12px',
              color: '#94a3b8',
              lineHeight: '1.6'
            }}>
              Select your discipline duration below and click <strong style={{ color: ACCENT }}>Save & Lock</strong> to activate protection.
            </div>
          </div>
        )}

        {/* Stats Cards */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: '10px',
          marginBottom: '16px'
        }}>
          <StatCard label="Today" value={dailyBlocked} color="#3b82f6" />
          <StatCard label="All Time" value={totalBlocked} color={ACCENT} />
        </div>

        {/* Incognito Guidance — shown ONLY during first setup */}
        {!hasSetupBefore && (
          <div style={{
            background: '#1a1a1a',
            borderRadius: '12px',
            padding: '14px',
            border: `1px dashed ${ACCENT}80`, // Dashed border to make it stand out
            marginBottom: '16px'
          }}>
            <div style={{
              fontSize: '12px', fontWeight: '800',
              color: '#f59e0b', textTransform: 'uppercase', // Amber color for importance
              letterSpacing: '1px', marginBottom: '8px',
              display: 'flex', alignItems: 'center', gap: '6px'
            }}>
              ⚠️ IMPORTANT: INCOGNITO MODE
            </div>
            <div style={{
              fontSize: '12px',
              color: '#94a3b8',
              lineHeight: '1.5',
              marginBottom: '10px'
            }}>
              Enable Incognito Mode for full protection. NafsBlock <strong style={{color: '#e5e5e5'}}>needs permission</strong> to work in private browsing.
            </div>
            <button
              onClick={() => {
                chrome.tabs.create({
                  url: 'chrome://extensions/?id=' + chrome.runtime.id
                })
              }}
              style={{
                width: '100%',
                padding: '10px',
                background: 'transparent',
                border: `1px solid ${ACCENT}60`,
                borderRadius: '10px',
                color: ACCENT,
                fontSize: '12px',
                fontWeight: '600',
                cursor: 'pointer',
                transition: 'all 0.2s',
                marginBottom: '8px'
              }}
              onMouseEnter={(e) => {
                e.target.style.background = `${ACCENT}15`
                e.target.style.borderColor = ACCENT
              }}
              onMouseLeave={(e) => {
                e.target.style.background = 'transparent'
                e.target.style.borderColor = `${ACCENT}60`
              }}
            >
              Enable Incognito
            </button>
            <div style={{
              fontSize: '11px',
              color: '#666',
              textAlign: 'center'
            }}>
              Toggle "Allow in Incognito" on the extension page and come back here to save duration below.
            </div>
          </div>
        )}

        {/* Block Duration — Circle Selector */}
        <div style={{
          marginBottom: '14px',
          background: '#1a1a1a',
          borderRadius: '12px',
          padding: '14px',
          border: '1px solid #252525',
          opacity: isLocked ? 0.5 : 1,
          pointerEvents: isLocked ? 'none' : 'auto'
        }}>
          <div style={{
            fontSize: '12px', fontWeight: '600',
            color: '#999', textTransform: 'uppercase',
            letterSpacing: '1px', marginBottom: '12px'
          }}>
            Block Duration
          </div>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(4, 1fr)',
            gap: '10px'
          }}>
            {DURATION_OPTIONS.map((opt) => {
              const isSelected = blockDurationInMonths === opt.value
              return (
                <button
                  key={opt.value}
                  onClick={() => handleDurationSelect(opt.value)}
                  style={{
                    width: '64px', height: '64px',
                    borderRadius: '50%',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    background: isSelected
                      ? `linear-gradient(135deg, ${ACCENT}, ${ACCENT_LIGHT})`
                      : '#1E293B',
                    border: isSelected
                      ? '2px solid #4ade80'
                      : '1px solid rgba(255,255,255,0.1)',
                    boxShadow: isSelected
                      ? `0 0 12px ${ACCENT}60, 0 0 0 2px #4ade8040`
                      : 'none',
                    color: 'white',
                    cursor: 'pointer',
                    transition: 'all 0.2s ease',
                    padding: 0,
                    outline: 'none'
                  }}
                >
                  <span style={{
                    fontSize: '18px',
                    fontWeight: '700',
                    lineHeight: '1.1'
                  }}>
                    {opt.number}
                  </span>
                  <span style={{
                    fontSize: '9px',
                    opacity: 0.7,
                    letterSpacing: '0.3px',
                    lineHeight: '1.2'
                  }}>
                    {opt.label}
                  </span>
                </button>
              )
            })}
          </div>
        </div>

        {/* Save Button / Locked State */}
        {isLocked ? (
          <div style={{
            marginBottom: '14px',
            background: '#1a1a1a',
            borderRadius: '12px',
            padding: '14px',
            border: '1px solid #252525',
            textAlign: 'center'
          }}>
            <div style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              background: ACCENT,
              color: 'white',
              padding: '8px 20px',
              borderRadius: '20px',
              fontSize: '13px',
              fontWeight: '600',
              marginBottom: '8px'
            }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
                <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
              </svg>
              Saved
            </div>
            {remainingTimeText && (
              <div style={{
                fontSize: '13px',
                color: '#e5e5e5',
                fontWeight: '600',
                marginTop: '6px',
                fontVariantNumeric: 'tabular-nums'
              }}>
                ⏳ Remaining: {remainingTimeText}
              </div>
            )}
            <div style={{
              fontSize: '11px',
              color: '#666',
              lineHeight: '1.5',
              marginTop: '6px'
            }}>
              You cannot change this setting until the selected duration ends.
            </div>
          </div>
        ) : (
          <button
            onClick={handleSave}
            style={{
              width: '100%',
              padding: '12px',
              background: `linear-gradient(135deg, ${ACCENT}, ${ACCENT_LIGHT})`,
              border: 'none',
              borderRadius: '12px',
              color: 'white',
              fontSize: '14px',
              fontWeight: '700',
              cursor: 'pointer',
              marginBottom: '14px',
              letterSpacing: '0.5px',
              boxShadow: `0 4px 16px ${ACCENT}40`,
              animation: needsSave ? 'nafsblockBlink 1.5s ease-in-out infinite' : 'none',
              transition: 'all 0.2s'
            }}
          >
            {hasSaved && !needsSave ? '🛡 Save & Lock Duration' : '🛡 Save & Lock Duration'}
          </button>
        )}

        {/* Cooldown */}
        <SettingSection title="Cooldown" value={`${cooldownDuration}s`}>
          <RangeSlider
            min={30} max={120} step={5}
            value={cooldownDuration}
            onChange={handleCooldown}
          />
        </SettingSection>

        {/* Custom Keywords */}
        <div style={{
          marginBottom: '14px',
          background: '#1a1a1a',
          borderRadius: '12px',
          padding: '14px',
          border: '1px solid #252525'
        }}>
          <div style={{
            fontSize: '12px', fontWeight: '600',
            color: '#999', textTransform: 'uppercase',
            letterSpacing: '1px', marginBottom: '10px'
          }}>
            Custom Keywords
          </div>

          <div style={{ display: 'flex', gap: '8px', marginBottom: '10px' }}>
            <input
              type="text"
              value={newKeyword}
              onChange={(e) => setNewKeyword(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Add keyword..."
              style={{
                flex: 1,
                background: '#222',
                border: '1px solid #333',
                borderRadius: '8px',
                padding: '8px 12px',
                color: '#e5e5e5',
                fontSize: '13px',
                outline: 'none',
                transition: 'border-color 0.2s'
              }}
              onFocus={(e) => e.target.style.borderColor = ACCENT}
              onBlur={(e) => e.target.style.borderColor = '#333'}
            />
            <button
              onClick={addKeyword}
              style={{
                background: ACCENT,
                border: 'none',
                borderRadius: '8px',
                padding: '8px 14px',
                color: 'white',
                fontSize: '13px',
                fontWeight: '600',
                cursor: 'pointer',
                transition: 'background 0.2s'
              }}
              onMouseEnter={(e) => e.target.style.background = ACCENT_LIGHT}
              onMouseLeave={(e) => e.target.style.background = ACCENT}
            >
              Add
            </button>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
            {customKeywords.length === 0 ? (
              <div style={{ fontSize: '12px', color: '#555', fontStyle: 'italic' }}>
                No custom keywords added
              </div>
            ) : (
              customKeywords.map((kw) => (
                <div
                  key={kw}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px',
                    background: '#252525',
                    borderRadius: '6px',
                    padding: '4px 8px 4px 10px',
                    fontSize: '12px',
                    color: '#ccc',
                    border: '1px solid #333'
                  }}
                >
                  {kw}
                  <button
                    onClick={() => removeKeyword(kw)}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: '#666',
                      cursor: 'pointer',
                      padding: '0 2px',
                      fontSize: '14px',
                      lineHeight: '1',
                      transition: 'color 0.2s'
                    }}
                    onMouseEnter={(e) => e.target.style.color = '#ef4444'}
                    onMouseLeave={(e) => e.target.style.color = '#666'}
                  >
                    ×
                  </button>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Reset Stats */}
        <button
          onClick={resetStats}
          style={{
            width: '100%',
            padding: '10px',
            background: 'transparent',
            border: '1px solid #333',
            borderRadius: '10px',
            color: '#666',
            fontSize: '12px',
            cursor: 'pointer',
            transition: 'all 0.2s',
            marginBottom: '14px'
          }}
          onMouseEnter={(e) => {
            e.target.style.borderColor = '#ef4444'
            e.target.style.color = '#ef4444'
          }}
          onMouseLeave={(e) => {
            e.target.style.borderColor = '#333'
            e.target.style.color = '#666'
          }}
        >
          Reset Statistics
        </button>

      </div>

      {/* Saved toast */}
      {showSavedToast && (
        <div style={{
          position: 'absolute',
          bottom: '12px',
          left: '50%',
          transform: 'translateX(-50%)',
          background: ACCENT,
          color: 'white',
          padding: '6px 16px',
          borderRadius: '20px',
          fontSize: '12px',
          fontWeight: '600',
          boxShadow: `0 4px 12px ${ACCENT}50`,
          animation: 'nafsblockFadeIn 0.3s ease'
        }}>
          ✓ Duration Saved & Locked
        </div>
      )}

      <style>{`
        @keyframes nafsblockFadeIn {
          from { opacity: 0; transform: translateX(-50%) translateY(10px); }
          to { opacity: 1; transform: translateX(-50%) translateY(0); }
        }
        @keyframes nafsblockBlink {
          0%, 100% { box-shadow: 0 4px 16px #0F6A4E40; }
          50% { box-shadow: 0 4px 24px #0F6A4E90, 0 0 0 3px #4ade8030; }
        }
      `}</style>

    </div>
  )
}

// ========== Sub-Components ==========

function StatCard({ label, value, color }) {
  return (
    <div style={{
      background: '#1a1a1a',
      borderRadius: '12px',
      padding: '14px',
      border: '1px solid #252525',
      textAlign: 'center'
    }}>
      <div style={{
        fontSize: '24px',
        fontWeight: '700',
        color: color,
        fontVariantNumeric: 'tabular-nums'
      }}>
        {value}
      </div>
      <div style={{
        fontSize: '11px',
        color: '#666',
        textTransform: 'uppercase',
        letterSpacing: '1px',
        marginTop: '4px'
      }}>
        {label}
      </div>
    </div>
  )
}

function SettingSection({ title, value, children }) {
  return (
    <div style={{
      marginBottom: '14px',
      background: '#1a1a1a',
      borderRadius: '12px',
      padding: '14px',
      border: '1px solid #252525'
    }}>
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '10px'
      }}>
        <span style={{
          fontSize: '12px', fontWeight: '600',
          color: '#999', textTransform: 'uppercase',
          letterSpacing: '1px'
        }}>
          {title}
        </span>
        <span style={{
          fontSize: '14px', fontWeight: '700',
          color: '#e5e5e5',
          fontVariantNumeric: 'tabular-nums'
        }}>
          {value}
        </span>
      </div>
      {children}
    </div>
  )
}

function RangeSlider({ min, max, step, value, onChange }) {
  return (
    <input
      type="range"
      min={min}
      max={max}
      step={step}
      value={value}
      onChange={(e) => onChange(Number(e.target.value))}
      style={{
        width: '100%',
        height: '4px',
        appearance: 'none',
        WebkitAppearance: 'none',
        background: `linear-gradient(to right, ${ACCENT} 0%, ${ACCENT} ${((value - min) / (max - min)) * 100}%, #333 ${((value - min) / (max - min)) * 100}%, #333 100%)`,
        borderRadius: '2px',
        outline: 'none',
        cursor: 'pointer',
        accentColor: ACCENT
      }}
    />
  )
}

export default App
