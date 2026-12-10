import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';

class GlobalError extends React.Component<{children: React.ReactNode}, {error: string | null}> {
  state = { error: null as string | null };
  static getDerivedStateFromError(e: any) { return { error: String(e?.message || e) }; }
  render() {
    if (this.state.error) return <div style={{color:'red', background:'black', padding:'20px', fontSize:'14px', direction:'ltr'}}><b>FATAL ERROR:</b><br/>{this.state.error}</div>;
    return this.props.children;
  }
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <GlobalError>
      <App />
    </GlobalError>
  </React.StrictMode>
);
