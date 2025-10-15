import { useState, useEffect } from 'react';
import { useGame } from '@/contexts/GameContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { useNavigate } from 'react-router-dom';
import { Shuffle, Home, RotateCcw } from 'lucide-react';

interface GameItem {
  id: string;
  name: string;
  emoji: string;
  category: 'recycle' | 'nature' | 'energy' | 'water';
  description: string;
}

const gameItems: GameItem[] = [
  { id: '1', name: 'Plastic Bottle', emoji: '🍼', category: 'recycle', description: 'Goes in recycling bin' },
  { id: '2', name: 'Tree', emoji: '🌳', category: 'nature', description: 'Gives us oxygen' },
  { id: '3', name: 'Solar Panel', emoji: '☀️', category: 'energy', description: 'Clean energy from sun' },
  { id: '4', name: 'Water Drop', emoji: '💧', category: 'water', description: 'Save water every day' },
  { id: '5', name: 'Paper', emoji: '📄', category: 'recycle', description: 'Can be recycled' },
  { id: '6', name: 'Flower', emoji: '🌸', category: 'nature', description: 'Beautiful nature' },
  { id: '7', name: 'Wind Turbine', emoji: '💨', category: 'energy', description: 'Wind makes electricity' },
  { id: '8', name: 'Fish', emoji: '🐟', category: 'water', description: 'Lives in clean water' },
];

const categories = [
  { id: 'recycle', name: 'Recycling', emoji: '♻️', color: 'bg-green-100 border-green-300' },
  { id: 'nature', name: 'Nature', emoji: '🌿', color: 'bg-emerald-100 border-emerald-300' },
  { id: 'energy', name: 'Clean Energy', emoji: '⚡', color: 'bg-yellow-100 border-yellow-300' },
  { id: 'water', name: 'Water', emoji: '🌊', color: 'bg-blue-100 border-blue-300' },
];

