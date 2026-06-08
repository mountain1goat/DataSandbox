import React, { useState } from 'react';
import Sidebar from './components/Sidebar';
import WelcomeView from './views/WelcomeView';
import SortingView from './views/SortingView';
import LinearView from './views/LinearView';
import GraphView from './views/GraphView';


function App() {
  const [currentView, setCurrentView] = useState('welcome');

  const renderView = () => {
    if (currentView.startsWith('sorting-')) {
      return <SortingView subView={currentView} />;
    }
    
    if (currentView.startsWith('linear-')) {
      return <LinearView subView={currentView} />;
    }
    if (currentView.startsWith('graph-')) {
      return <GraphView subView={currentView} />;
    }

    return <SortingView subView="sorting-theory" />;
  };

  const handleBackToWelcome = () => {
    setCurrentView('welcome');
  };

  if (currentView === 'welcome') {
    return (
      <WelcomeView 
        onSelectModule={(modId) => {
          if (modId === 'linear') {
            setCurrentView('linear-stack');
          } else {
            setCurrentView(`${modId}-theory`);
          }
        }} 
      />
    );
  }


  return (
    <div style={{ display: 'flex', height: '100vh', width: '100vw', overflow: 'hidden' }}>
      <Sidebar 
        currentView={currentView} 
        onViewChange={setCurrentView} 
        onBackToWelcome={handleBackToWelcome} 
      />

      <div style={{ flex: 1, padding: '40px', backgroundColor: '#000c24', overflowY: 'auto' }}>
        {renderView()}
      </div>
    </div>
  );
}


export default App;
