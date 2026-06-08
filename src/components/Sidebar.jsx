import React, { useState } from 'react';

function Sidebar({ currentView, onViewChange, onBackToWelcome }) {
  const [activeCategory, setActiveCategory] = useState('sorting');

  const menuStructure = [
    {
      id: 'sorting',
      title: 'Сортировки массивов',
      items: [
        { id: 'sorting-theory', label: 'Сортировка пузырьком' },
        { id: 'sorting-selection', label: 'Сортировка выбором' }, 
        { id: 'sorting-quick', label: 'Быстрая сортировка' },
        { id: 'sorting-analysis', label: 'Анализ эффективности' }
      ]
    },
    {
      id: 'linear',
      title: 'Линейные структуры данных',
      items: [
        { id: 'linear-stack', label: 'Стек (LIFO)' },
        { id: 'linear-queue', label: 'Очередь (FIFO)' }
      ]
    },
    {
      id: 'graph',
      title: 'Сетевые структуры данных',
      items: [
        { id: 'graph-theory', label: 'Теория графов' },
        { id: 'graph-bfs', label: 'Обход в ширину (BFS)' },
        { id: 'graph-dfs', label: 'Обход в глубину (DFS)' }, 
        { id: 'graph-analysis', label: 'Анализ обходов' }
      ]
    }
  ];

  const handleCategoryClick = (catId) => {
    setActiveCategory(catId);

    const foundCategory = menuStructure.find(cat => cat.id === catId);
    
    if (foundCategory && foundCategory.items && foundCategory.items.length > 0) {
      onViewChange(foundCategory.items[0].id);
    }
  };

    // при смене экранов извне
  React.useEffect(() => {
    if (!currentView) return;

    if (currentView.startsWith('sorting-')) {
      setActiveCategory('sorting');
    } else if (currentView.startsWith('linear-')) {
      setActiveCategory('linear');
    } else if (currentView.startsWith('graph-')) {
      setActiveCategory('graph');
    }
  }, [currentView]);




  return (
    <div style={{
      width: '280px',
      backgroundColor: '#031131',
      height: '100vh',
      position: 'sticky',
      top: 0,
      left: 0,
      display: 'flex',
      flexDirection: 'column',
      borderRight: '1px solid rgba(255,255,255,0.05)',
      padding: '25px 15px',
      boxSizing: 'border-box',
      userSelect: 'none',
      flexShrink: 0,
      zIndex: 100
    }}>
      
      {/* логотип */}
      <div 
        onClick={onBackToWelcome}
        style={{ 
          marginBottom: '40px', 
          paddingLeft: '10px',
          cursor: 'pointer',
          display: 'inline-block',
          transition: 'opacity 0.2s',
          width: '100%'
        }}
        onMouseEnter={(e) => e.currentTarget.style.opacity = 0.8}
        onMouseLeave={(e) => e.currentTarget.style.opacity = 1}
      >
        <h2 style={{ 
          color: '#fff', 
          fontSize: '28px', 
          margin: 0, 
          fontFamily: 'var(--font-heading)',
          letterSpacing: '0.5px',
          display: 'flex',
          alignItems: 'center',
          gap: '12px'
        }}>
          DataSandbox 
          <svg 
            width="36" 
            height="36" 
            viewBox="0 0 24 26" 
            fill="none" 
            xmlns="http://w3.org"
            style={{ 
              display: 'inline-block', 
              verticalAlign: 'middle',
              filter: 'drop-shadow(0 0 5px rgba(109, 148, 230, 0.8))'
            }}
          >
            <path d="M11.5935 26.2483L9.4591 24.5147M11.5935 26.2483L13.5247 24.634M0.921391 10.7102L0.514833 17.1676L3.15746 19.3965M0.921391 10.7102L3.56401 9.08055M0.921391 10.7102V3.04203M0.921391 10.7102L2.7509 13.3335M9.4591 24.5147L11.4919 23.0196L13.0889 24.2879M9.4591 24.5147L2.7509 13.3335M9.4591 24.5147L3.15746 19.3965M13.5247 24.634L19.8263 19.1855M13.5247 24.634L13.0889 24.2879M21.6342 11.3156L22.5706 16.5622L19.8263 19.1855M21.6342 11.3156L17.1837 8.15127M21.6342 11.3156V3.64741M21.6342 11.3156L19.3181 14.9479M14.846 6.57342L20.6394 2.43665M14.846 6.57342L17.1837 8.15127M14.846 6.57342L18.4741 9.06876L21.6342 3.64741M14.846 6.57342H11.3902M20.6394 2.43665L21.6558 1.62947L21.6342 3.64741M20.6394 2.43665L17.1837 8.15127M7.83287 6.57342L4.98696 8.20306M7.83287 6.57342L2.34434 2.13396M7.83287 6.57342H11.3902M3.56401 9.08055L0.921391 3.04203M3.56401 9.08055L4.98696 8.20306M0.921391 3.04203V1.02409L2.34434 2.13396M4.98696 8.20306L2.34434 2.13396M11.3902 6.57342V18.2775M11.3902 18.2775L19.3181 14.9479M11.3902 18.2775L2.7509 13.3335M19.3181 14.9479L14.7443 21.9097L13.0889 24.2879M19.8263 19.1855L19.623 20.1945" 
              stroke="url(#sidebarFoxHeadGrad)"
            />
            <defs>
              <linearGradient id="sidebarFoxHeadGrad" x1="11" y1="1" x2="11" y2="26" gradientUnits="userSpaceOnUse">
                <stop stopColor="white" stopOpacity={0.91}/>
                <stop offset="0.471154" stopColor="#6D94E6" stopOpacity={0.86}/>
              </linearGradient>
            </defs>
          </svg>
        </h2>
      </div>



      {/* дерево навигации */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '12px', overflowY: 'auto' }}>
        {menuStructure.map((cat) => {
          const isCatExpanded = activeCategory === cat.id;
          
          const isCatContainsActiveItem = cat.items.some(item => item.id === currentView);

          return (
            <div key={cat.id} style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              
              {/* колонка-заголовок */}
              <div 
                onClick={() => handleCategoryClick(cat.id)}
                style={{
                  padding: '12px',
                  color: isCatContainsActiveItem ? '#fff' : '#8fa0ca',
                  fontWeight: '600',
                  fontSize: '14px',
                  cursor: 'pointer',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  borderRadius: '8px',
                  backgroundColor: isCatContainsActiveItem ? 'rgba(6, 114, 201, 0.2)' : 'rgba(255,255,255,0.02)',
                  border: isCatContainsActiveItem ? '1px solid rgba(6, 114, 201, 0.4)' : '1px solid transparent',
                  transition: 'all 0.2s ease'
                }}
                onMouseEnter={(e) => {
                  if (!isCatContainsActiveItem) e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.05)';
                }}
                onMouseLeave={(e) => {
                  if (!isCatContainsActiveItem) e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.02)';
                }}
              >
                <span style={{ color: isCatContainsActiveItem ? '#fff' : undefined }}>{cat.title}</span>
                <span style={{ 
                  fontSize: '10px', 
                  color: isCatContainsActiveItem ? '#fff' : '#8fa0ca', 
                  transition: 'transform 0.2s', 
                  transform: isCatExpanded ? 'rotate(90deg)' : 'rotate(0deg)' 
                }}>
                  ▶
                </span>
              </div>

              {/* ссылки-пункты*/}
              {isCatExpanded && (
                <div style={{ 
                  display: 'flex', 
                  flexDirection: 'column', 
                  gap: '2px', 
                  paddingLeft: '12px',
                  borderLeft: '1px solid rgba(255,255,255,0.05)',
                  marginLeft: '6px',
                  marginTop: '2px'
                }}>
                  {cat.items.map((item) => {
                    const isItemActive = currentView === item.id;
                    return (
                      <button
                        key={item.id}
                        onClick={() => onViewChange(item.id)}
                        style={{
                          padding: '8px 12px',
                          textAlign: 'left',
                          backgroundColor: 'transparent',
                          color: isItemActive ? '#0d85e7' : '#6c7c9c',
                          border: 'none',
                          borderLeft: isItemActive ? '2px solid #0d85e7' : '2px solid transparent',
                          borderRadius: '0 6px 6px 0',
                          cursor: 'pointer',
                          fontSize: '13px',
                          fontWeight: isItemActive ? '600' : 'normal',
                          transition: 'all 0.15s ease',
                          paddingLeft: isItemActive ? '14px' : '12px'
                        }}
                        onMouseEnter={(e) => { if(!isItemActive) e.currentTarget.style.color = '#fff'; }}
                        onMouseLeave={(e) => { if(!isItemActive) e.currentTarget.style.color = '#6c7c9c'; }}
                      >
                        {item.label}
                      </button>
                    );
                  })}
                </div>
              )}

            </div>
          );
        })}
      </div>

      {/* возврат в меню */}
      <button
        onClick={onBackToWelcome}
        style={{
          padding: '12px',
          backgroundColor: 'rgba(255, 255, 255, 0.03)',
          color: '#8fa0ca',
          border: '1px solid rgba(109, 148, 230, 0.2)',
          borderRadius: '8px',
          cursor: 'pointer',
          fontSize: '13px',
          fontWeight: '600',
          marginTop: '20px',
          transition: 'all 0.2s ease',
          textAlign: 'center'
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.backgroundColor = 'rgba(109, 148, 230, 0.08)';
          e.currentTarget.style.color = '#fff';
          e.currentTarget.style.borderColor = 'rgba(109, 148, 230, 0.4)';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.03)';
          e.currentTarget.style.color = '#8fa0ca';
          e.currentTarget.style.borderColor = 'rgba(109, 148, 230, 0.2)';
        }}
      >
        На главную
      </button>

    </div>
  );
}

export default Sidebar;

