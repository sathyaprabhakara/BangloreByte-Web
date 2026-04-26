import React, {useState} from 'react'
import { Message } from '../types'

export default function MessageBubble({msg}:{msg:Message}){
  const isUser = msg.role==='user'
  const [openSourceIndex,setOpenSourceIndex] = useState<number|null>(null)
  return (
    <div className={"message-row " + (isUser? 'user':'') }>
      <div className={"message " + (isUser? 'user':'assistant')}>
        <div style={{whiteSpace:'pre-wrap',lineHeight:1.6}}>{msg.content}</div>
        {!isUser && (
          <div className="meta">
            <span className="model">{(msg.meta?.model ?? '—')}</span>
            <span className="ms">{(msg.meta?.generation_ms ?? '—')}ms</span>
            {msg.meta?.used_cache && <span className="cached">⚡ cached</span>}
          </div>
        )}
        {!isUser && msg.meta?.locality_matched===false && (
          <div className="small-note">No specific data for this locality — showing general Bangalore context</div>
        )}
      </div>
    </div>
  )
}
