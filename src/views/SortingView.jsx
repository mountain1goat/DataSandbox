import React, { useState, useEffect, useRef } from 'react';
import Player from '../components/Player'; 
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
} from 'chart.js';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);


function SortingView({ subView }) {
  // --- СОСТОЯНИЯ СЕКЦИИ КОДА ---
  const [selectedLang, setSelectedLang] = useState('cpp');
  
  // --- СОСТОЯНИЯ СЕКЦИИ ВИЗУАЛИЗАЦИИ ---
  const [inputValue, setInputValue] = useState('45, 12, 89, 7, 23, 56');
  const [inputError, setInputError] = useState('');
  const [array, setArray] = useState([45, 12, 89, 7, 23, 56]);

    // --- СОСТОЯНИЯ ДВИЖКА АНИМАЦИИ ---
  const [steps, setSteps] = useState([]); 
  const [currentStep, setCurrentStep] = useState(0); 
  const [isPlaying, setIsPlaying] = useState(false); 
  const [speed, setSpeed] = useState(50); 

  const logContainerRef = useRef(null);

    // --- СОСТОЯНИЯ СЕКЦИИ АНАЛИЗА ---
  const [analysisAlgo1, setAnalysisAlgo1] = useState('bubble');
  const [analysisAlgo2, setAnalysisAlgo2] = useState('quick');
  const [isBenchmarking, setIsBenchmarking] = useState(false);
  const [showAnalysisResults, setShowAnalysisResults] = useState(false);
  const [analysisError, setAnalysisError] = useState('');

  const [arraySize, setArraySize] = useState(100); 
  const [raceArray1, setRaceArray1] = useState([]); 
  const [raceArray2, setRaceArray2] = useState([]); 
  const [timeResult1, setTimeResult1] = useState(0); 
  const [timeResult2, setTimeResult2] = useState(0); 

  const [chartData1, setChartData1] = useState([0, 0, 0]); 
  const [chartData2, setChartData2] = useState([0, 0, 0]); 

  // при кликах в сайдбаре
  useEffect(() => {
    if (subView === 'sorting-analysis') {
      generateRandomRaceData(arraySize);
      return;
    }

    setIsPlaying(false);
    setCurrentStep(0);

    const currentData = (array && array.length > 0) ? [...array] : [45, 12, 89, 7, 23, 56];

    const numbersToSort = inputValue.split(',')
      .map(item => item.trim())
      .filter(item => item !== '')
      .map(Number)
      .filter(item => !isNaN(item));

    const finalArray = numbersToSort.length > 0 ? numbersToSort : currentData;
    setArray(finalArray);

    if (subView === 'sorting-theory') {
      generateBubbleSortSteps(finalArray);
    } else if (subView === 'sorting-selection') {
      generateSelectionSortSteps(finalArray);
    } else if (subView === 'sorting-quick') {
      generateQuickSortSteps(finalArray);
    }
  }, [subView]); 

  // Функция создания хаоса
  const generateRandomRaceData = (size) => {
    setShowAnalysisResults(false);
    setTimeResult1(0);
    setTimeResult2(0);
    
    setChartData1([0, 0, 0]);
    setChartData2([0, 0, 0]);
    
    const rawData = Array.from({ length: size }, () => Math.floor(Math.random() * 130) + 15);
    
    setRaceArray1([...rawData]);
    setRaceArray2([...rawData]); 
  };

    // алгоритм пузырька
  const measureBubbleSort = (srcArray) => {
    let arr = [...srcArray];
    let n = arr.length;
    for (let i = 0; i < n - 1; i++) {
      for (let j = 0; j < n - i - 1; j++) {
        if (arr[j] > arr[j + 1]) {
          let t = arr[j]; arr[j] = arr[j + 1]; arr[j + 1] = t;
        }
      }
    }
    return arr;
  };

  // алгоритм выбора
  const measureSelectionSort = (srcArray) => {
    let arr = [...srcArray];
    let n = arr.length;
    for (let i = 0; i < n - 1; i++) {
      let minIdx = i;
      for (let j = i + 1; j < n; j++) {
        if (arr[j] < arr[minIdx]) minIdx = j;
      }
      let t = arr[i]; arr[i] = arr[minIdx]; arr[minIdx] = t;
    }
    return arr;
  };

  // алгоритм быстрой сортировки
  const measureQuickSort = (srcArray) => {
    let arr = [...srcArray];
    const quickSortHelper = (subArr, low, high) => {
      if (low < high) {
        let pivot = subArr[high];
        let i = low - 1;
        for (let j = low; j <= high - 1; j++) {
          if (subArr[j] < pivot) {
            i++;
            let t = subArr[i]; subArr[i] = subArr[j]; subArr[j] = t;
          }
        }
        let t = subArr[i + 1]; subArr[i + 1] = subArr[high]; subArr[high] = t;
        let pi = i + 1;
        quickSortHelper(subArr, low, pi - 1);
        quickSortHelper(subArr, pi + 1, high);
      }
    };
    quickSortHelper(arr, 0, arr.length - 1);
    return arr;
  };

  // выбор нужного алгоритма
  const executeSortMeasurement = (algoKey, targetArray) => {
    if (algoKey === 'bubble') return measureBubbleSort(targetArray);
    if (algoKey === 'selection') return measureSelectionSort(targetArray);
    return measureQuickSort(targetArray);
  };

  // чтобы сортировки не были одинаковыми
  const handleAlgoChange = (algoNum, newValue) => {
    setAnalysisError(''); 

    if (algoNum === 1) {
      if (newValue === analysisAlgo2) {
        setAnalysisError('Ошибка: Нельзя выбрать два одинаковых алгоритма. Измените второй алгоритм.');
        return;
      }
      setAnalysisAlgo1(newValue);
    } else {
      if (newValue === analysisAlgo1) {
        setAnalysisError('Ошибка: Нельзя выбрать два одинаковых алгоритма. Измените первый алгоритм.');
        return;
      }
      setAnalysisAlgo2(newValue);
    }
  };

  // Функция расчетов гонки алгоритмов
  const runAnalysis = () => {
    setAnalysisError(''); 
    if (analysisAlgo1 === analysisAlgo2) {
      setAnalysisError('Ошибка: Нельзя запускать гонку с двумя одинаковыми алгоритмами.');
      return;
    }
    setIsBenchmarking(true);
    setShowAnalysisResults(false);
    
    setTimeResult1(0);
    setTimeResult2(0);
    setChartData1([0, 0, 0]);
    setChartData2([0, 0, 0]);

    if (window.raceTimer) clearInterval(window.raceTimer);

    const originalData = [...raceArray1];
    const N = originalData.length;

    const getBubbleHistory = (src) => {
      let arr = [...src];
      let history = [[...arr]];
      let ops = 0;
      for (let i = 0; i < arr.length - 1; i++) {
        for (let j = 0; j < arr.length - i - 1; j++) {
          ops++; 
          if (arr[j] > arr[j + 1]) {
            let t = arr[j]; arr[j] = arr[j + 1]; arr[j + 1] = t;
            ops += 2; 
            history.push([...arr]);
          }
        }
      }
      return { history, ops };
    };

    const getSelectionHistory = (src) => {
      let arr = [...src];
      let history = [[...arr]];
      let ops = 0;
      for (let i = 0; i < arr.length - 1; i++) {
        let minIdx = i;
        for (let j = i + 1; j < arr.length; j++) {
          ops++;
          if (arr[j] < arr[minIdx]) minIdx = j;
        }
        if (minIdx !== i) {
          let t = arr[i]; arr[i] = arr[minIdx]; arr[minIdx] = t;
          ops += 2;
          history.push([...arr]);
        }
      }
      return { history, ops };
    };

    const getQuickHistory = (src) => {
      let arr = [...src];
      let history = [[...arr]];
      let ops = 0;
      const qSort = (subArr, low, high) => {
        if (low < high) {
          let pivot = subArr[high];
          let i = low - 1;
          for (let j = low; j <= high - 1; j++) {
            ops++;
            if (subArr[j] < pivot) {
              i++;
              let t = subArr[i]; subArr[i] = subArr[j]; subArr[j] = t;
              ops += 2;
              history.push([...subArr]);
            }
          }
          let t = subArr[i + 1]; subArr[i + 1] = subArr[high]; subArr[high] = t;
          ops += 2;
          history.push([...subArr]);
          let pi = i + 1;
          qSort(subArr, low, pi - 1);
          qSort(subArr, pi + 1, high);
// qSort(arr, low, pi - 1);
// qSort(arr, pi + 1, high);

        }
      };
      qSort(arr, 0, arr.length - 1);
      return { history, ops };
    };

    const getAlgoData = (algoKey, src) => {
      if (algoKey === 'bubble') return getBubbleHistory(src);
      if (algoKey === 'selection') return getSelectionHistory(src);
      return getQuickHistory(src);
    };

    // истор шагов для обоих экранов
    const track1 = getAlgoData(analysisAlgo1, originalData);
    const track2 = getAlgoData(analysisAlgo2, originalData);

    // время одной процессорной операции 0.0002 мс
    const duration1 = track1.ops * 0.0002;
    const duration2 = track2.ops * 0.0002;

    // ТАЙМЕР 
    let step = 0;
    const maxSteps = Math.max(track1.history.length, track2.history.length);
    const intervalTime = arraySize === 10 ? 100 : arraySize === 50 ? 20 : 8;

    window.raceTimer = setInterval(() => {
      step++;

      // Экран 1
      if (step < track1.history.length) {
        setRaceArray1(track1.history[step]);
      } else {
        setRaceArray1(track1.history[track1.history.length - 1]);
      }

      // Экран 2
      if (step < track2.history.length) {
        setRaceArray2(track2.history[step]);
      } else {
        setRaceArray2(track2.history[track2.history.length - 1]);
      }

      // оба алгоритма все
      if (step >= maxSteps) {
        clearInterval(window.raceTimer);

        // РАСЧЕТ ТОЧЕК ДЛЯ CHART.JS 
        let sizes = arraySize === 10 ? [2, 4, 6, 8, 10] : arraySize === 50 ? [10, 20, 30, 40, 50] : [20, 40, 60, 80, 100];
        
        const getPointsForGraph = (algoKey) => {
          return sizes.map(size => {
            const fakeArr = Array.from({ length: size }, () => Math.floor(Math.random() * 130) + 15);
            const res = getAlgoData(algoKey, fakeArr);
            return res.ops * 0.0002;
          });
        };

        setTimeResult1(duration1);
        setTimeResult2(duration2);
        setChartData1(getPointsForGraph(analysisAlgo1));
        setChartData2(getPointsForGraph(analysisAlgo2));
        setIsBenchmarking(false);
        setShowAnalysisResults(true);
      }
    }, intervalTime);
  };

  // диспетчер для генерации шагов
  const handleGenerateSteps = (targetArray) => {
    if (!targetArray || targetArray.length === 0) return;
    
    setIsPlaying(false);

    if (subView === 'sorting-theory') {
      generateBubbleSortSteps(targetArray);
    } else if (subView === 'sorting-selection') {
      generateSelectionSortSteps(targetArray);
    } else if (subView === 'sorting-quick') {
      generateQuickSortSteps(targetArray);
    }
  };

  // История шагов для Сортировки пузырьком
  const generateBubbleSortSteps = (initialArray) => {
    let arr = [...initialArray];
    let n = arr.length;
    let tempSteps = [];

    tempSteps.push({
      array: [...arr],
      comparing: [], 
      swapping: [],  
      message: `[Инициализация]: Массив загружен в память. Готов к сортировке.`
    });

    
    for (let i = 0; i < n - 1; i++) {
      for (let j = 0; j < n - i - 1; j++) {
        
        tempSteps.push({
          array: [...arr],
          comparing: [j, j + 1], 
          swapping: [],
          message: `Сравниваем элементы [${arr[j]}] и [${arr[j + 1]}].`
        });

        if (arr[j] > arr[j + 1]) {
          
          let num1 = arr[j];
          let num2 = arr[j + 1];
          
          let t = arr[j];
          arr[j] = arr[j + 1];
          arr[j + 1] = t;

          tempSteps.push({
            array: [...arr],
            comparing: [],
            swapping: [j, j + 1], 
            message: `Условие выполнено: ${num1} > ${num2}. Меняем местами элементы [${num1}] и [${num2}].`
          });
        } else {
          tempSteps.push({
            array: [...arr],
            comparing: [j, j + 1],
            swapping: [],
            message: `Порядок верный: ${arr[j]} <= ${arr[j + 1]}. Перестановка не требуется.`
          });
        }
      }
    }

    tempSteps.push({
      array: [...arr],
      comparing: [],
      swapping: [],
      message: `[Финал]: Алгоритм успешно завершен. Массив полностью отсортирован!`
    });

    setSteps(tempSteps);
    setCurrentStep(0); // Сбрасываем указатель плеера на начало
  };

    // История шагов для Сортировки выбором
  const generateSelectionSortSteps = (initialArray) => {
    let arr = [...initialArray];
    let n = arr.length;
    let tempSteps = [];

    tempSteps.push({
      array: [...arr], comparing: [], swapping: [],
      message: `[Инициализация]: Массив загружен в память. Готов к сортировке.`
    });

    for (let i = 0; i < n - 1; i++) {
      let minIdx = i;
      
      tempSteps.push({
        array: [...arr], comparing: [i], swapping: [],
        message: `Фиксируем начальный минимум: элемент [${arr[i]}] на позиции ${i}.`
      });

      for (let j = i + 1; j < n; j++) {
        tempSteps.push({
          array: [...arr], comparing: [j, minIdx], swapping: [],
          message: `Сканируем остаток массива. Сравниваем элемент [${arr[j]}] с текущим минимумом [${arr[minIdx]}].`
        });

        if (arr[j] < arr[minIdx]) {
          let oldMin = arr[minIdx];
          minIdx = j;
          tempSteps.push({
            array: [...arr], comparing: [minIdx], swapping: [],
            message: `Найден новый минимум: элемент [${arr[minIdx]}] меньше, чем [${oldMin}]. Обновляем индекс минимума.`
          });
        }
      }

      if (minIdx !== i) {
        let num1 = arr[i];
        let num2 = arr[minIdx];
        
        let t = arr[i];
        arr[i] = arr[minIdx];
        arr[minIdx] = t;

        tempSteps.push({
          array: [...arr], comparing: [], swapping: [i, minIdx],
          message: `Внешний проход завершен. Меняем местами стартовый элемент [${num1}] и минимальный найденный [${num2}].`
        });
      } else {
        tempSteps.push({
          array: [...arr], comparing: [], swapping: [],
          message: `Минимум совпал со стартовым элементом [${arr[i]}]. Перестановка не требуется.`
        });
      }
    }

    tempSteps.push({
      array: [...arr], comparing: [], swapping: [],
      message: `[Финал]: Сортировка выбором завершена. Массив упорядочен!`
    });

    setSteps(tempSteps);
    setCurrentStep(0);
  };

    // для Быстрой сортировки
  const generateQuickSortSteps = (initialArray) => {
    let arr = [...initialArray];
    let tempSteps = [];

    tempSteps.push({
      array: [...arr], comparing: [], swapping: [], pivotIdx: -1,
      message: `[Инициализация]: Массив загружен в память. Готов к сортировке.`
    });

    const quickSortHelper = (subArr, low, high) => {
      if (low < high) {
        let pivot = subArr[high];
        
        tempSteps.push({
          array: [...subArr], comparing: [], swapping: [], pivotIdx: high,
          message: `Выбираем опорный элемент (Pivot) = [${pivot}] в конце подмассива (индекс ${high}).`
        });

        let i = low - 1;

        for (let j = low; j <= high - 1; j++) {
          tempSteps.push({
            array: [...subArr], comparing: [j, high], swapping: [], pivotIdx: high,
            message: `Сравниваем текущий элемент [${subArr[j]}] с опорным [${pivot}].`
          });

          if (subArr[j] < pivot) {
            i++;
            let t = subArr[i];
            subArr[i] = subArr[j];
            subArr[j] = t;

            tempSteps.push({
              array: [...subArr], comparing: [], swapping: [i, j], pivotIdx: high,
              message: `Элемент [${subArr[i]}] меньше опорного. Перемещаем его в левую часть (меняем с [${subArr[j]}]).`
            });
          }
        }

        let t = subArr[i + 1];
        subArr[i + 1] = subArr[high];
        subArr[high] = t;
        let pi = i + 1;

        tempSteps.push({
          array: [...subArr], comparing: [], swapping: [pi, high], pivotIdx: pi,
          message: `Помещаем опорный элемент [${pivot}] на правильное место (индекс ${pi}). Все элементы слева теперь меньше него, справа — больше.`
        });

        quickSortHelper(subArr, low, pi - 1);
        quickSortHelper(subArr, pi + 1, high);
      }
    };

    quickSortHelper(arr, 0, arr.length - 1);

    tempSteps.push({
      array: [...arr], comparing: [], swapping: [], pivotIdx: -1,
      message: `[Финал]: Быстрая сортировка завершена. Все рекурсивные ветви выполнены успешно!`
    });

    setSteps(tempSteps);
    setCurrentStep(0);
  };

  useEffect(() => {
    if (subView === 'sorting-analysis') {
      generateRandomRaceData(arraySize);
    }
  }, [subView, arraySize, analysisAlgo1, analysisAlgo2]); 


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

  useEffect(() => {
    const container = logContainerRef.current;
    if (container) {
      container.scrollTop = container.scrollHeight;
    }
  }, [currentStep]);


  // База данных готового кода
  const codeTemplates = {
    bubble: {
      cpp: `void bubbleSort(int arr[], int n) {\n    for (int i = 0; i < n-1; i++)\n        for (int j = 0; j < n-i-1; j++)\n            if (arr[j] > arr[j+1])\n                swap(arr[j], arr[j+1]);\n}`,
      python: `def bubble_sort(arr):\n    n = len(arr)\n    for i in range(n):\n        for j in range(0, n-i-1):\n            if arr[j] > arr[j+1]:\n                arr[j], arr[j+1] = arr[j+1], arr[j]`,
      js: `function bubbleSort(arr) {\n    let n = arr.length;\n    for (let i = 0; i < n; i++) {\n        for (let j = 0; j < n - i - 1; j++) {\n            if (arr[j] > arr[j + 1]) {\n                [arr[j], arr[j + 1]] = [arr[j + 1], arr[j]];\n            }\n        }\n    }\n}`
    },
    selection: {
      cpp: `void selectionSort(int arr[], int n) {\n    for (int i = 0; i < n-1; i++) {\n        int min_idx = i;\n        for (int j = i+1; j < n; j++)\n            if (arr[j] < arr[min_idx])\n                min_idx = j;\n        swap(arr[min_idx], arr[i]);\n    }\n}`,
      python: `def selection_sort(arr):\n    n = len(arr)\n    for i in range(n):\n        min_idx = i\n        for j in range(i+1, n):\n            if arr[j] < arr[min_idx]:\n                min_idx = j\n        arr[i], arr[arr[min_idx]] = arr[arr[min_idx]], arr[i]`,
      js: `function selectionSort(arr) {\n    let n = arr.length;\n    for (let i = 0; i < n - 1; i++) {\n        let minIdx = i;\n        for (let j = i + 1; j < n; j++) {\n            if (arr[j] < arr[minIdx]) minIdx = j;\n        }\n        [arr[i], arr[minIdx]] = [arr[minIdx], arr[i]];\n    }\n}`
    },
    quick: {
      cpp: `void quickSort(int arr[], int low, int high) {\n    if (low < high) {\n        int pi = partition(arr, low, high);\n        quickSort(arr, low, pi - 1);\n        quickSort(arr, pi + 1, high);\n    }\n}`,
      python: `def quick_sort(arr, low, high):\n    if low < high:\n        pi = partition(arr, low, high)\n        quick_sort(arr, low, pi-1)\n        quick_sort(arr, pi+1, high)`,
      js: `function quickSort(arr, left = 0, right = arr.length - 1) {\n    if (left < right) {\n        let pivotIndex = partition(arr, left, right);\n        quickSort(arr, left, pivotIndex - 1);\n        quickSort(arr, pivotIndex + 1, right);\n    }\n    return arr;\n}`
    }
  };

  return (
    <div style={articleContainerStyle}>
        {/* ХЕДЕР */}
            {subView !== 'sorting-analysis' && (
        <>

      <header style={headerStyle}>
        <h1 style={titleStyle}>
          {subView === 'sorting-theory' && 'Сортировка пузырьком (Bubble Sort)'}
          {subView === 'sorting-selection' && 'Сортировка выбором (Selection Sort)'}
          {subView === 'sorting-quick' && 'Быстрая сортировка (Quick Sort)'}
        </h1>
        <div style={metaStyle}>
          <span>Модуль обучения</span>
          <span style={{ color: '#0672C9' }}>•</span>
          <span>Сложность алгоритма: {subView === 'sorting-quick' ? 'O(N log N)' : 'O(N²)'}</span>
        </div>
        <hr style={dividerStyle} />
      </header>

      {/* ОПИСАНИЕ */}
      <section style={textSectionStyle}>
        <p style={{ ...paragraphStyle, marginBottom: '15px' }}>
          {subView === 'sorting-theory' && 'Сортировка пузырьком (Bubble Sort) — это классический базовый алгоритм, основанный на итерационном сравнении и обмене соседних элементов. В процессе выполнения более тяжелые элементы постепенно смещаются к концу контейнера, подобно пузырькам воздуха. Метод является стабильным и не требует выделения дополнительной памяти, однако демонстрирует низкую эффективность на больших объемах данных.'}
          {subView === 'sorting-selection' && 'Сортировка выбором (Selection Sort) улучшает показатели базового обменного процесса за счет оптимизации количества перестановок. Контейнер условно разделяется на две части: отсортированную и неотсортированную. Алгоритм на каждом проходе сканирует неотсортированную область, находит минимальный элемент и меняет его местами с первым элементом неотсортированной части, постепенно расширяя границы упорядоченной зоны.'}
          {subView === 'sorting-quick' && 'Быстрая сортировка (Quick Sort) — это высокоэффективный универсальный алгоритм, построенный на методологии «разделяй и властвуй». Он выбирает фиксированный опорный элемент (pivot) и перераспределяет структуру так, чтобы все элементы, меньшие опорного, оказались слева, а большие — справа. Затем процесс рекурсивно повторяется для сформированных подмассивов, что обеспечивает колоссальный прирост производительности.'}
        </p>
      </section>



      {/* ИНТЕРАКТИВНАЯ ВИЗУАЛИЗАЦИЯ */}
      <section style={interactiveSectionStyle}>
        <div style={sectionLabelStyle}>Живая демонстрация шагов алгоритма</div>
        
        {/* ввод */}
        <div style={inputGroupStyle}>
          <input
            type="text"
            value={inputValue}
            onChange={(e) => {
              setInputValue(e.target.value);
              setInputError(''); 
            }}
            style={inputStyle}
            placeholder="Например: 45, 12, 89, 7"
          />
          
            <button 
              onClick={() => {
                const parsed = inputValue.split(',')
                  .map(item => item.trim())
                  .filter(item => item !== '')
                  .map(Number)
                  .filter(item => !isNaN(item));
                  
                if (parsed.length > 0) {
                  setArray(parsed);
                  handleGenerateSteps(parsed);
                  setInputError(''); 
                } else {
                  setInputError('Ошибка: используйте числа, разделенные запятыми (например: 45, 12, 89).');
                }
              }} 
              style={applyButtonStyle}
            >
              Применить
            </button>

        </div>
        {inputError && (
            <div style={{ 
              color: '#ff3b30', 
              fontSize: '14px', 
              marginTop: '8px',
              marginBottom: '8px',
              fontFamily: 'monospace'
            }}>
              {inputError}
            </div>
          )}
          

        {/* Двухпанельная зона*/}
        <div style={vizGridStyle}>
          {/* Левая панель*/}
          <div style={{
            flex: 2,
            border: '1px dashed rgba(6, 53, 201, 0.4)',
            borderRadius: '12px',
            backgroundColor: 'rgba(1, 11, 46, 0.6)', 
            minHeight: '240px',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'flex-end',
            gap: '12px',
            padding: '25px'
          }}>
            {((steps && steps[currentStep]) ? steps[currentStep].array : (array || [])).map((value, index) => {
              const stepInfo = steps && steps[currentStep] ? steps[currentStep] : null;
              const isComparing = stepInfo?.comparing && stepInfo.comparing.includes(index);
              const isSwapping = stepInfo?.swapping && stepInfo.swapping.includes(index);
              const isPivot = stepInfo?.pivotIdx === index;

              let barColor = '#0672C9'; 
              if (isComparing) barColor = '#ff9500'; 
              if (isSwapping) barColor = '#ff3b30';  
              if (isPivot) barColor = '#5856d6';  

              return (
                <div
                  key={index}
                  style={{
                    width: '45px',
                    height: `${Math.max(40, Math.min(value * 2, 180))}px`,
                    backgroundColor: barColor,
                    color: '#fff',
                    borderRadius: '6px',
                    display: 'flex',
                    justifyContent: 'flex-end',
                    flexDirection: 'column',
                    alignItems: 'center',
                    paddingBottom: '8px',
                    fontWeight: 'bold',
                    fontSize: '14px',
                    boxShadow: isSwapping || isComparing 
                      ? `0 0 15px ${barColor}` 
                      : '0 4px 10px rgba(0,0,0,0.3)',
                    transition: 'all 0.2s ease', 
                    border: isPivot ? '2px solid #fff' : 'none'
                  }}
                >
                  {value}
                </div>
              );
            })}
          </div>
          {/* Правая панель */}
          <div style={{
            flex: 1,
            backgroundColor: 'rgba(3, 26, 99, 0.5)',
            borderRadius: '12px',
            padding: '20px',
            border: '1px solid rgba(6, 53, 201, 0.4)',
            display: 'flex',
            flexDirection: 'column',
            maxHeight: '240px'
          }}>
            <h4 style={{ margin: '0 0 15px 0', color: '#fff', fontSize: '14px', fontFamily: 'var(--font-subheading)' }}>
              Трассировка выполнения кода
            </h4>
                        <div 
              id="log-scroll-container"
              ref={logContainerRef} 
              style={{ 
                display: 'flex', 
                flexDirection: 'column', 
                gap: '8px', 
                fontSize: '12px', 
                overflowY: 'auto', 
                flex: 1,
                paddingRight: '5px'
              }}
            >
              {steps && steps.slice(0, currentStep + 1).map((step, idx) => {
                const isCurrent = idx === currentStep;
                return (
                  <div
                    key={idx}
                    style={{
                      padding: '8px',
                      backgroundColor: isCurrent ? 'rgba(6, 114, 201, 0.3)' : 'rgba(255, 255, 255, 0.05)',
                      borderRadius: '6px',
                      border: isCurrent ? '1px solid #0672C9' : '1px solid rgba(255,255,255,0.05)',
                      color: isCurrent ? '#FFFFFF' : '#8fa0ca',
                      fontWeight: isCurrent ? 'bold' : 'normal',
                      transition: 'all 0.15s ease'
                    }}
                  >
                    {idx === 0 ? '✓' : isCurrent ? '▶' : '•'} {step.message}
                  </div>
                );
              })}
            </div>

          </div>
        </div>

        {/* Плеер */}
        <div style={playerWrapperStyle}>
        <Player 
          isPlaying={isPlaying} 
          setIsPlaying={setIsPlaying}
          speed={speed}
          setSpeed={setSpeed}
          currentStep={currentStep}
          totalSteps={steps.length}
          onStepForward={() => setCurrentStep(prev => Math.min(steps.length - 1, prev + 1))}
          onStepBackward={() => setCurrentStep(prev => Math.max(0, prev - 1))}
          onReset={() => { setIsPlaying(false); setCurrentStep(0); }}
        />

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
          <pre style={codePreStyle}>   {(() => {
     let currentAlgoKey = 'bubble';
     if (subView === 'sorting-selection') currentAlgoKey = 'selection';
     if (subView === 'sorting-quick') currentAlgoKey = 'quick';
     
     return codeTemplates[currentAlgoKey] ? codeTemplates[currentAlgoKey][selectedLang] : '';
   })()}
        </pre>
        </div>
      </section>

      {/* АНАЛИЗ ТЕОРИЯ, ПРЕИМУЩЕСТВА И НЕДОСТАТКИ*/}
      <section style={{ display: 'flex', flexDirection: 'column', gap: '30px', marginTop: '35px' }}>
        
        <div>
          <h4 style={sectionTitleStyle}>Теоретический анализ вычислительной сложности</h4>
          <p style={{ ...paragraphStyle, marginBottom: '12px' }}>
            <strong>Временная сложность (Time Complexity):</strong>
            {subView === 'sorting-theory' && ' Составляет O(n²) в среднем и худшем сценарии из-за наличия вложенных циклов. В оптимизированной модификации с флагом проверок на лучшем (уже упорядоченном) массиве сложность снижается до линейной величины O(n).'}
            {subView === 'sorting-selection' && ' Строго равна O(n²) во всех без исключения случаях (лучшем, среднем, худшем). Алгоритм лишен адаптивности: внутренний цикл обязан выполнить полное сканирование остатка структуры для гарантированного поиска минимума.'}
            {subView === 'sorting-quick' && ' Демонстрирует логарифмическую эффективность O(n log n) в лучшем и среднем сценариях, что делает его одним из самых быстрых методов общего назначения. В худшем случае (при выборе минимального или максимального элемента в качестве pivot на отсортированных данных) сложность падает до квадратичных O(n²).'}
          </p>
          <p style={paragraphStyle}>
            <strong>Затраты памяти (Auxiliary Space):</strong>
            {subView === 'sorting-theory' && ' Равны стабильным O(1). Алгоритм полностью выполняется «на месте» (In-place), модифицируя исходное адресное пространство и не создавая копий данных.'}
            {subView === 'sorting-selection' && ' Составляют O(1). Потребление памяти абсолютно статично, дополнительные динамические буферы или вспомогательные массивы для вычислений не привлекаются.'}
            {subView === 'sorting-quick' && ' Равны O(log n) в среднем сценарии. Дополнительная память расходуется не на хранение элементов, а на поддержку системного стека вызовов при обработке рекурсивных ветвей алгоритма.'}
          </p>
        </div>

        <div>
          <h4 style={sectionTitleStyle}>Преимущества алгоритма</h4>
          {subView === 'sorting-theory' && (
            <>
              <p style={{ ...paragraphStyle, marginBottom: '12px' }}>
                <strong>Концептуальная простота:</strong> Логика алгоритма интуитивно понятна, чрезвычайно легка для проектирования, написания исходного кода и отладки начинающими разработчиками.
              </p>
              <p style={{ ...paragraphStyle, marginBottom: '12px' }}>
                <strong>Стабильность процесса:</strong> Алгоритм является строго стабильным. Элементы с идентичными ключевыми значениями гарантированно сохраняют свое исходное относительное расположение.
              </p>
              <p style={paragraphStyle}>
                <strong>Эффективность на малых объемах:</strong> На структурах, состоящих из нескольких элементов, или на почти отсортированных массивах Bubble Sort может работать быстрее сложных рекурсивных методов.
              </p>
            </>
          )}
          {subView === 'sorting-selection' && (
            <>
              <p style={{ ...paragraphStyle, marginBottom: '12px' }}>
                <strong>Минимум операций записи:</strong> Алгоритм совершает не более O(n) фактических обменов элементами. Это делает его незаменимым при работе с физическими накопителями, где циклы перезаписи стоят дорого (например, Flash-память или EEPROM).
              </p>
              <p style={{ ...paragraphStyle, marginBottom: '12px' }}>
                <strong>Предсказуемость поведения:</strong> Количество итераций и шагов процессора полностью фиксировано и не зависит от первоначального хаоса или упорядоченности входных данных.
              </p>
              <p style={paragraphStyle}>
                <strong>In-place перегруппировка:</strong> Логика поиска минимального индекса выполняется в рамках исходной памяти, экономя системные ресурсы RAM.
              </p>
            </>
          )}
          {subView === 'sorting-quick' && (
            <>
              <p style={{ ...paragraphStyle, marginBottom: '12px' }}>
                <strong>Максимальная практическая скорость:</strong> На реальных вычислительных задачах Quick Sort значительно опережает большинство конкурентов благодаря оптимальной организации внутренних циклов процессора.
              </p>
              <p style={{ ...paragraphStyle, marginBottom: '12px' }}>
                <strong>Эффективная работа с кэшем:</strong> Алгоритм обладает превосходной локальностью ссылок. Это позволяет центральному процессору компьютера реже обращаться к медленной RAM и обрабатывать данные напрямую через сверхбыструю кэш-память.
              </p>
              <p style={paragraphStyle}>
                <strong>Широкий спектр применения:</strong> Модификации именно этого алгоритма лежат в основе встроенных систем сортировки большинства современных языков программирования (например, движки V8 в JavaScript или библиотеки C++).
              </p>
            </>
          )}
        </div>

        <div>
          <h4 style={sectionTitleStyle}>Недостатки алгоритма</h4>
          {subView === 'sorting-theory' && (
            <>
              <p style={{ ...paragraphStyle, marginBottom: '12px' }}>
                <strong>Низкая производительность:</strong> Квадратичная зависимость времени O(n²) приводит к лавинообразному росту нагрузки на процессор при масштабировании структуры свыше 1000 элементов.
              </p>
              <p style={paragraphStyle}>
                <strong>Избыточность операций:</strong> Алгоритм тратит слишком много времени на непрерывные локальные перестановки соседних элементов, нагружая шину данных.
              </p>
            </>
          )}
          {subView === 'sorting-selection' && (
            <>
              <p style={{ ...paragraphStyle, marginBottom: '12px' }}>
                <strong>Отсутствие адаптивности:</strong> Алгоритм тратит одинаково много времени на обработку как абсолютно хаотичного, так и уже идеально отсортированного массива.
              </p>
              <p style={paragraphStyle}>
                <strong>Нестабильность метода:</strong> В процессе поиска глобального минимума и последующего обмена алгоритм может случайным образом нарушить первоначальный взаимный порядок равных элементов.
              </p>
            </>
          )}
          {subView === 'sorting-quick' && (
            <>
              <p style={{ ...paragraphStyle, marginBottom: '12px' }}>
                <strong>Деградация производительности:</strong> При неудачном подборе опорного элемента (например, постоянном выборе крайнего значения в отсортированном массиве) скорость падает до O(n²), а стек вызовов переполняется.
              </p>
              <p style={{ ...paragraphStyle, marginBottom: '12px' }}>
                <strong>Повышенные риски безопасности:</strong> Предсказуемость деградации Quick Sort позволяет злоумышленникам организовывать DoS-атаки, умышленно отправляя на сервер массивы специального вида для вызова максимальной сложности вычислений.
              </p>
              <p style={paragraphStyle}>
                <strong>Сложность отладки:</strong> Рекурсивное ветвление и постоянное динамическое изменение границ подмассивов усложняют ручную трассировку кода и локализацию логических ошибок.
              </p>
            </>
          )}
        </div>

      </section>

        </>
        )}


      {/* СРАВНИТЕЛЬНЫЙ АНАЛИЗ*/}
      {subView === 'sorting-analysis' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
          
          <header style={headerStyle}>
            <h1 style={titleStyle}>Экспериментальный анализ и бенчмаркинг</h1>
            <div style={metaStyle}>
              <span>Модуль сравнения эффективности алгоритмов</span>
            </div>
            <hr style={dividerStyle} />
          </header>

          <section style={sectionCardStyle}>
            <h3 style={sectionTitleStyle}>Настройка параметров тестирования</h3>
            <p style={paragraphStyle}>
              Выберите два алгоритма для сравнения и объем генерируемого массива. Программа создаст идентичные наборы случайных чисел для обоих треков, чтобы обеспечить абсолютную честность эксперимента.
            </p>
            
              {/* Панель настройки */}
              <div style={{ 
                ...interactiveSectionStyle,
                display: 'flex', 
                flexWrap: 'wrap', 
                gap: '20px', 
                alignItems: 'center', 
                margin: '20px 0',
              }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <label style={{ fontSize: '11px', fontWeight: 'bold', color: '#6D94E6' }}>АЛГОРИТМ №1</label>
                <select value={analysisAlgo1} onChange={(e) => handleAlgoChange(1,e.target.value)} style={selectStyle}>
                  <option value="bubble">Сортировка пузырьком (Bubble)</option>
                  <option value="selection">Сортировка выбором (Selection)</option>
                  <option value="quick">Быстрая сортировка (Quick)</option>
                </select>
              </div>

              <span style={{ fontWeight: 'bold', color: '#0672C9', marginTop: '16px' }}>VS</span>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <label style={{ fontSize: '11px', fontWeight: 'bold', color: '#6D94E6' }}>АЛГОРИТМ №2</label>
                <select value={analysisAlgo2} onChange={(e) => handleAlgoChange(2,e.target.value)} style={selectStyle}>
                  <option value="bubble">Сортировка пузырьком (Bubble)</option>
                  <option value="selection">Сортировка выбором (Selection)</option>
                  <option value="quick">Быстрая сортировка (Quick)</option>
                </select>
              </div>

              {analysisError && (
                <div style={{ 
                  color: '#ff3b30', 
                  fontSize: '12px', 
                  marginTop: '8px', 
                  fontWeight: 'bold', 
                  width: '100%' 
                }}>
                  {analysisError}
                </div>
              )}

              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <label style={{ fontSize: '11px', fontWeight: 'bold', color: '#6D94E6' }}>ОБЪЕМ ДАННЫХ (N)</label>
                <select 
                  value={arraySize} 
                  onChange={(e) => setArraySize(Number(e.target.value))} 
                  style={selectStyle}
                >
                  <option value="10">10 элементов</option>
                  <option value="50">50 элементов</option>
                  <option value="100">100 элементов</option> 
                </select>
              </div>



              {/* Кнопка запуска гонки */}
              <button 
                onClick={runAnalysis} 
                disabled={isBenchmarking} 
                style={{
                  ...benchButtonStyle,
                  marginTop: '16px',
                  backgroundColor: isBenchmarking ? '#aaa' : '#5856d6',
                  cursor: isBenchmarking ? 'not-allowed' : 'pointer'
                }}
              >
                {isBenchmarking ? ' Вычисление гонки...' : ' Запустить гонку алгоритмов'}
              </button>
            </div>

            {/* ЭКРАНЫ ДВУХ ГОНОЧНЫХ ТРЕКОВ */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '25px', marginTop: '25px' }}>
              
              {/* Гоночный трек №1 */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <div style={{ fontSize: '14px', fontWeight: 'bold', color: '#FFFFFF' }}>
                  Экран №1: {
                    analysisAlgo1 === 'bubble' ? 'Пузырьковая сортировка (Bubble)' : 
                    analysisAlgo1 === 'selection' ? 'Сортировка выбором (Selection)' : 'Быстрая сортировка (Quick)'
                  }
                </div>
                <div style={{ ...raceCanvasStyle, alignItems: 'flex-end' }}>
                  {raceArray1 && raceArray1.map((value, i) => {
                    return (
                      <div key={i} style={{
                        flex: 1,
                        height: `${Math.max(5, Math.min(value, 140))}px`,
                        backgroundColor: timeResult1 > 0 ? '#34c759' : '#0672C9',
                        transition: 'all 0.4s ease'
                      }} />
                    );
                  })}
                </div>
                <div style={timeBadgeStyle}>
                  Время выполнения: {timeResult1 > 0 ? `${timeResult1.toFixed(4)} мс` : '0.0000 мс'}
                </div>
              </div>

              {/* Гоночный трек №2 */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <div style={{ fontSize: '14px', fontWeight: 'bold', color: '#FFFFFF' }}>
                  Экран №2: {
                    analysisAlgo2 === 'bubble' ? 'Пузырьковая сортировка (Bubble)' : 
                    analysisAlgo2 === 'selection' ? 'Сортировка выбором (Selection)' : 'Быстрая сортировка (Quick)'
                  }
                </div>
                <div style={{ ...raceCanvasStyle, alignItems: 'flex-end' }}>
                  {raceArray2 && raceArray2.map((value, i) => {
                    return (
                      <div key={i} style={{
                        flex: 1,
                        height: `${Math.max(5, Math.min(value, 140))}px`,
                        backgroundColor: timeResult2 > 0 ? '#34c759' : '#ff9500',
                        transition: 'all 0.4s ease'
                      }} />
                    );
                  })}
                </div>
                <div style={timeBadgeStyle}>
                  Время выполнения: {timeResult2 > 0 ? `${timeResult2.toFixed(4)} мс` : '0.0000 мс'}
                </div>
              </div>

            </div>

            {/* ГРАФИК CHART.JS */}
            {chartData1 && chartData2 && (
              <div style={{
                marginTop: '40px',
                padding: '25px',
                backgroundColor: 'rgba(1, 11, 46, 0.5)',
                border: '1px solid rgba(6, 53, 201, 0.4)',
                borderRadius: '12px',
                boxShadow: '0 10px 30px rgba(0,0,0,0.3)'
              }}>
                <h3 style={{ ...sectionTitleStyle, fontSize: '18px', marginBottom: '5px' }}>
                  График вычислительной сложности T(N)
                </h3>
                <p style={{ ...paragraphStyle, fontSize: '13.5px', color: '#8fa0ca', marginBottom: '25px' }}>
                  Экспериментальные кривые зависимости времени выполнения от объема входных данных. Сравнение параболического роста O(N^2) и пологого логарифмического тренда O(N * logN).
                </p>

                {/* Оболочка графика */}
                <div style={{ height: '320px', position: 'relative', marginBottom: '25px' }}>
                  <Line 
                    options={{
                      responsive: true,
                      maintainAspectRatio: false,
                      plugins: {
                        legend: {
                          position: 'top',
                          labels: { color: '#D4E1F4', font: { size: 12 } }
                        },
                        tooltip: {
                          backgroundColor: '#010b2e',
                          titleColor: '#FFFFFF',
                          bodyColor: '#D4E1F4',
                          borderColor: 'rgba(6, 53, 201, 0.6)',
                          borderWidth: 1
                        }
                      },
                      scales: {
                        x: {
                          grid: { color: 'rgba(6, 53, 201, 0.1)' },
                          ticks: { color: '#8fa0ca' },
                          title: { display: true, text: 'Количество элементов (N)', color: '#6D94E6' }
                        },
                        y: {
                          grid: { color: 'rgba(6, 53, 201, 0.1)' },
                          ticks: { color: '#8fa0ca' },
                          title: { display: true, text: 'Время выполнения (мс)', color: '#6D94E6' }
                        }
                      }
                    }}
                    data={{
                      labels: arraySize === 10 
                        ? ['2 эл.', '4 эл.', '6 эл.', '8 эл.', '10 эл.']
                        : arraySize === 50
                        ? ['10 эл.', '20 эл.', '30 эл.', '40 эл.', '50 эл.']
                        : ['20 эл.', '40 эл.', '60 эл.', '80 эл.', '100 эл.'],
                      datasets: [
                        {
                          label: analysisAlgo1 === 'bubble' ? 'Экран 1: Пузырек' : analysisAlgo1 === 'selection' ? 'Экран 1: Выбор' : 'Экран 1: Быстрая',
                          data: chartData1,
                          borderColor: '#0672C9',
                          backgroundColor: '#0672C9',
                          tension: 0.3,
                          pointRadius: 5
                        },
                        {
                          label: analysisAlgo2 === 'bubble' ? 'Экран 2: Пузырек' : analysisAlgo2 === 'selection' ? 'Экран 2: Выбор' : 'Экран 2: Быстрая',
                          data: chartData2,
                          borderColor: '#ff9500',
                          backgroundColor: '#ff9500',
                          tension: 0.3,
                          pointRadius: 5
                        }
                      ]
                    }}

                  />
                </div>

                {/* ВЫВОД ПО ИТОГАМ ГОНКИ */}
                {showAnalysisResults && (
                <div style={{
                  backgroundColor: 'rgba(6, 53, 201, 0.15)',
                  borderLeft: '4px solid #0672C9',
                  padding: '15px 20px',
                  borderRadius: '0 8px 8px 0',
                  fontSize: '14px',
                  lineHeight: '1.6',
                  color: '#D4E1F4',
                  fontFamily: 'var(--font-body)'
                }}>
                  <strong style={{ color: '#fff', display: 'block', marginBottom: '8px', fontSize: '15px' }}>
                    Заключение по результатам эксперимента:
                  </strong>{' '}
                  
                  {(() => {
                    const name1 = analysisAlgo1 === 'bubble' ? 'Сортировка пузырьком' : analysisAlgo1 === 'selection' ? 'Сортировка выбором' : 'Быстрая сортировка';
                    const name2 = analysisAlgo2 === 'bubble' ? 'Сортировка пузырьком' : analysisAlgo2 === 'selection' ? 'Сортировка выбором' : 'Быстрая сортировка';
                    
                    const isFirstFaster = timeResult1 < timeResult2;
                    const winnerName = isFirstFaster ? name1 : name2;
                    const loserName = isFirstFaster ? name2 : name1;
                    const winnerTime = isFirstFaster ? timeResult1 : timeResult2;
                    const loserTime = isFirstFaster ? timeResult2 : timeResult1;
                    
                    const ratio = loserTime && winnerTime ? (loserTime / winnerTime).toFixed(1) : '1.0';

                    return (
                      <span>
                        В ходе эксперимента была проведена одновременная гонка алгоритмов на идентичном случайном массиве объемом в <strong>{arraySize} элементов</strong>. 
                        <br /><br />
                        • <strong>{name1}</strong> обработала структуру за <strong style={{ color: '#0672C9' }}>{timeResult1.toFixed(4)} мс</strong>.
                        <br />
                        • <strong>{name2}</strong> завершила обработку за <strong style={{ color: '#ff9500' }}>{timeResult2.toFixed(4)} мс</strong>.
                        <br /><br />
                        По итогам замеров победителем становится <strong>{winnerName}</strong>. Данный алгоритм справился с задачей быстрее, чем <em>{loserName}</em>, примерно <strong>в {ratio} раз(а)</strong>. 
                        
                      </span>
                    );
                  })()}
                </div>
                )}


              </div>
            )}



          </section>

        </div>
      )}

    </div>

    
  );
}

// СТИЛИ 
const articleContainerStyle = {
  maxWidth: '1000px',
  margin: '0 auto',
  padding: '40px 20px 120px 20px',
  fontFamily: "'Open Sans', sans-serif",
  color: '#D4E1F4',
  backgroundColor: '#031A63', 
};

const headerStyle = {
  marginBottom: '25px',
};

const titleStyle = {
  fontFamily: "'Poppins', sans-serif",
  fontSize: '2.4rem',
  color: '#FFFFFF',
  fontWeight: '700',
  marginBottom: '10px',
};

const metaStyle = {
  display: 'flex',
  gap: '15px',
  fontSize: '13px',
  color: '#6D94E6',
};

const dividerStyle = {
  border: 'none',
  borderTop: '1px solid rgba(6, 53, 201, 0.3)',
  marginTop: '20px',
};

const textSectionStyle = {
  marginBottom: '30px',
};

const paragraphStyle = {
  fontSize: '15px',
  lineHeight: '1.7',
  color: '#D4E1F4',
};

const interactiveSectionStyle = {
  backgroundColor: 'rgba(3, 26, 99, 0.4)',
  border: '1px solid rgba(6, 53, 201, 0.4)',
  borderRadius: '12px',padding: '25px',
  marginBottom: '35px',boxShadow: '0 10px 30px rgba(6, 53, 201, 0.2)',
};

const sectionLabelStyle = {
  fontSize: '11px',
  textTransform: 'uppercase',
  color: '#6D94E6',
  fontWeight: 'bold',
  letterSpacing: '1px',
  marginBottom: '15px',
};

const inputGroupStyle = {
  display: 'flex',gap: '10px',
  marginBottom: '20px',
};

const inputStyle = {
  flex: 1,padding: '10px 14px',
  fontSize: '14px',backgroundColor: '#031A63',
  border: '1px solid rgba(6, 53, 201, 0.6)',
  borderRadius: '6px',color: '#FFFFFF',
  outline: 'none',};
  
const applyButtonStyle = {
  padding: '10px 20px',backgroundColor: '#0672C9',
  color: '#FFFFFF',border: 'none',
  borderRadius: '6px',fontWeight: 'bold',
  cursor: 'pointer',transition: 'background-color 0.2s',
};
  
const vizGridStyle = {
  display: 'grid',gridTemplateColumns: '2fr 1fr',
  gap: '20px',marginBottom: '20px',
};
  
const canvasStyle = {
  border: '1px solid rgba(6, 53, 201, 0.3)',
  borderRadius: '8px',backgroundColor: 'rgba(1, 11, 46, 0.6)',
  height: '200px',display: 'flex',justifyContent: 'center',
  alignItems: 'flex-end',gap: '10px',padding: '20px',
};
  
const traceStyle = {
  backgroundColor: 'rgba(1, 11, 46, 0.4)',
  borderRadius: '8px',padding: '15px',
  border: '1px solid rgba(6, 53, 201, 0.3)',
  display: 'flex',flexDirection: 'column',
};
  
const traceLogContainerStyle = {
  display: 'flex',flexDirection: 'column',gap: '8px',
  fontSize: '12px',fontFamily: 'monospace',
};
 
const playerWrapperStyle = {
  borderTop: '1px solid rgba(6, 53, 201, 0.2)',
  paddingTop: '15px',};
    
const codeSectionStyle = {
  border: '1px solid rgba(6, 53, 201, 0.4)',borderRadius: '12px',
  overflow: 'hidden',marginBottom: '35px',};
      
const codeHeaderStyle = {
  backgroundColor: 'rgba(1, 11, 46, 0.8)',
  borderBottom: '1px solid rgba(6, 53, 201, 0.4)',padding: '0 15px',};
        
const langButtonStyle = {
  padding: '12px 20px',fontSize: '13px',
  fontWeight: '600',border: 'none',cursor: 'pointer',
  transition: 'all 0.2s',};
          
const codeBodyStyle = {backgroundColor: '#010b2e', padding: '20px',};
            
const codePreStyle = {
  margin: 0,color: '#D4E1F4',fontFamily: "'Courier New', monospace", 
  fontSize: '13px',lineHeight: '1.6',overflowX: 'auto',whiteSpace: 'pre-wrap'
};
  
const complexitySectionStyle = {marginBottom: '35px',};
    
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
  gap: '8px'
};
 
