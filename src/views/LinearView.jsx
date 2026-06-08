import React, { useState, useEffect } from 'react';

function LinearView({ subView }) {
  const mode = subView === 'linear-queue' ? 'queue' : 'stack';

  const [inputValue, setInputValue] = useState('');
  const [selectedLang, setSelectedLang] = useState('cpp');
  
  // дефолт
  const [elements, setElements] = useState(['A', 'B', 'C']);
  const [error, setError] = useState('');

  useEffect(() => {
    setElements(['A', 'B', 'C']);
    setError('');
    setInputValue('');
  }, [subView]);


  // Push / Enqueue
  const handleAdd = (e) => {
    e.preventDefault();
    setError('');

    if (!inputValue.trim()) {
      setError('Ошибка: введите значение элемента.');
      return;
    }

    if (elements.length >= 8) {
      setError(mode === 'stack' ? 'Ошибка: Переполнение стека (Stack Overflow).' : 'Ошибка: Переполнение очереди (Queue Overflow).');

      return;
    }

    setElements([...elements, inputValue.trim()]);
    setInputValue('');
  };

  // Pop / Shift
  const handleRemove = () => {
    setError('');
    if (elements.length === 0) {
      setError(mode === 'stack' ? 'Ошибка: Стек пуст (Stack Underflow).' : 'Ошибка: Очередь пуста (Queue Underflow).');
      return;
    }

    if (mode === 'stack') {
      // Стек LIFO
      setElements(elements.slice(0, -1));
    } else {
      // Очередь FIFO
      setElements(elements.slice(1));
    }
  };

  // База данных кода
  const codeTemplates = {
    stack: {
      cpp: `#define MAX 1000\n\nclass Stack {\n    int top;\npublic:\n    int a[MAX];\n    Stack() { top = -1; }\n    bool push(int x) {\n        if (top >= (MAX - 1)) return false;\n        a[++top] = x;\n        return true;\n    }\n    int pop() {\n        if (top < 0) return 0;\n        return a[top--];\n        }\n};`,
      python: `class Stack:\n    def __init__(self):\n        self.stack = []\n    def push(self, item):\n        self.stack.append(item)\n    def pop(self):\n        if not self.is_empty():\n            return self.stack.pop()\n    def is_empty(self):\n        return len(self.stack) == 0`,
      js: `class Stack {\n    constructor() {\n        this.items = [];\n    }\n    push(element) {\n        this.items.push(element);\n    }\n    pop() {\n        if (this.items.length == 0) return "Underflow";\n        return this.items.pop();\n        }\n}`
    },
    queue: {
      cpp: `#define MAX 1000\nclass Queue {\n    int front, rear, size;\n    unsigned capacity;\n    int* array;\npublic:\n    Queue(unsigned c) {\n        capacity = c;\n        front = size = 0;\n        rear = capacity - 1;\n        array = new int[capacity];\n    }\n    void enqueue(int item) {\n        if (size == capacity) return;\n        rear = (rear + 1) % capacity;\n        array[rear] = item;\n        size = size + 1;\n        }\n};`,
      python: `from collections import deque\n\nclass Queue:\n    def __init__(self):\n        self.queue = deque()\n    def enqueue(self, item):\n        self.queue.append(item)\n    def dequeue(self):\n        if len(self.queue) > 0:\n            return self.queue.popleft()`,
      js: `class Queue {\n    constructor() {\n        this.items = [];\n    }\n    enqueue(element) {\n        this.items.push(element);\n    }\n    dequeue() {\n        if (this.isEmpty()) return "Underflow";\n        return this.items.shift();\n        }\n}`
    }
  };


  return (
  <div style={articleContainerStyle}>
    
    {/* ХЕДЕР */}
    <header style={headerStyle}>
      <h1 style={titleStyle}>
        {mode === 'stack' ? 'Структура стековых данных' : 'Структура очередных данных'}
      </h1>
      <div style={metaStyle}>
        <span>Модуль обучения</span>
        <span style={{ color: '#0672C9' }}>•</span>
        <span>Принцип: {mode === 'stack' ? 'LIFO (Last In First Out)' : 'FIFO (First In First Out)'}</span>
      </div>
      <hr style={dividerStyle} />
    </header>

    {/* ОПИСАНИЕ */}
    <section style={textSectionStyle}>
      <p style={paragraphStyle}>
        {mode === 'stack' 
          ? 'Стек — это линейная структура данных, которая подчиняется принципу LIFO (последним пришел - первым вышел): последний вставленный элемент извлекается первым. Это означает, что операции вставки и удаления выполняются только с одного конца.' 
          : 'Очередь — это линейная структура данных, работающая по принципу FIFO (первым пришел - первым ушел), то есть первый вставленный элемент извлекается первым. Это упорядоченный список, в котором элементы добавляются с одного конца, который называется задним (TAIL), а удаляются с другого, который называется передним (HEAD).'}
      </p>
    </section>

    {/* ИНСТРУМЕНТ ВИЗУАЛИЗАЦИИ */}
    <section style={interactiveSectionStyle}>
      <div style={sectionLabelStyle}>
        {mode === 'stack' ? 'Визуализатор операций в стеке' : 'Визуализатор операций в очереди'}
      </div>
      
      {/* Форма */}
      <div style={{ display: 'flex', gap: '15px', alignItems: 'flex-start', marginBottom: '20px' }}>
        <form onSubmit={handleAdd} style={{ display: 'flex', gap: '10px', flex: 1 }}>
          <input
            type="text"
            maxLength="2"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="Значение (напр. D)"
            style={inputStyle}
          />
          <button type="submit" style={applyButtonStyle}>
            {mode === 'stack' ? 'Push()' : 'Enqueue()'}
          </button>
        </form>

        <button 
          onClick={handleRemove} 
          style={{ ...applyButtonStyle, backgroundColor: '#ff3b30', boxShadow: '0 4px 14px rgba(255, 59, 48, 0.3)' }}
        >
          {mode === 'stack' ? 'Pop()' : 'Dequeue()'}
        </button>
      </div>

      {/* Ошибки переполнения / опустошения */}
      {error && <div style={{ color: '#ff3b30', fontSize: '14px', marginBottom: '15px', fontFamily: 'monospace' }}>{error}</div>}

      {/* Холст отрисовки */}
      <div style={{
        minHeight: '180px',
        backgroundColor: '#010b2e',
        borderRadius: '8px',
        padding: '25px',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        gap: '15px',
        border: '1px solid rgba(6, 53, 201, 0.4)'
      }}>
        {elements.length === 0 ? (
          <span style={{ color: '#6D94E6', fontStyle: 'italic' }}>Структура пуста (Underflow)</span>
        ) : (
          (mode === 'stack' ? [...elements].reverse() : elements).map((el, index) => {
            const isTop = mode === 'stack' && index === 0;
            const isHead = mode === 'queue' && index === 0;
            const isTail = mode === 'queue' && index === elements.length - 1;

            let nodeColor = 'rgba(6, 53, 201, 0.3)';
            let borderColor = 'rgba(6, 53, 201, 0.6)';
            if (isTop || isHead) { nodeColor = '#0672C9'; borderColor = '#FFFFFF'; }
            if (isTail && !isHead) { nodeColor = '#ff9500'; borderColor = '#ff9500'; }

            return (
              <div key={index} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', position: 'relative' }}>
                {isTop && <div style={pointerStyle}>TOP ↙</div>}
                {isHead && <div style={{ ...pointerStyle, color: '#0672C9' }}>HEAD ↙</div>}
                
                <div style={{
                  width: '55px',
                  height: '55px',
                  backgroundColor: nodeColor,
                  color: '#FFFFFF',
                  borderRadius: '6px',
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'center',
                  fontWeight: 'bold',
                  fontSize: '16px',
                  border: `1px solid ${borderColor}`,
                  boxShadow: isTop || isHead ? '0 0 15px #0672C9' : 'none',
                  transition: 'all 0.2s ease'
                }}>
                  {el}
                </div>

                {isTail && !isHead && <div style={{ ...pointerStyle, color: '#ff9500', marginTop: '5px' }}>↖ TAIL</div>}
              </div>
            );
          })
        )}
      </div>
    </section>

    {/* ТЕОРИЯ */}
    <section style={{ display: 'flex', flexDirection: 'column', gap: '30px', marginTop: '20px' }}>
      
      <div>
        <h4 style={sectionTitleStyle}>Принцип {mode === 'stack' ? 'LIFO' : ' FIFO'}</h4>
        <p style={paragraphStyle}>
        {mode === 'stack' 
          ? 'Принцип LIFO означает, что последний элемент, добавленный в стек, будет извлечен первым. Новые элементы всегда добавляются в конец списка. Удаление (pop) также происходит только с конца. Это обеспечивает строгий порядок: последним пришел — первым ушел.' 
          : 'Принцип FIFO гласит, что первый элемент, добавленный в очередь, будет удален или обработан первым. Таким образом, очередь — это как очередь людей, ожидающих покупки билетов, где первым обслуживается тот, кто стоит в очереди первым.'}
      </p>
      </div>

      <div>
        <h4 style={sectionTitleStyle}>Основные термины {mode === 'stack' ? 'стека' : 'очереди'}</h4>
        <ul style={listStyle}>
          {mode === 'stack' ? (
            <>
              <li><strong>Top:</strong> позиция последнего вставленного элемента. Вставка (push) и удаление (pop) всегда выполняются сверху.</li>
              <li><strong>Size:</strong> указывает на текущее количество элементов в стеке.</li>
            </>
          ) : (
            <>
              <li><strong>HEAD:</strong> позиция в очереди, готовая к обслуживанию, то есть первый элемент, который будет удален из очереди, называется началом очереди. Его также называют FRONT.</li>
              <li><strong>TAIL:</strong> позиция последнего элемента в очереди, то есть того, который был добавлен последним, называется концом очереди. Его также называют REAR.</li>
              <li><strong>Size:</strong> возвращает текущее количество элементов в очереди.</li>
              <li><strong>Capacity:</strong> возвращает максимальное количество элементов, которое может вместить очередь.</li>
            </>
          )}
        </ul>
      </div>

      <div>
        <h4 style={sectionTitleStyle}>Типы {mode === 'stack' ? 'стеков' : 'очередей'}</h4>
        
          {mode === 'stack' ? (
            <>
              <p style={paragraphStyle}><strong>Стек фиксированного размера</strong> имеет заранее заданную емкость. Когда он заполняется, добавлять в него новые элементы становится невозможно (это приводит к переполнению). Если стек пуст и мы пытаемся удалить из него элемент, это приводит к недополнению. Обычно реализуется с помощью статического массива.</p>
              <br></br>
              <p style={paragraphStyle}><strong>Стек динамического размера</strong> может автоматически увеличиваться и уменьшаться по мере необходимости. Если стек заполнен, его размер увеличивается, чтобы вместить больше элементов. По мере удаления элементов объем используемой памяти может уменьшаться. Может быть реализован с помощью: </p>
                <ul style={listStyle}>
                  <li>Связного списка → увеличивается и уменьшается естественным образом.</li> 
                  <li>Динамического массива (например, ArrayList в Java) → автоматически изменяет размер.</li>
                </ul>
            </>
          ) : (
            <>
              <p style={paragraphStyle}><strong>Простая очередь</strong> работает по принципу FIFO (первым пришел — первым обслужен). Вставка возможна только в конец. Удаление возможно только из начала. Может быть реализовано с помощью связанного списка или циклического массива.</p>
              <br></br>
              <p style={paragraphStyle}><strong>Двусторонняя очередь (Deque)</strong>, где вставка и удаление элементов могут осуществляться с обоих концов.</p>
              <br></br>
              <p style={paragraphStyle}><strong>Очередь с приоритетами</strong>, в которой каждому элементу присвоен приоритет, а удаление всегда происходит в соответствии с приоритетом (а не только по позиции).</p>
            </>
          )}
        
      </div>


      <div>
        <h4 style={sectionTitleStyle}>Стандартные операции c{mode === 'stack' ? 'о стеком' : ' очередью'}</h4>
        <ul style={listStyle}>
          {mode === 'stack' ? (
            <>
              <li><strong>push():</strong> для вставки элемента в стек.</li>
              <li><strong>pop():</strong> для удаления элемента из стека.</li>
              <li><strong>top() / peek():</strong> возвращает верхний элемент стека.</li>
              <li><strong>isEmpty():</strong> возвращает true, если стек пуст, и false в противном случае.</li>
              <li><strong>size():</strong> возвращает размер стека.</li>
            </>
          ) : (
            <>
              <li><strong>enqueue():</strong> добавляет элемент в конец очереди. Если очередь заполнена, возникает ошибка переполнения.</li>
              <li><strong>dequeue():</strong> удаляет элемент из начала очереди. Если очередь пуста, возникает ошибка переполнения.</li>
              <li><strong>front() / peek():</strong> возвращает элемент в начале очереди, не удаляя его.</li>
              <li><strong>size():</strong> возвращает количество элементов в очереди.</li>
              <li><strong>isEmpty():</strong> возвращает true, если очередь пуста, в противном случае — false.</li>
              <li><strong>isFull():</strong> возвращает true, если очередь заполнена, в противном случае — false.</li>
            </>
          )}
        </ul>
      </div>
    </section>
   
    {/* БЛОК КОДА */}
    <section style={codeSectionStyle}>
        <div style={codeHeaderStyle}>
          <div style={{ display: 'flex' }}>
            {['cpp', 'python', 'js'].map(lang => (
              <button
                key={lang}
                onClick={() => setSelectedLang(lang)}
                style={{
                  ...langButtonStyle,
                  backgroundColor: selectedLang === lang ? '#0672C9' : 'transparent',
                  color: selectedLang === lang ? '#FFFFFF' : '#6D94E6',
                  borderBottom: selectedLang === lang ? '2px solid #FFFFFF' : '2px solid transparent'
                }}
              >
                {lang === 'cpp' ? 'C++' : lang === 'python' ? 'Python' : 'JavaScript'}
              </button>
            ))}
          </div>
        </div>
        
        {/* вывод кода */}
        <div style={codeBodyStyle}>
          <pre style={codePreStyle}>
            {codeTemplates[mode] ? codeTemplates[mode][selectedLang] : ''}
          </pre>
        </div>

    </section>

  </div>
);

}

