import { Toolbar } from './components/Toolbar';
import { Sidebar } from './components/Sidebar';
import { WorkflowCanvas } from './components/WorkflowCanvas';
import { ConfigPanel } from './components/ConfigPanel';
import './App.css';

function App() {
  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      height: '100vh',
      width: '100vw',
      overflow: 'hidden',
      fontFamily: "'DM Sans', 'Segoe UI', system-ui, sans-serif",
      background: '#0d0d1a',
      color: '#e2e8f0',
    }}>
      <Toolbar />
      <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
        <Sidebar />
        <WorkflowCanvas />
        <ConfigPanel />
      </div>
    </div>
  );
}

export default App;
