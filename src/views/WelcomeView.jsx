import React from 'react';

function WelcomeView({ onSelectModule }) {
  const modules = [
    {
      id: 'sorting',
      title: 'Сортировки массивов',
      desc: 'Изучите эволюцию алгоритмов упорядочивания данных. От пошагового разбора Пузырька и Выбора до высокоэффективного разделения Быстрой сортировки (Quick Sort).',
      badge: '3 алгоритма • Анализ сложности'
    },
    {
      id: 'linear',
      title: 'Линейные структуры',
      desc: 'Освойте принципы динамического управления памятью. Интерактивные тренажеры работы Стека по правилу LIFO и Очереди по правилу FIFO.',
      badge: '2 структуры • Живой симулятор'
    },
    {
      id: 'graph',
      title: 'Графы и Обходы',
      desc: 'Погрузитесь в топологию сетей и связанных узлов. Интерактивная пошаговая визуализация обходов графа в ширину (BFS) и в глубину (DFS) с тригонометрическим рендерингом.',
      badge: '2 обхода • Сравнительный анализ'
    }
  ];

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      flexDirection: 'column',
      width: '100%',
      position: 'relative'
    }}>
      
      <section style={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '80px 20px 40px 20px',
        textAlign: 'center',
        animation: 'fadeInUp 0.6s ease'
      }}>
        {/* Логотип */}
        <div style={{ marginBottom: '25px', display: 'flex', justifyContent: 'center' }}>
          <svg 
            width="90" 
            height="115" 
            viewBox="0 0 33 47" 
            fill="none" 
            xmlns="http://www.w3.org/2000/svg"
            style={{ filter: 'drop-shadow(0 0 20px rgba(109, 148, 230, 0.65))' }}
          >
            <path d="M11.3902 38.0532L5.19024 42.3918L12.0001 46.0241M11.3902 38.0532L12.0001 46.0241M11.3902 38.0532L26.6361 29.2752M11.3902 38.0532L11.5935 26.2483M11.3902 38.0532L3.15746 19.3965M11.3902 38.0532L19.623 20.1945M12.0001 46.0241L26.5345 43.9053L31.5148 37.0443L28.5673 27.2573M12.0001 46.0241L26.6361 29.2752M28.5673 27.2573L26.6361 29.2752M28.5673 27.2573L19.623 20.1945M11.5935 26.2483L9.4591 24.5147M11.5935 26.2483L13.5247 24.634M0.921391 10.7102L0.514833 17.1676L3.15746 19.3965M0.921391 10.7102L3.56401 9.08055M0.921391 10.7102V3.04203M0.921391 10.7102L2.7509 13.3335M9.4591 24.5147L11.4919 23.0196L13.0889 24.2879M9.4591 24.5147L2.7509 13.3335M9.4591 24.5147L3.15746 19.3965M13.5247 24.634L19.8263 19.1855M13.5247 24.634L13.0889 24.2879M21.6342 11.3156L22.5706 16.5622L19.8263 19.1855M21.6342 11.3156L17.1837 8.15127M21.6342 11.3156V3.64741M21.6342 11.3156L19.3181 14.9479M14.846 6.57342L20.6394 2.43665M14.846 6.57342L17.1837 8.15127M14.846 6.57342L18.4741 9.06876L21.6342 3.64741M14.846 6.57342H11.3902M20.6394 2.43665L21.6558 1.62947L21.6342 3.64741M20.6394 2.43665L17.1837 8.15127M7.83287 6.57342L4.98696 8.20306M7.83287 6.57342L2.34434 2.13396M7.83287 6.57342H11.3902M3.56401 9.08055L0.921391 3.04203M3.56401 9.08055L4.98696 8.20306M0.921391 3.04203V1.02409L2.34434 2.13396M4.98696 8.20306L2.34434 2.13396M11.3902 6.57342V18.2775M11.3902 18.2775L19.3181 14.9479M11.3902 18.2775L2.7509 13.3335M19.3181 14.9479L14.7443 21.9097L13.0889 24.2879M19.8263 19.1855L19.623 20.1945" stroke="url(#sidebarFoxGrad)"/>
            <defs>
              <linearGradient id="sidebarFoxGrad" x1="16.0148" y1="1.02409" x2="16.0148" y2="46.0241" gradientUnits="userSpaceOnUse">
                <stop stopColor="white" stopOpacity={0.91}/>
                <stop offset="0.471154" stopColor="#6D94E6" stopOpacity={0.86}/>
              </linearGradient>
            </defs>
          </svg>
        </div>


        <h1 style={{
          fontFamily: 'var(--font-heading)',
          fontSize: 'clamp(2.2rem, 5vw, 3.5rem)',
          color: 'var(--color-text-on-accent)',
          marginBottom: '15px',
          lineHeight: '1.2',
          fontWeight: '700'
        }}>
          DataSandbox
        </h1>
        
        <p style={{
          fontFamily: 'var(--font-subheading)',
          fontSize: 'clamp(1rem, 2vw, 1.2rem)',
          color: 'var(--color-text-primary)',
          maxWidth: '750px',
          marginBottom: '50px',
          lineHeight: '1.6',
          opacity: 0.95
        }}>
          Интерактивная образовательная экосистема для изучения структур данных и алгоритмов. Каждая лекция объединяет в себе теоретический базис, живые листинги кода и интерактивные тренажеры пошаговой трассировки памяти.
        </p>

        {/* СЕТКА УЧЕБНЫХ МОДУЛЕЙ */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))',
          gap: '25px',
          width: '100%',
          maxWidth: '1050px',
          margin: '0 auto 40px auto'
        }}>
          {modules.map((mod) => (
            <div
              key={mod.id}
              onClick={() => onSelectModule(mod.id)}
              style={{
                background: 'rgba(3, 26, 99, 0.4)',
                border: '1px solid rgba(6, 53, 201, 0.4)',
                borderRadius: '16px',
                padding: '30px 25px',
                textAlign: 'left',
                cursor: 'pointer',
                transition: 'all 0.3s ease',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                boxShadow: '0 10px 30px rgba(1, 11, 46, 0.4)'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = 'var(--color-accent-secondary)';
                e.currentTarget.style.transform = 'translateY(-5px)';
                e.currentTarget.style.boxShadow = '0 15px 35px rgba(6, 53, 201, 0.3)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = 'rgba(6, 53, 201, 0.4)';
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 10px 30px rgba(1, 11, 46, 0.4)';
              }}
            >
              <div>
                <span style={{
                  fontSize: '11px',
                  fontWeight: 'bold',
                  color: 'var(--color-accent-secondary)',
                  letterSpacing: '1px',
                  textTransform: 'uppercase',
                  display: 'block',
                  marginBottom: '8px'
                }}>
                  {mod.badge}
                </span>
                <h3 style={{
                  fontFamily: 'var(--font-subheading)',
                  fontSize: '1.35rem',
                  color: 'var(--color-text-on-accent)',
                  marginBottom: '12px',
                  fontWeight: '600'
                }}>
                  {mod.title}
                </h3>
                <p style={{
                  fontSize: '14px',
                  color: 'var(--color-text-primary)',
                  lineHeight: '1.6',
                  opacity: 0.85
                }}>
                  {mod.desc}
                </p>
              </div>

              <div style={{
                marginTop: '30px',
                color: 'var(--color-accent-secondary)',
                fontWeight: 'bold',
                fontSize: '13.5px',
                display: 'flex',
                alignItems: 'center',
                gap: '5px'
              }}>
                Открыть модуль обучения →
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ПОДВАЛ */}
      <footer style={{
        padding: '25px 20px',
        borderTop: '1px solid rgba(6, 53, 201, 0.2)',
        textAlign: 'center',
        backgroundColor: '#010b2e',
        marginTop: 'auto'
      }}>
        <div style={{
          maxWidth: '1050px',
          margin: '0 auto',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '15px',
          fontSize: '13px',
          color: 'var(--color-accent-secondary)'
        }}>
          <span style={{ fontFamily: 'var(--font-body)' }}>
            © 2026 DataSandbox. Все права защищены. Курсовой проект.
          </span>
          <span style={{ fontFamily: 'monospace' }}>
            Связь: hello@datasandbox.dev
          </span>
        </div>
      </footer>

    </div>
  );
}

export default WelcomeView;