const articleContainerStyle = {
  maxWidth: '1000px',
  margin: '0 auto',
  padding: '40px 20px 120px 20px',
  fontFamily: "'Open Sans', sans-serif",
  color: '#D4E1F4',
  backgroundColor: '#031A63',
};

const headerStyle = { marginBottom: '25px' };

const titleStyle = {
  fontFamily: "'Poppins', sans-serif",
  fontSize: '2.4rem',
  color: '#FFFFFF',
  fontWeight: '700',
  marginBottom: '10px',
};

const metaStyle = { display: 'flex', gap: '15px', fontSize: '13px', color: '#6D94E6' };

const dividerStyle = {
  border: 'none',
  borderTop: '1px solid rgba(6, 53, 201, 0.3)',
  marginTop: '20px',
};

const textSectionStyle = { marginBottom: '30px' };

const paragraphStyle = { fontSize: '15px', lineHeight: '1.7', color: '#D4E1F4' };

const interactiveSectionStyle = {
  backgroundColor: 'rgba(3, 26, 99, 0.4)',
  border: '1px solid rgba(6, 53, 201, 0.4)',
  borderRadius: '12px',
  padding: '25px',
  marginBottom: '35px',
  boxShadow: '0 10px 30px rgba(6, 53, 201, 0.2)',
};

