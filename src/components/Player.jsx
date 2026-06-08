import React from 'react';

function Player({ 
  isPlaying, 
  setIsPlaying, 
  speed, 
  setSpeed, 
  currentStep, 
  totalSteps, 
  onStepForward, 
  onStepBackward, 
  onReset 
}) {
  return (
    <div style={{
      marginTop: '25px',
      padding: '15px 25px',
      backgroundColor: 'rgba(3, 26, 99, 0.4)', 
      borderRadius: '12px',
      border: '1px solid rgba(6, 53, 201, 0.4)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: '20px'
    }}>
      {/* Левый блок */}
      <div style={{ display: 'flex', gap: '8px' }}>
        <button 
          type="button"
          onClick={onStepBackward}
          disabled={currentStep === 0 || isPlaying}
          style={{ ...buttonStyle, opacity: (currentStep === 0 || isPlaying) ? 0.4 : 1, cursor: (currentStep === 0 || isPlaying) ? 'not-allowed' : 'pointer' }}
          title="Шаг назад"
        >
          ⏮
        </button>
        
        <button 
          type="button"
          onClick={() => setIsPlaying(!isPlaying)}
          disabled={totalSteps <= 1 || currentStep === totalSteps - 1}
          style={{
            ...buttonStyle,
            backgroundColor: isPlaying ? '#ff3b30' : '#0672C9',
            color: '#fff',
            minWidth: '95px',
            opacity: (totalSteps <= 1 || (currentStep === totalSteps - 1 && !isPlaying)) ? 0.5 : 1,
            cursor: (totalSteps <= 1 || (currentStep === totalSteps - 1 && !isPlaying)) ? 'not-allowed' : 'pointer'
          }}
        >
          {isPlaying ? '⏸ Пауза' : '▶ Старт'}
        </button>

        <button 
          type="button"
          onClick={onStepForward}
          disabled={currentStep === totalSteps - 1 || isPlaying}
          style={{ ...buttonStyle, opacity: (currentStep === totalSteps - 1 || isPlaying) ? 0.4 : 1, cursor: (currentStep === totalSteps - 1 || isPlaying) ? 'not-allowed' : 'pointer' }}
          title="Шаг вперед"
        >
          ⏭
        </button>

        <button 
          type="button"
          onClick={onReset}
          style={{ ...buttonStyle, backgroundColor: '#55648a', color: '#fff' }}
          title="Сбросить в начало"
        >
          Сброс
        </button>
      </div>

      {/* Центральный блок*/}
      <div style={{ fontSize: '13px', color: '#8fa0ca', fontFamily: 'monospace' }}>
        Шаг: <strong>{totalSteps > 0 ? currentStep + 1 : 0}</strong> из {totalSteps}
      </div>

      {/* Правый блок*/}
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flex: 1, maxWidth: '260px' }}>
        <span style={{ fontSize: '13px', color: '#8fa0ca', whiteSpace: 'nowrap', fontFamily: 'monospace' }}>
          Скорость: {speed}%
        </span>
        <input 
          type="range" 
          min="10" 
          max="100" 
          value={speed} 
          onChange={(e) => setSpeed(Number(e.target.value))}
          style={{
            flex: 1,
            cursor: 'pointer',
            accentColor: '#0672C9'
          }}
        />
      </div>
    </div>
  );
}

const buttonStyle = {
  padding: '10px 16px',
  fontSize: '14px',
  fontWeight: '600',
  border: 'none',
  borderRadius: '8px',
  backgroundColor: 'rgba(255, 255, 255, 0.1)',
  color: '#D4E1F4',
  transition: 'all 0.2s',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: '5px'
};

export default Player;
