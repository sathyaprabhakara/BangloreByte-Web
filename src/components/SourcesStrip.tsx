import React, {useState} from 'react'
import { Source } from '../types'
import { formatIST, formatTimeOnly } from '../utils/format'

const COLOR:Record<string,string> = { traffic_heuristic: 'var(--accent)', events_feed:'var(--accent-teal)', weather_feed:'var(--accent-amber)'}

function parseEvents(content: string) {
  return content
    .split('|')
    .map(e => e.trim())
    .filter(Boolean)
    .map(e => {
      const match = e.match(/^(.+?)\s+\((.+?)\)\s+at\s+(.+)$/)
      if (!match) return null
      const [, name, venue, iso] = match
      const date = new Date(iso)
      const dateStr = date.toLocaleDateString('en-IN', { weekday: 'short', month: 'short', day: 'numeric', timeZone: 'Asia/Kolkata' })
      const timeStr = date.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit', hour12: true, timeZone: 'Asia/Kolkata' })
      return { name, venue, dateStr, timeStr }
    })
    .filter(Boolean)
}

function parseTraffic(content: string) {
  // try JSON first
  try {
    const j = JSON.parse(content)
    return {
      locality: j.locality || j.name || j.local || '',
      level: (j.level || j.congestion || '').toLowerCase(),
      message: j.message || j.note || '',
      checked_at: j.checked_at || j.fetched_at || j.timestamp || null,
    }
  } catch (e) {
    // fallback heuristics
    const lines = content.split('\n').map(l=>l.trim()).filter(Boolean)
    const locality = lines[0] || ''
    const levelLine = lines.find(l=>/low|medium|high|critical/i.test(l)) || ''
    const levelMatch = levelLine.match(/(low|medium|high|critical)/i)
    const level = levelMatch ? levelMatch[1].toLowerCase() : 'low'
    const checkedMatch = content.match(/\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?Z?/)
    const checked_at = checkedMatch ? checkedMatch[0] : null
    const message = lines.find(l=> l!==lines[0] && l!==levelLine) || ''
    return { locality, level, message, checked_at }
  }
}

function parseWeather(content: string) {
  try {
    const j = JSON.parse(content)
    return { temp: j.temp || j.temperature, cond: j.condition || j.summary, humidity: j.humidity, checked_at: j.checked_at || j.fetched_at || null }
  } catch(e) {
    // basic regex
    const tempMatch = content.match(/(-?\d+\.?\d?)\s?°?C/) || content.match(/(-?\d+\.?\d?)\s?°?F/)
    const humMatch = content.match(/(\d+)%\s*humidity/i)
    const condMatch = content.match(/(sunny|cloud|rain|drizzle|clear|storm|humid|overcast)/i)
    return { temp: tempMatch?tempMatch[1]:null, cond: condMatch?condMatch[0]:null, humidity: humMatch?humMatch[1]:null, checked_at: null }
  }
}

export default function SourcesStrip({sources}:{sources:Source[]|undefined}){
  const [openIndex,setOpenIndex] = useState<number|null>(null)
  if(!sources || sources.length===0) return null
  const open = openIndex !== null ? sources[openIndex] : null
  return (
    <div>
      <div className="sources">
        {sources.map((s,i)=> (
          <div key={i} className={`source-pill ${s.source_type}`} onClick={()=> setOpenIndex(openIndex===i?null:i)}>
            <span style={{width:8,height:8,borderRadius:6,background:COLOR[s.source_type]||'var(--accent)'}}></span>
            <span style={{fontFamily:'JetBrains Mono, monospace',marginLeft:8}}>{s.title || s.source_type}</span>
          </div>
        ))}
      </div>

      {open && (
        <div className="source-expanded">
          <div className="source-expanded-header">
            <div className="source-expanded-title">{open.title || open.source_type}</div>
            <button className="source-close" onClick={()=>setOpenIndex(null)}>×</button>
          </div>

          {/* Traffic */}
          {open.source_type === 'traffic_heuristic' && (()=>{
            const t = parseTraffic(open.content)
            const levelClass = t.level==='medium' ? 'medium' : t.level==='high' || t.level==='critical' ? 'high' : 'low'
            return (
              <div className="traffic-card">
                <div className="traffic-locality">📍 {t.locality}</div>
                <div className={`traffic-level ${levelClass}`}>● {t.level?.toUpperCase()}</div>
                {t.message && <div className="traffic-message">{t.message}</div>}
                {t.checked_at && <div className="traffic-timestamp">Checked at {formatIST(t.checked_at)}</div>}
              </div>
            )
          })()}

          {/* Events */}
          {open.source_type === 'events_feed' && (()=>{
            const events = parseEvents(open.content)
            return (
              <div className="events-list">
                {events.map((ev:any, idx:number)=> (
                  <div key={idx} className="event-row">
                    <div className="event-date">{ev.dateStr}</div>
                    <div className="event-time">{ev.timeStr}</div>
                    <div className="event-name">{ev.name}</div>
                    <div className="event-venue">{ev.venue}</div>
                  </div>
                ))}
              </div>
            )
          })()}

          {/* Weather */}
          {open.source_type === 'weather_feed' && (()=>{
            const w = parseWeather(open.content)
            return (
              <div className="weather-card">
                <div>
                  <div className="weather-temp">{w.temp? `${w.temp}°` : '—'}</div>
                  <div className="weather-cond">{w.cond || '—'}</div>
                </div>
                <div style={{display:'flex',flexDirection:'column',gap:6}}>
                  {w.humidity && <div className="weather-hum">Humidity: {w.humidity}%</div>}
                  {w.checked_at && <div className="traffic-timestamp">Checked at {formatIST(w.checked_at)}</div>}
                </div>
              </div>
            )
          })()}

          {/* Fallback: pretty-print small content */}
          {!['traffic_heuristic','events_feed','weather_feed'].includes(open.source_type) && (
            <div style={{whiteSpace:'pre-wrap',fontSize:13,color:'var(--text-muted)'}}>{open.content}</div>
          )}

        </div>
      )}
    </div>
  )
}
