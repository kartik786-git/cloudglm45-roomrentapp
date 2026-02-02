import { RoomProvider } from './context/RoomContext.jsx';
import Dashboard from './components/Dashboard.jsx';
import './App.css';

function App() {
  return (
    <RoomProvider>
      <Dashboard />
    </RoomProvider>
  );
}

export default App;