const sectionLabelStyle = {
  fontSize: '11px',
  textTransform: 'uppercase',
  color: '#6D94E6',
  fontWeight: 'bold',
  letterSpacing: '1px',
  marginBottom: '15px',
};

const inputStyle = {
  flex: 1,
  padding: '10px 14px',
  fontSize: '14px',
  backgroundColor: '#031A63',
  border: '1px solid rgba(6, 53, 201, 0.6)',
  borderRadius: '6px',
  color: '#FFFFFF',
  outline: 'none',
};

const applyButtonStyle = {
  padding: '10px 20px',
  backgroundColor: '#0672C9',
  color: '#FFFFFF',
  border: 'none',
  borderRadius: '6px',
  fontWeight: 'bold',
  cursor: 'pointer',
  boxShadow: '0 4px 14px rgba(6, 114, 201, 0.3)',
  transition: 'background-color 0.2s',
};

const langButtonStyle = {
  padding: '12px 20px',
  fontSize: '13px',
  fontWeight: '600',
  border: 'none',
  cursor: 'pointer',
  transition: 'all 0.2s',
};

const playerWrapperStyle = {
  borderTop: '1px solid rgba(6, 53, 201, 0.2)',
  paddingTop: '15px',
  marginTop: '20px'
};

const sectionTitleStyle = {
  fontFamily: "'Poppins', sans-serif",
  fontSize: '20px',
  color: '#FFFFFF',
  fontWeight: '600',
  marginBottom: '12px'
};

