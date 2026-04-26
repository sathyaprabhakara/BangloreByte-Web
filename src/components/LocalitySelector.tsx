import React from 'react'
import { LOCALITIES } from '../constants'

export default function LocalitySelector({ locality, setLocality }: { locality: string; setLocality: (s:string)=>void }){
  return (
    <div className="localities">
      {LOCALITIES.map(l => (
        <button key={l} className={"pill" + (l===locality? ' selected':'')} onClick={()=>setLocality(l)}>{l}</button>
      ))}
    </div>
  )
}
