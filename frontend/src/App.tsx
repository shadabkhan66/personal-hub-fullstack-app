import { useState } from 'react';
import './App.css'
import BillsManager from './components/BillsManager';
import Step1 from './components/ChartManager';
import UploadRepeiptManager from './components/ReciptUploader';
import { VoiceInput } from './components/VoiceInput';




function App() {
  const [count, setCount] = useState(0)


  return (
    <>  {/*  Framgment*/}
      <section id="center">
        <div>
          <h2>I am shadab</h2>
          <p>
            Edit <code>src/App.tsx</code> and save to test <code>HMR</code>
          </p>
        </div>
        <button
          type="button"
          className="counter"
          onClick={() => setCount((count) => count + 1)}
        >
          Count is {count}
        </button>
        <h2>I want to play games.</h2>
        <VoiceInput />
        {/* <UploadRepeiptManager /> */}
        {/* <BillsManager /> */}
      </section>
    </>
  )
}

export default App