const listStyle = {
  paddingLeft: '22px',
  margin: 0,
  fontSize: '15px',
  lineHeight: '1.8',
  color: '#D4E1F4',
  display: 'flex',
  flexDirection: 'column',
  gap: '8px',
  listStylePosition: 'inside'
};

const pointerStyle = {
  fontSize: '11px',
  fontWeight: 'bold',
  color: '#6D94E6',
  marginBottom: '6px',
  fontFamily: 'monospace'
};

const codeSectionStyle = {
  border: '1px solid rgba(6, 53, 201, 0.4)',
  borderRadius: '12px',
  overflow: 'hidden',
  marginBottom: '35px',
  marginTop: '30px'
};

const codeHeaderStyle = {
  backgroundColor: 'rgba(1, 11, 46, 0.8)',
  borderBottom: '1px solid rgba(6, 53, 201, 0.4)',
  padding: '0 15px',
};

const codeBodyStyle = {
  backgroundColor: '#010b2e',
  padding: '20px',
};

const codePreStyle = {
  margin: 0,
  color: '#D4E1F4',
  fontFamily: "'Courier New', monospace",
  fontSize: '13px',
  lineHeight: '1.6',
  overflowX: 'auto',
  whiteSpace: 'pre-wrap',
};



export default LinearView;