const PictureGame = () => {
  const { completeQuiz } = useGame();
  const navigate = useNavigate();
  const [gameMode, setGameMode] = useState<'menu' | 'matching' | 'quiz'>('menu');
  const [shuffledItems, setShuffledItems] = useState<GameItem[]>([]);
  const [selectedItems, setSelectedItems] = useState<string[]>([]);
  const [currentCategory, setCurrentCategory] = useState<string>('');
  const [score, setScore] = useState(0);
  const [gameComplete, setGameComplete] = useState(false);
  const [quizMode, setQuizMode] = useState(false);
  const [currentQuizItem, setCurrentQuizItem] = useState<GameItem | null>(null);
  const [quizOptions, setQuizOptions] = useState<string[]>([]);
  const [quizScore, setQuizScore] = useState(0);
  const [quizQuestion, setQuizQuestion] = useState(0);

  const shuffleArray = (array: any[]) => {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  };

  const startMatchingGame = () => {
    setGameMode('matching');
    setShuffledItems(shuffleArray(gameItems));
    setSelectedItems([]);
    setScore(0);
    setGameComplete(false);
  };

  const startQuizGame = () => {
    setGameMode('quiz');
    setQuizMode(true);
    setQuizScore(0);
    setQuizQuestion(0);
    setGameComplete(false);
    generateQuizQuestion();
  };

  const generateQuizQuestion = () => {
    const randomItem = gameItems[Math.floor(Math.random() * gameItems.length)];
    setCurrentQuizItem(randomItem);
    
    const correctCategory = categories.find(c => c.id === randomItem.category)?.name || '';
    const wrongCategories = categories
      .filter(c => c.id !== randomItem.category)
      .map(c => c.name)
      .slice(0, 2);
    
    const options = shuffleArray([correctCategory, ...wrongCategories]);
    setQuizOptions(options);
  };

  const handleCategoryDrop = (categoryId: string, itemId: string) => {
    const item = gameItems.find(i => i.id === itemId);
    if (item && item.category === categoryId) {
      setScore(prev => prev + 1);
      setSelectedItems(prev => [...prev, itemId]);
      
      if (selectedItems.length + 1 === gameItems.length) {
        setGameComplete(true);
        completeQuiz(score + 1, gameItems.length, 'picture-matching');
      }
    }
  };

  const handleQuizAnswer = (selectedAnswer: string) => {
    if (!currentQuizItem) return;
    
    const correctCategory = categories.find(c => c.id === currentQuizItem.category)?.name || '';
    const isCorrect = selectedAnswer === correctCategory;
    
    if (isCorrect) {
      setQuizScore(prev => prev + 1);
    }
    
    if (quizQuestion + 1 >= 5) {
      setGameComplete(true);
      completeQuiz(quizScore + (isCorrect ? 1 : 0), 5, 'picture-quiz');
    } else {
      setQuizQuestion(prev => prev + 1);
      generateQuizQuestion();
    }
  };

  const resetGame = () => {
    setGameMode('menu');
    setGameComplete(false);
    setQuizMode(false);
    setScore(0);
    setQuizScore(0);
    setQuizQuestion(0);
    setSelectedItems([]);
  };

  if (gameMode === 'menu') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 mobile-game-container">
        <div className="max-w-4xl mx-auto p-2 sm:p-4">
          <div className="flex items-center justify-between mb-6 sm:mb-8 bg-white/80 backdrop-blur-sm rounded-lg p-3 shadow-sm">
            <h1 className="text-xl sm:text-2xl lg:text-4xl font-bold text-green-600 flex items-center">
              🎮 <span className="hidden sm:inline ml-2">Picture Games</span>
              <span className="sm:hidden ml-2">Games</span>
            </h1>
            <Button onClick={() => navigate('/dashboard')} variant="outline" className="mobile-touch-target">
              <Home className="h-4 w-4 sm:mr-2" />
              <span className="hidden sm:inline">Dashboard</span>
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
            <Card className="hover:shadow-lg transition-all cursor-pointer transform hover:scale-105 active:scale-95" onClick={startMatchingGame}>
              <CardHeader className="text-center pb-3 sm:pb-6">
                <div className="text-4xl sm:text-6xl mb-2 sm:mb-4 animate-mobile-bounce">🎯</div>
                <CardTitle className="text-lg sm:text-2xl text-green-600">Matching Game</CardTitle>
              </CardHeader>
              <CardContent className="text-center pt-0">
                <p className="text-sm sm:text-base text-gray-600 mb-3 sm:mb-4">
                  <span className="hidden sm:inline">Drag and drop items into the correct environmental categories!</span>
                  <span className="sm:hidden">Match items to categories!</span>
                </p>
                <Badge className="bg-green-100 text-green-800 text-xs sm:text-sm">8 Items to Match</Badge>
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-all cursor-pointer transform hover:scale-105 active:scale-95" onClick={startQuizGame}>
              <CardHeader className="text-center pb-3 sm:pb-6">
                <div className="text-4xl sm:text-6xl mb-2 sm:mb-4 animate-mobile-bounce">🧠</div>
                <CardTitle className="text-lg sm:text-2xl text-blue-600">Picture Quiz</CardTitle>
              </CardHeader>
              <CardContent className="text-center pt-0">
                <p className="text-sm sm:text-base text-gray-600 mb-3 sm:mb-4">
                  <span className="hidden sm:inline">Look at pictures and choose the right environmental category!</span>
                  <span className="sm:hidden">Choose the right category!</span>
                </p>
                <Badge className="bg-blue-100 text-blue-800 text-xs sm:text-sm">5 Questions</Badge>
              </CardContent>
            </Card>
          </div>

          <Card className="mt-6 sm:mt-8 bg-gradient-to-r from-yellow-50 to-orange-50 border-yellow-200">
            <CardContent className="p-4 sm:p-6 text-center">
              <h3 className="text-lg sm:text-xl font-semibold text-orange-600 mb-2">🌟 Learn While Playing!</h3>
              <p className="text-sm sm:text-base text-gray-700">
                <span className="hidden sm:inline">These games teach kids about recycling, nature, clean energy, and water conservation through fun activities!</span>
                <span className="sm:hidden">Learn about the environment through fun games!</span>
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  if (gameMode === 'matching') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 mobile-game-container">
        <div className="max-w-6xl mx-auto p-2 sm:p-4">
          <div className="flex items-center justify-between mb-4 sm:mb-6 bg-white/80 backdrop-blur-sm rounded-lg p-3 shadow-sm">
            <h1 className="text-lg sm:text-2xl lg:text-3xl font-bold text-green-600">🎯 <span className="hidden sm:inline">Matching Game</span></h1>
            <div className="flex items-center gap-2 sm:gap-4">
              <Badge variant="secondary" className="text-sm sm:text-lg px-2 sm:px-4 py-1 sm:py-2">
                {score}/{gameItems.length}
              </Badge>
              <Button onClick={resetGame} variant="outline" className="mobile-touch-target">
                <Home className="h-4 w-4 sm:mr-2" />
                <span className="hidden sm:inline">Menu</span>
              </Button>
            </div>
          </div>

          <div className="mb-4 sm:mb-6 px-2">
            <Progress value={(score / gameItems.length) * 100} className="h-3 sm:h-2" />
            <div className="flex justify-between text-xs text-gray-500 mt-1">
              <span>Progress</span>
              <span>{Math.round((score / gameItems.length) * 100)}%</span>
            </div>
          </div>

          {gameComplete ? (
            <Card className="text-center p-8 bg-gradient-to-r from-green-100 to-blue-100">
              <div className="text-6xl mb-4">🎉</div>
              <h2 className="text-3xl font-bold text-green-600 mb-4">Congratulations!</h2>
              <p className="text-xl text-gray-700 mb-6">
                You matched all {gameItems.length} items correctly!
              </p>
              <div className="flex justify-center gap-4">
                <Button onClick={startMatchingGame} className="bg-green-500 hover:bg-green-600">
                  <Shuffle className="h-4 w-4 mr-2" />
                  Play Again
                </Button>
                <Button onClick={resetGame} variant="outline">
                  <Home className="h-4 w-4 mr-2" />
                  Back to Menu
                </Button>
              </div>
            </Card>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-8">
              {/* Categories */}
              <div>
                <h3 className="text-lg sm:text-xl font-semibold mb-3 sm:mb-4 text-center">🗂️ Categories</h3>
                <div className="grid grid-cols-2 gap-2 sm:gap-4">
                  {categories.map(category => (
                    <Card 
                      key={category.id} 
                      className={`${category.color} min-h-24 sm:min-h-32 transition-all hover:shadow-md mobile-touch-target`}
                      onDrop={(e) => {
                        e.preventDefault();
                        const itemId = e.dataTransfer.getData('text/plain');
                        handleCategoryDrop(category.id, itemId);
                      }}
                      onDragOver={(e) => e.preventDefault()}
                      onClick={(e) => {
                        // Mobile tap-to-select functionality
                        if (window.innerWidth < 768 && currentCategory === '') {
                          setCurrentCategory(category.id);
                        }
                      }}
                    >
                      <CardContent className="p-2 sm:p-4 text-center flex flex-col justify-center h-full">
                        <div className="text-2xl sm:text-3xl mb-1 sm:mb-2">{category.emoji}</div>
                        <h4 className="font-semibold text-xs sm:text-sm">{category.name}</h4>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>

              {/* Items to Match */}
              <div>
                <h3 className="text-lg sm:text-xl font-semibold mb-3 sm:mb-4 text-center">
                  🎯 <span className="hidden sm:inline">Drag Items Here</span>
                  <span className="sm:hidden">Tap Items</span>
                </h3>
                <div className="grid grid-cols-2 gap-2 sm:gap-4">
                  {shuffledItems
                    .filter(item => !selectedItems.includes(item.id))
                    .map(item => (
                    <Card 
                      key={item.id}
                      className="cursor-move hover:shadow-lg transition-all bg-white border-2 border-dashed border-gray-300 mobile-touch-target active:scale-95"
                      draggable
                      onDragStart={(e) => {
                        e.dataTransfer.setData('text/plain', item.id);
                      }}
                      onClick={() => {
                        // Mobile tap functionality - auto-match to correct category
                        if (window.innerWidth < 768) {
                          handleCategoryDrop(item.category, item.id);
                        }
                      }}
                    >
                      <CardContent className="p-2 sm:p-4 text-center">
                        <div className="text-3xl sm:text-4xl mb-1 sm:mb-2">{item.emoji}</div>
                        <h4 className="font-medium text-xs sm:text-sm">{item.name}</h4>
                        <p className="text-xs text-gray-600 mt-1 hidden sm:block">{item.description}</p>
                      </CardContent>
                    </Card>
                  ))}
                </div>
                {window.innerWidth < 768 && (
                  <div className="mt-4 p-3 bg-blue-50 rounded-lg text-center">
                    <p className="text-sm text-blue-700">
                      📱 Tap items to match them automatically!
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  if (gameMode === 'quiz') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 p-4">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-3xl font-bold text-blue-600">🧠 Picture Quiz</h1>
            <div className="flex items-center gap-4">
              <Badge variant="secondary" className="text-lg px-4 py-2">
                Question: {quizQuestion + 1}/5
              </Badge>
              <Badge variant="secondary" className="text-lg px-4 py-2">
                Score: {quizScore}
              </Badge>
              <Button onClick={resetGame} variant="outline">
                <Home className="h-4 w-4 mr-2" />
                Menu
              </Button>
            </div>
          </div>

          <Progress value={((quizQuestion + 1) / 5) * 100} className="mb-6" />

          {gameComplete ? (
            <Card className="text-center p-8 bg-gradient-to-r from-blue-100 to-purple-100">
              <div className="text-6xl mb-4">🎉</div>
              <h2 className="text-3xl font-bold text-blue-600 mb-4">Quiz Complete!</h2>
              <p className="text-xl text-gray-700 mb-6">
                You got {quizScore} out of 5 questions correct!
              </p>
              <div className="flex justify-center gap-4">
                <Button onClick={startQuizGame} className="bg-blue-500 hover:bg-blue-600">
                  <RotateCcw className="h-4 w-4 mr-2" />
                  Try Again
                </Button>
                <Button onClick={resetGame} variant="outline">
                  <Home className="h-4 w-4 mr-2" />
                  Back to Menu
                </Button>
              </div>
            </Card>
          ) : currentQuizItem && (
            <Card className="p-8 text-center">
              <div className="text-8xl mb-6">{currentQuizItem.emoji}</div>
              <h2 className="text-2xl font-bold mb-4">Which category does this belong to?</h2>
              <p className="text-lg text-gray-600 mb-6">{currentQuizItem.name}</p>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 max-w-2xl mx-auto">
                {quizOptions.map((option, index) => (
                  <Button
                    key={index}
                    onClick={() => handleQuizAnswer(option)}
                    variant="outline"
                    className="p-6 text-lg hover:bg-blue-50 hover:border-blue-300"
                  >
                    {option}
                  </Button>
                ))}
              </div>
            </Card>
          )}
        </div>
      </div>
    );
  }

  return null;
};

export default PictureGame;