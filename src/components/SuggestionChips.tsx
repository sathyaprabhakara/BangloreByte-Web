import React from 'react'

const SUGGESTIONS = [
  'Is Silk Board worth it right now?',
  'Best filter coffee near me?',
  'Any tech events this weekend?',
  'Will it rain today?',
  'Fastest route to Whitefield?',
  'Good darshini in Jayanagar?'
]

export default function SuggestionChips({ onPick }:{ onPick:(q:string)=>void }){
  return (
    <div className="suggestions">
      {SUGGESTIONS.map((s, idx)=> {
        const cls = `chip left-border-${idx % 4}`
        return (
          <div key={s} className={cls} onClick={()=>onPick(s)}>{s}</div>
        )
      })}
    </div>
  )
}
