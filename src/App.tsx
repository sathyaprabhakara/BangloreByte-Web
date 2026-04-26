import React, {useRef, useState} from 'react'
import Header from './components/Header'
import LocalitySelector from './components/LocalitySelector'
import SuggestionChips from './components/SuggestionChips'
import MessageBubble from './components/MessageBubble'
import SourcesStrip from './components/SourcesStrip'
import TypingIndicator from './components/TypingIndicator'
import InputBar from './components/InputBar'
import { askQuestion } from './services/api'
import { Message } from './types'

export default function App(){
  const [messages,setMessages] = useState<Message[]>([])
  const [locality,setLocality] = useState('HSR')
  const [input,setInput] = useState('')
  const [loading,setLoading] = useState(false)
  const endRef = useRef<HTMLDivElement|null>(null)

  const scrollToEnd = ()=> endRef.current?.scrollIntoView({behavior:'smooth',block:'end'})

  const onPickSuggestion = (q:string)=>{
    setInput(q)
    setTimeout(()=>onSend(),120)
  }

  const onSend = async ()=>{
    if(!input.trim()) return
    const userMsg:Message = {id:Date.now().toString(),role:'user',content:input}
    setMessages(prev=>[...prev,userMsg])
    setInput('')
    setLoading(true)
    scrollToEnd()
    try{
      const data = await askQuestion(userMsg.content,locality)
      const assistant:Message = {
        id: (Date.now()+1).toString(),
        role:'assistant',
        content: data.answer,
        sources: data.sources,
        meta: { model: data.llm_model, generation_ms: data.generation_ms, used_cache: data.used_cache, locality_matched: data.locality_matched }
      }
      setMessages(prev=>[...prev,assistant])
    }catch(err){
      setMessages(prev=>[...prev,{id:(Date.now()+2).toString(),role:'assistant',content:'Sorry — could not reach backend.'}])
    }finally{
      setLoading(false)
      scrollToEnd()
    }
  }

  return (
    <div className="app">
      <Header />
      <LocalitySelector locality={locality} setLocality={setLocality} />
      <div className="container">
        <div className="conversation">
          {messages.length===0 ? <SuggestionChips onPick={onPickSuggestion} /> : (
            messages.map(m=> (
              <div key={m.id}>
                <MessageBubble msg={m} />
                {m.role==='assistant' && <SourcesStrip sources={m.sources} />}
              </div>
            ))
          )}
          {loading && <TypingIndicator />}
          <div ref={endRef}></div>
        </div>
      </div>
      <InputBar input={input} setInput={setInput} onSend={onSend} loading={loading} />
    </div>
  )
}
