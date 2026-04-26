import React from 'react'

export default function InputBar({input,setInput,onSend,loading}:{input:string;setInput:(s:string)=>void;onSend:()=>void;loading:boolean}){
  return (
    <div className="inputbar">
      <input className="input" value={input} onChange={e=>setInput(e.target.value)} placeholder="Ask anything about Bangalore..." onKeyDown={e=>{if(e.key==='Enter') onSend()}} />
      <button className="send" onClick={onSend} disabled={loading || !input.trim()} style={{opacity: (loading||!input.trim())?0.4:1,transform: (loading? 'scale(.92)':'none')}}>↑</button>
    </div>
  )
}