const prosConsTextStyle = { fontSize: '13.5px',lineHeight: '1.6',color: '#D4E1F4',};

const selectStyle = {
  padding: '10px 14px',
  fontSize: '14px',
  borderRadius: '6px',
  border: '1px solid rgba(6, 53, 201, 0.6)',
  outline: 'none',
  backgroundColor: '#010b2e', 
  color: '#FFFFFF',
  cursor: 'pointer',
  fontFamily: "'Open Sans', sans-serif",
  boxShadow: '0 4px 10px rgba(0, 0, 0, 0.3)',
};

const benchButtonStyle = {
  padding: '12px 24px',
  fontSize: '14px',
  fontWeight: 'bold',
  color: '#FFFFFF',
  border: 'none',
  borderRadius: '6px',
  backgroundColor: '#0672C9', 
  boxShadow: '0 4px 14px rgba(6, 114, 201, 0.4)',
  transition: 'all 0.2s ease',
  cursor: 'pointer'
};


const raceCanvasStyle = {
  height: '160px',
  backgroundColor: '#010b2e',
  borderRadius: '8px',
  padding: '15px 10px',
  display: 'flex',
  gap: '2px',
  border: '1px solid rgba(6, 53, 201, 0.4)',
  overflow: 'hidden'
};

const timeBadgeStyle = {
  padding: '10px',
  backgroundColor: 'rgba(1, 11, 46, 0.4)',
  border: '1px solid rgba(6, 53, 201, 0.3)',
  borderRadius: '6px',
  fontSize: '13px',
  fontFamily: 'monospace',
  fontWeight: 'bold',
  color: '#D4E1F4'
};

const sectionCardStyle = {
  backgroundColor: 'rgba(3, 26, 99, 0.4)',
  border: '1px solid rgba(6, 53, 201, 0.4)',
  borderRadius: '12px',
  padding: '25px',
  boxShadow: '0 10px 30px rgba(6, 53, 201, 0.2)'
};

    
export default SortingView;


