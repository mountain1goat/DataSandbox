import React, { useState, useEffect, useRef  } from 'react';
import Player from '../components/Player';

function GraphView({ subView }) {
  const mode = subView === 'graph-bfs' ? 'bfs' : subView === 'graph-dfs' ? 'dfs' : subView === 'graph-analysis' ? 'analysis' : 'theory';


  const [edgesInput, setEdgesInput] = useState('1-2, 2-3, 2-4, 3-5, 4-5');

  const [graphData, setGraphData] = useState({
    '1': ['2'],
    '2': ['1', '3', '4'],
    '3': ['2', '5'],
    '4': ['2', '5'],
    '5': ['3', '4']
  });

  const [error, setError] = useState('');

  // Флаг ориентированности графа (true - ориентированный, false - обычный взаимный)
  const [isDirected, setIsDirected] = useState(false);


  // Состояния для управления анимацией
  const [steps, setSteps] = useState([]);
  const [currentStep, setCurrentStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(50); 
  const graphLogRef = useRef(null);

  // При смене режима, структуры графа или типа направленности
  useEffect(() => {
    const nodeKeys = Object.keys(graphData);
    if (nodeKeys.length === 0) return;

    const firstNode = nodeKeys[0];

    if (mode === 'bfs') {
      generateBFSSteps(firstNode, graphData);
    } else if (mode === 'dfs') {
      generateDFSSteps(firstNode, graphData);
    }

    setIsPlaying(false);
    setCurrentStep(0);
  }, [subView, graphData, isDirected, mode]); 



  // АВТОПЛЕЕР СКОРОСТИ АНИМАЦИИ 
  useEffect(() => {
    let timer = null;

    if (isPlaying) {
      const intervalTime = Math.max(100, 1600 - (speed * 15));

      timer = setInterval(() => {
        setCurrentStep((prev) => {
          if (prev < steps.length - 1) {
            return prev + 1;
          } else {
            setIsPlaying(false);
            return prev;
          }
        });
      }, intervalTime);
    }

    return () => {
      if (timer) clearInterval(timer);
    };
  }, [isPlaying, speed, steps.length]);

  // скролл к последнему шагу
  useEffect(() => {
    const container = graphLogRef.current;
    if (container) {
      container.scrollTop = container.scrollHeight;
    }
  }, [currentStep]);


  const applyGraph = (inputStr, directed) => {
    setError('');

    // Проверка формата
    const validPattern = /^[0-9\-,\s]+$/;
    if (!validPattern.test(inputStr)) {
      setError('Ошибка: Используйте только цифры, дефисы и запятые. Пример: 1-2, 2-3');
      return;
    }

    const adjList = {};
    const pairs = inputStr.split(',').map(p => p.trim()).filter(p => p !== '');

    for (let pair of pairs) {
      const nodes = pair.split('-');
      if (nodes.length !== 2 || !nodes[0] || !nodes[1]) {
        setError(`Ошибка в паре "${pair}". Формат должен быть: Нода1-Нода2`);
        return;
      }

      const u = nodes[0].trim();
      const v = nodes[1].trim();

      if (!adjList[u]) adjList[u] = [];
      if (!adjList[v]) adjList[v] = [];

      if (!adjList[u].includes(v)) adjList[u].push(v);

      if (!directed) {
        if (!adjList[v].includes(u)) adjList[v].push(u);
      }
    }

    setGraphData(adjList);
    const firstNode = Object.keys(adjList)[0];
    if (mode === 'bfs') generateBFSSteps(firstNode, adjList);
    if (mode === 'dfs') generateDFSSteps(firstNode, adjList);
  };

  const handleParseGraph = (e) => {
    e.preventDefault();
    applyGraph(edgesInput, isDirected);
  };

  
  // обход в ширину (BFS)
  const generateBFSSteps = (startNode, currentGraph) => {
    const generatedSteps = [];
    const visited = new Set();
    const queue = [];

    if (!startNode || !currentGraph[startNode]) {
      const allNodes = Object.keys(currentGraph);
      if (allNodes.length === 0) return;
      startNode = allNodes[0];
    }

    queue.push(startNode);
    visited.add(startNode);

    generatedSteps.push({
      currentNode: startNode,
      visited: [...visited],
      structure: [...queue],
      description: `Инициализация BFS со стартовой вершины [ ${startNode} ]. Она помечается как посещенная и помещается в начало очереди.`
    });

    // Защита, бесконечный цикл
    let safetyCounter = 0;
    while (queue.length > 0 && safetyCounter < 100) {
      safetyCounter++;
      const u = queue.shift();

      generatedSteps.push({
        currentNode: u,
        visited: [...visited],
        structure: [...queue],
        description: `Извлекаем фронтальный узел [ ${u} ] из очереди для анализа его смежных связей.`
      });

      const neighbors = currentGraph[u] || [];

      if (neighbors.length === 0) {
        generatedSteps.push({
          currentNode: u,
          visited: [...visited],
          structure: [...queue],
          description: `У вершины [ ${u} ] нет исходящих путей ${isDirected ? '(стрелок)' : 'или смежных ребер'}. Возвращаемся к очереди.`
        });
      }

      for (const v of neighbors) {
        if (!visited.has(v)) {
          visited.add(v);
          queue.push(v);
          generatedSteps.push({
            currentNode: u,
            visited: [...visited],
            structure: [...queue],
            description: `Обнаружен новый смежный узел [ ${v} ]. Переходим по ребру ${u} → ${v}. Помечаем [ ${v} ] и добавляем в хвост очереди.`
          });
        } else {
          generatedSteps.push({
            currentNode: u,
            visited: [...visited],
            structure: [...queue],
            description: `Смежный узел [ ${v} ] уже исследовался ранее. Игнорируем дублирующий маршрут.`
          });
        }
      }
    }

    generatedSteps.push({
      currentNode: null,
      visited: [...visited],
      structure: [],
      description: `Очередь пуста. Обход в ширину (BFS) успешно завершен. Всего пройдено вершин: ${visited.size}.`
    });

    setSteps(generatedSteps);
    setCurrentStep(0);
  };
  // обход в глубину (DFS)
  const generateDFSSteps = (startNode, currentGraph) => {
    const generatedSteps = [];
    const visited = new Set();
    const stack = [];

    if (!startNode || !currentGraph[startNode]) {
      const allNodes = Object.keys(currentGraph);
      if (allNodes.length === 0) return;
      startNode = allNodes[0];
    }

    stack.push(startNode);

    generatedSteps.push({
      currentNode: null,
      visited: [...visited],
      structure: [...stack],
      description: `Инициализация DFS. Помещаем стартовую вершину [ ${startNode} ] на вершину системного стека.`
    });

    let safetyCounter = 0;
    while (stack.length > 0 && safetyCounter < 100) {
      safetyCounter++;
      const u = stack.pop();

      if (!visited.has(u)) {
        visited.add(u);
        generatedSteps.push({
          currentNode: u,
          visited: [...visited],
          structure: [...stack],
          description: `Извлекаем [ ${u} ] с вершины стека. Фиксируем ее как посещенную и погружаемся глубже.`
        });

        const neighbors = [...(currentGraph[u] || [])].reverse();

        if (neighbors.length === 0) {
          generatedSteps.push({
            currentNode: u,
            visited: [...visited],
            structure: [...stack],
            description: `Вершина [ ${u} ] является тупиковой (нет исходящих ребер/стрелок). Происходит возврат по стеку (backtracking).`
          });
        }

        for (const v of neighbors) {
          if (!visited.has(v)) {
            stack.push(v);
            generatedSteps.push({
              currentNode: u,
              visited: [...visited],
              structure: [...stack],
              description: `Путь к [ ${v} ] открыт. Помещаем смежную вершину [ ${v} ] на вершину стека для последующего раскрытия.`
            });
          }
        }
      } else {
        generatedSteps.push({
          currentNode: u,
          visited: [...visited],
          structure: [...stack],
          description: `Вершина [ ${u} ] уже была извлечена и посещена ранее. Извлекаем ее без повторной обработки.`
        });
      }
    }

    generatedSteps.push({
      currentNode: null,
      visited: [...visited],
      structure: [],
      description: `Системный стек пуст. Погружение и обход в глубину (DFS) завершены. Посещено узлов: ${visited.size}.`
    });

    setSteps(generatedSteps);
    setCurrentStep(0);
  };


  // сброс анимации
  const handleReset = () => {
    setIsPlaying(false);
    setCurrentStep(0);
  };

  const [selectedLang, setSelectedLang] = useState('cpp');

  // База данных кода 
  const graphCodeTemplates = {
    matrix: {
      cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\n\nvoid addEdge(vector<vector<int>>& mat, int u, int v) {\n    mat[u][v] = 1;\n    mat[v][u] = 1; // если граф неориентированный\n}`,
      java: `public class Graph {\n    static void addEdge(int[][] mat, int u, int v) {\n        mat[u][v] = 1;\n        mat[v][u] = 1;\n    }\n}`,
      python: `def addEdge(mat, u, v):\n    mat[u][v] = 1\n    mat[v][u] = 1`,
      js: `function addEdge(mat, u, v) {\n    mat[u][v] = 1;\n    mat[v][u] = 1;\n}`
    },
    list: {
      cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\n\nvoid addEdge(vector<vector<int>>& adj, int u, int v) {\n    adj[u].push_back(v);\n    adj[v].push_back(u);\n}`,
      java: `import java.util.ArrayList;\n\nvoid addEdge(ArrayList<ArrayList<Integer>> adj, int u, int v) {\n    adj.get(u).add(v);\n    adj.get(v).add(u);\n}`,
      python: `def addEdge(adj, u, v):\n    adj[u].append(v)\n    adj[v].append(u)`,
      js: `const graphData = {\n  '1': ['2'],\n  '2': ['1', '3', '4']\n};\nconst addEdge = (u, v) => graphData[u]?.push(v);`
    },
    bfs: {
      cpp: `#include <iostream>\n#include <vector>\n#include <queue>\nusing namespace std;\n\nvoid bfs(int src, vector<vector<int>>& adj, int V) {\n    vector<bool> visited(V, false);\n    queue<int> q;\n    visited[src] = true;\n    q.push(src);\n    while(!q.empty()) {\n        int curr = q.front(); q.pop();\n        cout << curr << " ";\n        for(int x : adj[curr]) {\n            if(!visited[x]) {\n                visited[x] = true; q.push(x);\n            }\n        }\n    }\n}`,
      java: `import java.util.*;\n\nvoid bfs(int src, ArrayList<ArrayList<Integer>> adj, int V) {\n    boolean[] visited = new boolean[V];\n    Queue<Integer> q = new LinkedList<>();\n    visited[src] = true; q.add(src);\n    while(!q.isEmpty()) {\n        int curr = q.poll();\n        System.out.print(curr + " ");\n        for(int x : adj.get(curr)) {\n            if(!visited[x]) {\n                visited[x] = true; q.add(x);\n            }\n        }\n    }\n}`,
      python: `from collections import deque\n\ndef bfs(src, adj):\n    visited = [False] * len(adj)\n    q = deque([src])\n    visited[src] = True\n    while q:\n        curr = q.popleft()\n        print(curr, end=" ")\n        for x in adj[curr]:\n            if not visited[x]:\n                visited[x] = True\n                q.append(x)`,
      js: `function bfs(src, adj) {\n    const visited = new Array(adj.length).fill(false);\n    const q = [src];\n    visited[src] = true;\n    while(q.length > 0) {\n        const curr = q.shift();\n        console.log(curr);\n        for(let x of adj[curr]) {\n            if(!visited[x]) {\n                visited[x] = true; q.push(x);\n            }\n        }\n    }\n}`
    },
    dfs: {
      cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\n\nvoid dfsRec(int s, vector<vector<int>>& adj, vector<bool>& visited) {\n    visited[s] = true;\n    cout << s << " ";\n    for(int x : adj[s])\n        if(!visited[x]) dfsRec(x, adj, visited);\n}\n\nvoid dfs(vector<vector<int>>& adj, int V) {\n    vector<bool> visited(V, false);\n    dfsRec(0, adj, visited);\n}`,
      java: `import java.util.ArrayList;\n\nvoid dfsRec(int s, ArrayList<ArrayList<Integer>> adj, boolean[] visited) {\n    visited[s] = true;\n    System.out.print(s + " ");\n    for(int x : adj.get(s))\n        if(!visited[x]) dfsRec(x, adj, visited);\n}`,
      python: `def dfsRec(adj, visited, s):\n    visited[s] = True\n    print(s, end=" ")\n    for i in adj[s]:\n        if not visited[i]:\n            dfsRec(adj, visited, i)\n\ndef dfs(adj):\n    visited = [False] * len(adj)\n    dfsRec(adj, visited, 0)`,
      js: `function dfsRec(adj, visited, s) {\n    visited[s] = true;\n    console.log(s);\n    for(let i of adj[s]) {\n        if(!visited[i]) dfsRec(adj, visited, i);\n    }\n}\nfunction dfs(adj) {\n    const visited = new Array(adj.length).fill(false);\n    dfsRec(adj, visited, 0);\n}`
    }
  };




  return (
    <div style={articleContainerStyle}>
      <h1 style={{ margin: '0 0 10px 0', color: '#fff' }}>
        {mode === 'bfs' && 'Обход графа в ширину (BFS)'}
        {mode === 'dfs' && 'Обход графа в глубину (DFS)'}
        {mode === 'theory' && 'Графы: Понятия и представления'}
        {mode === 'analysis' && 'Анализ эффективности обходов'}
      </h1>
      <p style={{ color: '#8fa0ca', marginBottom: '25px' }}>
        {mode === 'bfs' && 'Алгоритм BFS (Breadth-First Search) использует Очередь (FIFO) для пошагового исследования смежных вершин.'}
        {mode === 'dfs' && 'Алгоритм DFS (Depth-First Search) использует Стек (LIFO) для продвижения вглубь графа до упора.'}
        {mode === 'theory' && 'Основные определения теории графов, способы хранения матриц смежности и списков ребер.'}
        {mode === 'analysis' && 'Сравнительный анализ вычислительной сложности алгоритмов обхода O(V + E) на различных структурах.'}
      </p>

      {/* ТЕОРИЯ */}
      {mode === 'theory' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '30px', marginTop: '10px' }}>
          
          <div>
            <h4 style={sectionTitleStyle}>Концепция сетевых структур </h4>
            <p style={paragraphStyle}>
              Граф — это нелинейная структура данных, представляющая собой совокупность множества вершин (узлов) и множества ребер (связей). Более формально граф обозначается как G(V, E), где V — множество вершин, а E — множество соединяющих их ребер.
            </p>
          </div>

          <div>
            <h4 style={sectionTitleStyle}>Основные термины и виды связей</h4>
            <ul style={listStyle}>
              <li><strong>Вершина (Vertex / Node):</strong> информационный элемент, хранящий базовые данные.</li>
              <li><strong>Ребро (Edge):</strong> линия или дуга связи, соединяющая две смежные вершины.</li>
              <li><strong>Неориентированный граф:</strong> ребра представляют собой двунаправленную связь (движение возможно в обе стороны).</li>
              <li><strong>Ориентированный граф (Орграф):</strong> ребра имеют строгий вектор направления связей (стрелки).</li>
            </ul>
          </div>

          <div>
            <h4 style={sectionTitleStyle}>Способы программного представления</h4>
            <p style={{ ...paragraphStyle, marginBottom: '15px' }}>
              Существует два наиболее распространенных способа представить граф в памяти компьютера:
            </p>
            
            <div style={{
              backgroundColor: 'rgba(3, 26, 99, 0.4)',
              border: '1px solid rgba(6, 53, 201, 0.4)',
              borderRadius: '12px',
              padding: '20px',
              boxShadow: '0 10px 30px rgba(6, 53, 201, 0.1)',
            }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px', color: '#D4E1F4' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid rgba(6, 53, 201, 0.4)', textTransform: 'uppercase', fontSize: '11px', color: '#6D94E6', fontWeight: 'bold' }}>
                    <th style={{ textAlign: 'left', padding: '10px 8px' }}>Критерий оценки</th>
                    <th style={{ textAlign: 'left', padding: '10px 8px' }}>Матрица смежности (V \times V)</th>
                    <th style={{ textAlign: 'left', padding: '10px 8px' }}>Список смежности (V + E)</th>
                  </tr>
                </thead>
                <tbody>
                  <tr style={{ borderBottom: '1px solid rgba(6, 53, 201, 0.2)' }}>
                    <td style={{ padding: '12px 8px', fontWeight: 'bold' }}>Память</td>
                    <td style={{ padding: '12px 8px',  }}>Квадратичная O(V^2)<br></br>избыточна для разреженных сетей</td>
                    <td style={{ padding: '12px 8px',  }}>Линейная O(V + E)<br></br>выделяется под существующие ребра</td>
                  </tr>
                  <tr>
                    <td style={{ padding: '12px 8px', fontWeight: 'bold' }}>Связь (u, v)</td>
                    <td style={{ padding: '12px 8px', }}>Мгновенно за константное время O(1)</td>
                    <td style={{ padding: '12px 8px', }}>Перебором за линейное время O(Degree(u))</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* Блок кода */}
          <div>
            <h4 style={sectionTitleStyle}>Программная реализация представлений</h4>
            
            {/* Матрица смежности */}
            <div style={{ marginBottom: '20px' }}>
              <div style={{ fontSize: '13px', color: '#6D94E6', marginBottom: '8px', fontWeight: 'bold' }}>Двумерный массив (Adjacency Matrix)</div>
              <section style={codeSectionStyle}>
                <div style={codeHeaderStyle}>
                  <div style={{ display: 'flex' }}>
                    {['cpp', 'java', 'python', 'js'].map(lang => (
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
                        {lang === 'cpp' ? 'C++' : lang === 'python' ? 'Python' : lang === 'java' ? 'Java' : 'JavaScript'}
                      </button>
                    ))}
                  </div>
                </div>
                <div style={codeBodyStyle}>
                  <pre style={codePreStyle}>{graphCodeTemplates.matrix[selectedLang]}</pre>
                </div>
              </section>
            </div>

            {/* Список смежности */}
            <div>
              <div style={{ fontSize: '13px', color: '#6D94E6', marginBottom: '8px', fontWeight: 'bold' }}>Массив списков (Adjacency List)</div>
              <section style={codeSectionStyle}>
                <div style={codeHeaderStyle}>
                  <div style={{ display: 'flex' }}>
                    {['cpp', 'java', 'python', 'js'].map(lang => (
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
                        {lang === 'cpp' ? 'C++' : lang === 'python' ? 'Python' : lang === 'java' ? 'Java' : 'JavaScript'}
                      </button>
                    ))}
                  </div>
                </div>
                <div style={codeBodyStyle}>
                  <pre style={codePreStyle}>{graphCodeTemplates.list[selectedLang]}</pre>
                </div>
              </section>
            </div>

          </div>

        </div>
      )}

      {/* BFS\DFS */}
      {(mode === 'bfs' || mode === 'dfs') && (
        <>
        {/*Форма*/}
        <form onSubmit={handleParseGraph} style={{ display: 'flex', gap: '15px', marginBottom: '20px' }}>
          <div style={{ flex: 1 }}>
            <input
              type="text"
              value={edgesInput}
              onChange={(e) => setEdgesInput(e.target.value)}
              placeholder="Пример: 1-2, 2-3, 3-4"
              style={{
                width: '100%',
                padding: '12px 14px',
                fontSize: '14px',
                backgroundColor: '#031A63',
                border: '1px solid rgba(6, 53, 201, 0.6)',
                borderRadius: '6px',
                color: '#FFFFFF',
                outline: 'none',
                boxSizing: 'border-box'
              }}
            />
            <small style={{ color: '#6D94E6', display: 'block', marginTop: '6px', fontSize: '12px' }}>
              Формат: Узел-Узел через запятую (например: 1-2, 2-3)
            </small>
          </div>
          {/* Переключатель направленности */}
          <button
            type="button"
            onClick={() => {
              const newDirected = !isDirected;
              setIsDirected(newDirected);
              applyGraph(edgesInput, newDirected);
            }}
            style={{
              padding: '10px 15px',
              backgroundColor: isDirected ? '#ff9500' : 'rgba(6, 53, 201, 0.2)',
              border: isDirected ? '1px solid #ff9500' : '1px solid rgba(6, 53, 201, 0.5)',
              borderRadius: '6px',
              color: '#FFFFFF',
              fontWeight: '600',
              cursor: 'pointer',
              fontSize: '13px',
              height: '45px',
              transition: 'all 0.2s ease'
            }}
          >
            {isDirected ? '⇅ Ориентированный' : '⇄ Неориентированный'}
          </button>

          <button
            type="submit"
            style={{
              padding: '10px 20px',
              backgroundColor: '#0672C9',
              color: '#FFFFFF',
              border: 'none',
              borderRadius: '6px',
              fontWeight: 'bold',
              cursor: 'pointer',
              boxShadow: '0 4px 14px rgba(6, 114, 201, 0.3)',
              height: '45px',
              transition: 'background-color 0.2s'
            }}
            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#055fa9'}
            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#0672C9'}
          >
            Применить
          </button>
        </form>

        {/* Ошибка валидации формата */}
        {error && <div style={{ color: '#ff3b30', fontSize: '14px', marginBottom: '20px', fontFamily: 'monospace' }}>{error}</div>}

        {/* рабочая область */}
        <div style={{ display: 'flex', gap: '20px', marginTop: '20px' }}>

          {/* Список смежности */}
          <div style={{
            flex: 1,
            padding: '25px',
            backgroundColor: 'rgba(3, 26, 99, 0.4)',
            border: '1px solid rgba(6, 53, 201, 0.4)',
            borderRadius: '12px',
            boxShadow: '0 10px 30px rgba(6, 53, 201, 0.1)',
          }}>
            <h4 style={{ margin: '0 0 15px 0', color: '#FFFFFF', fontFamily: "'Poppins', sans-serif" }}>Список смежности:</h4>
            <div style={{ fontFamily: 'monospace', fontSize: '14px', color: '#D4E1F4', lineHeight: '1.8' }}>
              {Object.keys(graphData).length === 0 ? (
                <span style={{ color: '#6D94E6', fontStyle: 'italic' }}>Граф пуст</span>
              ) : (
                Object.keys(graphData).map(node => (
                  <div key={node} style={{ marginBottom: '6px' }}>
                    <strong style={{ color: '#0672C9', fontSize: '15px' }}>{node}</strong> → [ <span style={{ color: '#ff9500' }}>{graphData[node].join(', ')}</span> ]
                  </div>
                ))
              )}
            </div>
          </div>

          {/* холст визуализации */}
          <div style={{
            flex: 2,
            backgroundColor: '#010b2e',
            borderRadius: '12px',
            padding: '25px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'center',
            minHeight: '320px',
            border: '1px solid rgba(6, 53, 201, 0.4)',
            position: 'relative'
          }}>
            {/* Индикатор правил хождения */}
            <div style={{
              position: 'absolute',
              top: '12px',
              right: '15px',
              fontSize: '11px',
              color: isDirected ? '#ff9500' : '#0672C9',
              backgroundColor: 'rgba(1, 11, 46, 0.6)',
              padding: '4px 10px',
              borderRadius: '4px',
              border: isDirected ? '1px solid rgba(255, 149, 0, 0.3)' : '1px solid rgba(6, 114, 201, 0.3)',
              fontWeight: '600',
              letterSpacing: '0.5px',
              zIndex: 10
            }}>
              {isDirected ? 'ТОЛЬКО ПО СТРЕЛКАМ' : 'В ЛЮБУЮ СТОРОНУ'}
            </div>

            {/* Рабочая область */}
            <div style={{ position: 'relative', width: '300px', height: '240px', marginTop: '20px' }}>
              {(() => {
                const nodes = Object.keys(graphData);
                const totalNodes = nodes.length;
                const centerX = 150; 
                const centerY = 120; 
                const radius = 90;   // Радиус размещения кружков

                // координаты для каждого узла
                const positions = {};
                nodes.forEach((node, index) => {
                  const angle = (index * 2 * Math.PI) / totalNodes - Math.PI / 2;
                  positions[node] = {
                    x: centerX + radius * Math.cos(angle),
                    y: centerY + radius * Math.sin(angle)
                  };
                });

                return (
                  <>
                    {/* Отрисовка ребер */}
                    <svg style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', pointerEvents: 'none', zIndex: 1 }}>
                      <defs>
                        <marker id="arrow" viewBox="0 0 10 10" refX="30" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                          <path d="M 0 0 L 10 5 L 0 10 z" fill="#ff9500" />
                        </marker>
                      </defs>
                      
                      {nodes.map((u) => 
                        graphData[u].map((v) => {
                          if (!isDirected && u > v) return null;

                          const start = positions[u];
                          const end = positions[v];
                          if (!start || !end) return null;

                          return (
                            <line
                              key={`${u}-${v}`}
                              x1={start.x}
                              y1={start.y}
                              x2={end.x}
                              y2={end.y}
                              stroke={isDirected ? '#ff9500' : '#0672C9'}
                              strokeWidth="2"
                              opacity={isDirected ? '0.5' : '0.4'}
                              markerEnd={isDirected ? "url(#arrow)" : "none"}
                              style={{ transition: 'all 0.3s ease' }}
                            />
                          );
                        })
                      )}
                    </svg>

                    {/* Отрисовка кружков */}
                    {nodes.map((node) => {
                      const currentFrame = steps[currentStep] || {};
                      const isCurrent = currentFrame.currentNode === node;
                      const isVisited = currentFrame.visited && currentFrame.visited.includes(node);
                      const pos = positions[node] || { x: 0, y: 0 };

                      let nodeColor = '#010b2e';
                      let borderColor = 'rgba(6, 53, 201, 0.6)';
                      let glow = 'none';

                      if (isCurrent) {
                        nodeColor = '#0672C9';
                        borderColor = '#FFFFFF';
                        glow = '0 0 20px #0672C9';
                      } else if (isVisited) {
                        nodeColor = '#ff9500';
                        borderColor = '#ff9500';
                        glow = '0 0 10px rgba(255, 149, 0, 0.4)';
                      }

                      return (
                        <div
                          key={node}
                          style={{
                            position: 'absolute',
                            left: `${pos.x - 26}px`, 
                            top: `${pos.y - 26}px`,
                            width: '52px',
                            height: '52px',
                            borderRadius: '50%',
                            backgroundColor: nodeColor,
                            color: '#FFFFFF',
                            display: 'flex',
                            justifyContent: 'center',
                            alignItems: 'center',
                            fontWeight: 'bold',
                            fontSize: '15px',
                            border: `2px solid ${borderColor}`,
                            boxShadow: glow,
                            transition: 'all 0.25s ease',
                            transform: isCurrent ? 'scale(1.15)' : 'scale(1)',
                            zIndex: 5,
                            cursor: 'default'
                          }}
                        >
                          {node}
                        </div>
                      );
                    })}
                  </>
                );
              })()}
            </div>
          </div>


        </div>

        </> 
      )}

      {/* ПАНЕЛЬ ТРАССИРОВКИ */}
      {(mode === 'bfs' || mode === 'dfs') && steps.length > 0 && (
        <div style={{
          marginTop: '25px',
          backgroundColor: 'rgba(3, 26, 99, 0.5)',
          border: '1px solid rgba(6, 53, 201, 0.4)',
          borderRadius: '12px',
          padding: '20px',
          boxShadow: '0 8px 24px rgba(1, 11, 46, 0.5)'
        }}>
          {/* текущ шаг */}
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px', fontSize: '13px', color: '#6D94E6' }}>
            <span><strong>Шаг:</strong> {currentStep + 1} из {steps.length}</span>
            <span style={{ textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              Текущий статус: {steps[currentStep]?.currentNode ? `Обработка вершины ${steps[currentStep].currentNode}` : 'Ожидание/Конец'}
            </span>
          </div>

          {/* описание */}
          <div ref={graphLogRef} style={{
            backgroundColor: '#010b2e',
            padding: '12px 16px',
            borderRadius: '6px',
            borderLeft: '4px solid #0672C9',
            fontSize: '13px',
            color: '#D4E1F4',
            marginBottom: '15px',
            lineHeight: '1.6',
            maxHeight: '110px', 
            overflowY: 'auto', 
            display: 'flex',
            flexDirection: 'column',
            gap: '6px'
          }}>
            {steps.slice(0, currentStep + 1).map((step, idx) => {
              const isCurrent = idx === currentStep;
              return (
                <div 
                  key={idx} 
                  style={{ 
                    color: isCurrent ? '#FFFFFF' : '#6D94E6', 
                    fontWeight: isCurrent ? 'bold' : 'normal',
                    opacity: isCurrent ? 1 : 0.65
                  }}
                >
                  {idx === currentStep ? '▶ ' : '✓ '} {step.description}
                </div>
              );
            })}
          </div>


          {/* структура в памяти */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
            <span style={{ fontSize: '13px', color: '#6D94E6', fontWeight: 'bold' }}>
              {mode === 'bfs' ? 'Системная Очередь (FIFO):' : 'Системный Стек (LIFO):'}
            </span>
            <div style={{
              display: 'flex',
              gap: '8px',
              backgroundColor: '#010b2e',
              padding: '8px 12px',
              borderRadius: '6px',
              minHeight: '34px',
              minWidth: '200px',
              alignItems: 'center',
              border: '1px solid rgba(6, 53, 201, 0.2)'
            }}>
              {steps && steps[currentStep] && steps[currentStep].structure && steps[currentStep].structure.length === 0 ? (
                <span style={{ color: '#555', fontStyle: 'italic', fontSize: '13px' }}>пусто</span>
              ) : (
                steps && steps[currentStep] && steps[currentStep].structure && steps[currentStep].structure.map((item, idx) => (
                  <div key={idx} style={{
                    padding: '3px 10px',
                    backgroundColor: mode === 'bfs' ? 'rgba(6, 114, 201, 0.3)' : 'rgba(255, 149, 0, 0.25)',
                    border: mode === 'bfs' ? '1px solid #0672C9' : '1px solid #ff9500',
                    color: '#fff',
                    borderRadius: '4px',
                    fontSize: '12px',
                    fontWeight: 'bold',
                    fontFamily: 'monospace'
                  }}>
                    {item}
                  </div>
                ))
              )}

            </div>
          </div>
        </div>
      )}


      {/* Плеер */}
      {(mode === 'bfs' || mode === 'dfs') && (
        <Player
          isPlaying={isPlaying} 
          setIsPlaying={setIsPlaying}
          speed={speed}
          setSpeed={setSpeed}
          currentStep={currentStep}
          totalSteps={steps.length}
          onStepForward={() => setCurrentStep(prev => Math.min(steps.length - 1, prev + 1))}
          onStepBackward={() => setCurrentStep(prev => Math.max(0, prev - 1))}
          onReset={handleReset}
        />
      )}


      {/* ТЕОРИЯ ДЛЯ СТРАНИЦ ОБХОДОВ */}
      {(mode === 'bfs' || mode === 'dfs') && (
        <section style={{ display: 'flex', flexDirection: 'column', gap: '30px', marginTop: '40px', borderTop: '1px solid rgba(6, 53, 201, 0.3)', paddingTop: '30px' }}>
          
          <div>
            <h4 style={sectionTitleStyle}>
              Принцип функционирования алгоритма {mode === 'bfs' ? 'BFS' : 'DFS'}
            </h4>
            <p style={paragraphStyle}>
              {mode === 'bfs' 
                ? 'Поиск в ширину (Breadth First Search) исследует сетевой граф строго по уровням. Алгоритм берет стартовый узел, фиксирует все его непосредственные связи (соседей 1-го порядка), и только после их полной обработки переходит к соседям следующего уровня. Для обеспечения корректной очередности обработки вершин используется вспомогательная структура данных Очередь (FIFO).' 
                : 'Поиск в глубину (Depth First Search) ориентирован на максимальное линейное погружение. Алгоритм выбирает стартовый узел и движется вдоль одного маршрута как можно глубже. Достигнув тупика (вершины без непосещенных соседей), алгоритм выполняет возврат назад (backtracking) на один шаг и пытается раскрыть альтернативные ветви. Процесс реализуется через системный Стек (LIFO) или рекурсию.'}
            </p>
          </div>

          <div>
            <h4 style={sectionTitleStyle}>Оценка вычислительной сложности</h4>
            <p style={{ ...paragraphStyle, marginBottom: '12px' }}>
              <strong>Временная сложность алгоритма (Time Complexity):</strong> Находится в строгой линейной зависимости и составляет <strong>O(V + E)</strong>, где V — количество вершин, а E — количество ребер. Это означает, что в процессе выполнения обхода структура посещает каждый узел и каждую доступную связь ровно один раз.
            </p>
            <p style={paragraphStyle}>
              <strong>Затраты оперативной памяти (Space Complexity):</strong> Составляют величину <strong>O(V)</strong>. Дополнительное пространство динамически выделяется под хранение массива посещенных элементов (visited-буфер), а также под внутреннюю управляющую структуру данных — Очередь для BFS или Стек/стек рекурсивных вызовов для DFS.
            </p>
          </div>

          <div>
            <h4 style={sectionTitleStyle}>Сферы практического применения</h4>
            {mode === 'bfs' ? (
              <>
                <p style={{ ...paragraphStyle, marginBottom: '12px' }}>
                  <strong>Поиск кратчайшего пути:</strong> В невзвешенных сетевых структурах алгоритм BFS математически гарантирует нахождение кратчайшего маршрута по количеству пройденных ребер.
                </p>
                <p style={{ ...paragraphStyle, marginBottom: '12px' }}>
                  <strong>Сетевая маршрутизация:</strong> Применяется в протоколах однорангового вещания, поиске ближайших пиров в P2P-сетях и индексации веб-страниц поисковыми роботами.
                </p>
                <p style={paragraphStyle}>
                  <strong>Фундамент других алгоритмов:</strong> На базе поиска в ширину строятся более сложные оптимизационные методы, включая кратчайшие пути Дейкстры и волновой алгоритм Ли.
                </p>
              </>
            ) : (
              <>
                <p style={{ ...paragraphStyle, marginBottom: '12px' }}>
                  <strong>Проверка связности и топологии:</strong> Используется для быстрого обнаружения замкнутых циклов в ориентированных и неориентированных сетях.
                </p>
                <p style={{ ...paragraphStyle, marginBottom: '12px' }}>
                  <strong>Поиск выхода в лабиринтах:</strong> Активно применяется при моделировании задач искусственного интеллекта, шахматных ходов и построения карт путей (backtracking).
                </p>
                <p style={paragraphStyle}>
                  <strong>Разрешение зависимостей:</strong> Лежит в основе топологической сортировки компиляторов для вычисления правильного порядка импортов и сборки ПО.
                </p>
              </>
            )}
          </div>


          {/* код */}
          <div>
            <h4 style={sectionTitleStyle}>Программная реализация алгоритма</h4>
            <section style={codeSectionStyle}>
              <div style={codeHeaderStyle}>
                <div style={{ display: 'flex' }}>
                  {['cpp', 'java', 'python', 'js'].map(lang => (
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
                      {lang === 'cpp' ? 'C++' : lang === 'python' ? 'Python' : lang === 'java' ? 'Java' : 'JavaScript'}
                    </button>
                  ))}
                </div>
              </div>
              <div style={codeBodyStyle}>
                <pre style={codePreStyle}>
                  {mode === 'bfs' ? graphCodeTemplates.bfs[selectedLang] : graphCodeTemplates.dfs[selectedLang]}
                </pre>
              </div>
            </section>
          </div>

        </section>
      )}


      {/* АНАЛИЗ */}
      {mode === 'analysis' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '25px', marginTop: '10px' }}>
          
          <div>
            <h4 style={sectionTitleStyle}>Теоретический анализ вычислительной сложности</h4>
            <p style={{ ...paragraphStyle, marginBottom: '15px' }}>
              Оба фундаментальных алгоритма обхода (поиск в ширину BFS и поиск в глубину DFS) обладают одинаковой асимптотической временной сложностью <strong>O(V + E)</strong>, где V — суммарное количество вершин в графе, а E — количество соединяющих их ребер. Алгоритмы гарантированно просматривают каждую вершину и каждое доступное ребро ровно один раз.
            </p>
            <p style={paragraphStyle}>
              Несмотря на идентичную скорость вычислений, их практическое поведение, траектория движения и затраты оперативной памяти кардинально различаются из-за использования полярных вспомогательных структур данных в оперативной памяти.
            </p>
          </div>

          <div>
            <h4 style={sectionTitleStyle}>Потребление оперативной памяти</h4>
            <p style={{ ...paragraphStyle, marginBottom: '15px' }}>
              Алгоритм BFS использует Очередь (FIFO) и в худшем случае вынужден одновременно хранить в памяти все вершины текущего уровня графа. Это приводит к высоким затратам оперативной памяти на графах с большой шириной ветвления.
            </p>
            <p style={paragraphStyle}>
              Алгоритм DFS использует Стек (LIFO) или рекурсивный стек вызовов. Его память строго ограничена максимальной глубиной самой длинной ветки графа, что делает его гораздо более экономным к ресурсам RAM на широких сетевых структурах.
            </p>
          </div>

          <div>
            <h4 style={sectionTitleStyle}>Поиск кратчайших путей</h4>
            <p style={{ ...paragraphStyle, marginBottom: '15px' }}>
              Поиск в ширину (BFS) сканирует граф равномерными концентрическими волнами. Благодаря этому в невзвешенных графах он гарантированно находит кратчайший путь (минимальное количество шагов или ребер) от стартовой точки до целевой вершины.
            </p>
            <p style={paragraphStyle}>
              Поиск в глубину (DFS) нацелен на максимальное линейное погружение до тупика. Он может найти извилистый и длинный маршрут к соседней вершине, поэтому для задач оптимизации расстояний абсолютно неприменим.
            </p>
          </div>

          <div>
            <h4 style={sectionTitleStyle}>Стратегия и траектория движения</h4>
            <p style={{ ...paragraphStyle, marginBottom: '15px' }}>
              Алгоритм BFS осуществляет веерное сканирование окрестностей, планомерно исследуя сначала всех соседей первого порядка, затем второго и так далее, расширяя зону поиска во все стороны одновременно.
            </p>
            <p style={paragraphStyle}>
              Алгоритм DFS реализует стратегию упорного продвижения вперед вдоль одной выбранной ветви. Достигнув тупиковой вершины, алгоритм выполняет шаг назад (backtracking) и ищет альтернативные неизведанные разветвления для продолжения спуска.
            </p>
          </div>

          {/* заключение */}
          <div style={{
            backgroundColor: 'rgba(6, 53, 201, 0.15)',
            borderLeft: '4px solid #0672C9',
            padding: '20px',
            borderRadius: '0 8px 8px 0',
            fontSize: '14.5px',
            lineHeight: '1.6',
            color: '#D4E1F4'
          }}>
            <strong style={{ color: '#fff', display: 'block', marginBottom: '8px' }}>Практическое применению обходов</strong>
            <p style={{ ...paragraphStyle, marginBottom: '12px' }}>
              Студенту и разработчику следует выбирать алгоритм <strong>BFS</strong> для построения кратчайших путей в невзвешенных сетях, организации волновых алгоритмов, поиска ближайших объектов (например, друзей в соцсетях или пиров в P2P-сетях), а также при проектировании сетевых маршрутизаторов.
            </p>
            <p style={paragraphStyle}>
              Следует отдавать предпочтение алгоритму <strong>DFS</strong> при необходимости выполнения полного перебора вариантов с возвратом, для быстрого поиска циклов в ориентированных и неориентированных графах, решения лабиринтов, а также при проведении топологической сортировки во время компиляции исходного кода программного обеспечения.
            </p>
          </div>

        </div>
      )}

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

const sectionTitleStyle = {
  fontFamily: "'Poppins', sans-serif",
  fontSize: '20px',
  color: '#FFFFFF',
  fontWeight: '600',
  marginBottom: '12px'
};

const paragraphStyle = { fontSize: '15px', lineHeight: '1.7', color: '#D4E1F4' };

const listStyle = {
  paddingLeft: '22px',
  margin: 0,
  fontSize: '15px',
  lineHeight: '1.8',
  color: '#D4E1F4',
  display: 'flex',
  flexDirection: 'column',
  gap: '8px'
};

const codeSectionStyle = {
  border: '1px solid rgba(6, 53, 201, 0.4)',
  borderRadius: '12px',
  overflow: 'hidden',
  marginBottom: '35px',
  marginTop: '10px'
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

const langButtonStyle = {
  padding: '12px 20px',
  fontSize: '13px',
  fontWeight: '600',
  border: 'none',
  cursor: 'pointer',
  transition: 'all 0.2s',
};


export default GraphView;
