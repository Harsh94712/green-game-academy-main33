import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useGame } from '@/contexts/GameContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Trophy, Leaf, BookOpen, Target, Star, Award, Users, Flame, User } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { getUserQuizResults } from '@/lib/firebaseServices';
import { getStreakMessage } from '@/lib/streakManager';

const Dashboard = () => {
  const { user, userProfile, logout } = useAuth();
  const { challenges, completeChallenge, isLoading: gameLoading } = useGame();
  const navigate = useNavigate();
  const [recentQuizzes, setRecentQuizzes] = useState<any[]>([]);
  const [loadingQuizzes, setLoadingQuizzes] = useState(true);
  
  // Calculate challenge progress
  const completedChallenges = challenges.filter(c => c.completed).length;
  const totalChallenges = 100; // Show out of 100
  const completionRate = completedChallenges;

  // Load recent quiz results from Firebase
  useEffect(() => {
    const loadRecentQuizzes = async () => {
      if (!user) {
        setLoadingQuizzes(false);
        return;
      }
      
      try {
        const quizResults = await getUserQuizResults(user.id, 5);
        setRecentQuizzes(quizResults);
      } catch (error) {
        console.error('Error loading recent quizzes:', error);
        // Use user-specific local storage as fallback
        const localQuizzes = JSON.parse(localStorage.getItem(`recentQuizzes_${user.id}`) || '[]');
        setRecentQuizzes(localQuizzes);
      } finally {
        setLoadingQuizzes(false);
      }
    };

    loadRecentQuizzes();
  }, [user]);

  // Using badges from game context

  if (gameLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading Greenverse...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Mobile-optimized Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-2 sm:px-4 lg:px-8">
          <div className="flex justify-between items-center py-3 sm:py-4">
            <div className="flex items-center space-x-2 sm:space-x-4">
              <h1 className="text-lg sm:text-2xl font-bold text-green-600">🌱 <span className="hidden sm:inline">Greenverse</span></h1>
              <Badge variant="secondary" className="text-xs sm:text-sm">Lv {user?.level || 1}</Badge>
            </div>
            <div className="flex items-center space-x-1 sm:space-x-4">
              <Button onClick={() => navigate('/leaderboard')} variant="outline" size="sm" className="mobile-touch-target">
                <Users className="h-4 w-4 sm:mr-2" />
                <span className="hidden sm:inline">Leaderboard</span>
              </Button>
              <Button onClick={() => navigate('/profile')} variant="outline" size="sm" className="mobile-touch-target">
                <User className="h-4 w-4 sm:mr-2" />
                <span className="hidden sm:inline">Profile</span>
              </Button>
              <div className="text-right hidden md:block">
                <p className="text-sm text-gray-600">Welcome back,</p>
                <p className="font-semibold">{user?.name}</p>
              </div>
              <Button onClick={logout} variant="outline" size="sm" className="mobile-touch-target">
                <span className="sm:hidden">🚪</span>
                <span className="hidden sm:inline">Logout</span>
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Mobile-optimized Stats Overview */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-6 mb-6 sm:mb-8">
          <Card className="hover:shadow-md transition-shadow">
            <CardContent className="p-3 sm:p-6">
              <div className="flex items-center">
                <Trophy className="h-6 w-6 sm:h-8 sm:w-8 text-yellow-500 flex-shrink-0" />
                <div className="ml-2 sm:ml-4 min-w-0">
                  <p className="text-xs sm:text-sm font-medium text-gray-600 truncate">Points</p>
                  <p className="text-lg sm:text-2xl font-bold">{userProfile?.totalPoints || 0}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="hover:shadow-md transition-shadow">
            <CardContent className="p-3 sm:p-6">
              <div className="flex items-center">
                <Flame className="h-6 w-6 sm:h-8 sm:w-8 text-orange-500 flex-shrink-0" />
                <div className="ml-2 sm:ml-4 min-w-0">
                  <p className="text-xs sm:text-sm font-medium text-gray-600 truncate">Streak</p>
                  <p className="text-lg sm:text-2xl font-bold">{userProfile?.streak || 0}</p>
                  <p className="text-xs text-gray-500 hidden sm:block">{getStreakMessage(userProfile?.streak || 0)}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="hover:shadow-md transition-shadow">
            <CardContent className="p-3 sm:p-6">
              <div className="flex items-center">
                <Award className="h-6 w-6 sm:h-8 sm:w-8 text-purple-500 flex-shrink-0" />
                <div className="ml-2 sm:ml-4 min-w-0">
                  <p className="text-xs sm:text-sm font-medium text-gray-600 truncate">Badges</p>
                  <p className="text-lg sm:text-2xl font-bold">{userProfile?.badges.length || 0}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="hover:shadow-md transition-shadow">
            <CardContent className="p-3 sm:p-6">
              <div className="flex items-center">
                <Star className="h-6 w-6 sm:h-8 sm:w-8 text-blue-500 flex-shrink-0" />
                <div className="ml-2 sm:ml-4 min-w-0">
                  <p className="text-xs sm:text-sm font-medium text-gray-600 truncate">Level</p>
                  <p className="text-lg sm:text-2xl font-bold">{userProfile?.level || 1}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Content */}
        <Tabs defaultValue="challenges" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="challenges" className="text-xs sm:text-sm">
              <span className="sm:hidden">🎯</span>
              <span className="hidden sm:inline">Daily Challenges</span>
            </TabsTrigger>
            <TabsTrigger value="quizzes" className="text-xs sm:text-sm">
              <span className="sm:hidden">🎮</span>
              <span className="hidden sm:inline">Quizzes</span>
            </TabsTrigger>
            <TabsTrigger value="badges" className="text-xs sm:text-sm">
              <span className="sm:hidden">🏆</span>
              <span className="hidden sm:inline">Badges</span>
            </TabsTrigger>
            <TabsTrigger value="progress" className="text-xs sm:text-sm">
              <span className="sm:hidden">📈</span>
              <span className="hidden sm:inline">Progress</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="challenges">
            <div className="space-y-6">
              {/* Code Today Eco Button */}
              <Card className="bg-gradient-to-r from-green-50 to-blue-50 border-green-200 shadow-lg">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <div className="w-12 h-12 bg-gradient-to-r from-green-500 to-blue-500 rounded-full flex items-center justify-center shadow-md">
                        <span className="text-white text-xl">💻</span>
                      </div>
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900">Code Today Eco</h3>
                        <p className="text-sm text-gray-600">Complete coding challenges with environmental focus</p>
                        <div className="flex items-center space-x-2 mt-1">
                          <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded-full">+50 pts</span>
                          <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded-full">Coding</span>
                        </div>
                      </div>
                    </div>
                    <Button 
                      variant="default" 
                      size="lg"
                      onClick={() => {
                        // Navigate to coding challenges page
                        navigate('/coding-challenges');
                      }}
                      className="shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300 bg-gradient-to-r from-green-500 to-blue-500 hover:from-green-600 hover:to-blue-600"
                    >
                      Start Coding
                      <span className="ml-2">🚀</span>
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* Coding Challenges */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <span className="text-xl mr-2">💻</span>
                    Coding Challenges
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {challenges.filter(c => c.category === 'coding').map((challenge) => (
                      <div key={challenge.id} className="flex items-center justify-between p-4 border rounded-lg hover:shadow-md transition-shadow bg-gradient-to-r from-blue-50 to-green-50">
                        <div className="flex items-center space-x-3">
                          <button
                            onClick={() => completeChallenge(challenge.id)}
                            disabled={challenge.completed}
                            className={`w-4 h-4 rounded-full ${challenge.completed ? 'bg-green-500' : 'bg-gray-300 hover:bg-gray-400'} ${!challenge.completed ? 'cursor-pointer' : 'cursor-not-allowed'} transition-colors`}
                          />
                          <div>
                            <span className={challenge.completed ? 'line-through text-gray-500' : 'text-gray-900 font-medium'}>{challenge.title}</span>
                            <p className="text-sm text-gray-600">{challenge.description}</p>
                          </div>
                        </div>
                        <Badge variant={challenge.completed ? 'default' : 'secondary'} className="bg-blue-100 text-blue-800">
                          +{challenge.points} pts
                        </Badge>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Daily Eco Challenges */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Leaf className="h-5 w-5 mr-2" />
                    Daily Eco Challenges
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {challenges.filter(c => c.category !== 'coding').map((challenge) => (
                      <div key={challenge.id} className="flex items-center justify-between p-4 border rounded-lg hover:shadow-md transition-shadow">
                        <div className="flex items-center space-x-3">
                          <button
                            onClick={() => completeChallenge(challenge.id)}
                            disabled={challenge.completed}
                            className={`w-4 h-4 rounded-full ${challenge.completed ? 'bg-green-500' : 'bg-gray-300 hover:bg-gray-400'} ${!challenge.completed ? 'cursor-pointer' : 'cursor-not-allowed'} transition-colors`}
                          />
                          <span className={challenge.completed ? 'line-through text-gray-500' : 'text-gray-900'}>{challenge.title}</span>
                        </div>
                        <Badge variant={challenge.completed ? 'default' : 'secondary'}>
                          +{challenge.points} pts
                        </Badge>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="quizzes">
            <div className="space-y-6">
              {/* Special Games Section */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                <Card className="bg-gradient-to-r from-pink-50 to-purple-50 border-pink-200 shadow-lg">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        <div className="w-12 h-12 bg-gradient-to-r from-pink-500 to-purple-500 rounded-full flex items-center justify-center shadow-md">
                          <span className="text-white text-xl">🎮</span>
                        </div>
                        <div>
                          <h3 className="text-lg font-semibold text-gray-900">Picture Games</h3>
                          <p className="text-sm text-gray-600">Interactive picture games for kids</p>
                          <div className="flex items-center space-x-2 mt-1">
                            <span className="text-xs bg-pink-100 text-pink-800 px-2 py-1 rounded-full">Kid-Friendly</span>
                          </div>
                        </div>
                      </div>
                      <Button 
                        variant="default" 
                        size="lg"
                        onClick={() => navigate('/picture-game')}
                        className="shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300 bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-600 hover:to-purple-600"
                      >
                        Play
                        <span className="ml-2">🎯</span>
                      </Button>
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-gradient-to-r from-orange-50 to-green-50 border-orange-200 shadow-lg">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        <div className="w-12 h-12 bg-gradient-to-r from-orange-500 to-green-500 rounded-full flex items-center justify-center shadow-md">
                          <span className="text-white text-xl">🏃</span>
                        </div>
                        <div>
                          <h3 className="text-lg font-semibold text-gray-900">Eco Runner</h3>
                          <p className="text-sm text-gray-600">Jump over trees to save the forest!</p>
                          <div className="flex items-center space-x-2 mt-1">
                            <span className="text-xs bg-orange-100 text-orange-800 px-2 py-1 rounded-full">Action Game</span>
                          </div>
                        </div>
                      </div>
                      <Button 
                        variant="default" 
                        size="lg"
                        onClick={() => navigate('/runner-game')}
                        className="shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300 bg-gradient-to-r from-orange-500 to-green-500 hover:from-orange-600 hover:to-green-600"
                      >
                        Play
                        <span className="ml-2">🌲</span>
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Quiz Categories */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <Card className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => navigate('/quiz?category=environment')}>
                  <CardContent className="p-6 text-center">
                    <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                      <span className="text-2xl">🌍</span>
                    </div>
                    <h3 className="font-semibold mb-2">Environment & Climate</h3>
                    <p className="text-sm text-gray-600 mb-4">Test your knowledge about climate change and environmental issues</p>
                    <Badge variant="secondary">5 Questions</Badge>
                  </CardContent>
                </Card>

                <Card className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => navigate('/quiz?category=energy')}>
                  <CardContent className="p-6 text-center">
                    <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                      <span className="text-2xl">⚡</span>
                    </div>
                    <h3 className="font-semibold mb-2">Energy & Resources</h3>
                    <p className="text-sm text-gray-600 mb-4">Learn about renewable energy and resource conservation</p>
                    <Badge variant="secondary">5 Questions</Badge>
                  </CardContent>
                </Card>

                <Card className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => navigate('/quiz?category=coding')}>
                  <CardContent className="p-6 text-center">
                    <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                      <span className="text-2xl">💻</span>
                    </div>
                    <h3 className="font-semibold mb-2">Eco-Coding</h3>
                    <p className="text-sm text-gray-600 mb-4">Sustainable programming and green technology</p>
                    <Badge variant="secondary">5 Questions</Badge>
                  </CardContent>
                </Card>

                <Card className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => navigate('/quiz?category=waste')}>
                  <CardContent className="p-6 text-center">
                    <div className="w-12 h-12 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-4">
                      <span className="text-2xl">♻️</span>
                    </div>
                    <h3 className="font-semibold mb-2">Waste & Recycling</h3>
                    <p className="text-sm text-gray-600 mb-4">Understanding waste management and recycling</p>
                    <Badge variant="secondary">5 Questions</Badge>
                  </CardContent>
                </Card>

                <Card className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => navigate('/quiz?category=water')}>
                  <CardContent className="p-6 text-center">
                    <div className="w-12 h-12 bg-cyan-100 rounded-full flex items-center justify-center mx-auto mb-4">
                      <span className="text-2xl">💧</span>
                    </div>
                    <h3 className="font-semibold mb-2">Water Conservation</h3>
                    <p className="text-sm text-gray-600 mb-4">Water usage and conservation strategies</p>
                    <Badge variant="secondary">5 Questions</Badge>
                  </CardContent>
                </Card>

                <Card className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => navigate('/quiz?category=biodiversity')}>
                  <CardContent className="p-6 text-center">
                    <div className="w-12 h-12 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4">
                      <span className="text-2xl">🦋</span>
                    </div>
                    <h3 className="font-semibold mb-2">Biodiversity</h3>
                    <p className="text-sm text-gray-600 mb-4">Wildlife conservation and ecosystem protection</p>
                    <Badge variant="secondary">5 Questions</Badge>
                  </CardContent>
                </Card>

                <Card className="hover:shadow-lg transition-shadow cursor-pointer bg-gradient-to-br from-pink-50 to-purple-50 border-pink-200" onClick={() => navigate('/picture-game')}>
                  <CardContent className="p-6 text-center">
                    <div className="w-12 h-12 bg-pink-100 rounded-full flex items-center justify-center mx-auto mb-4">
                      <span className="text-2xl">🎮</span>
                    </div>
                    <h3 className="font-semibold mb-2 text-pink-700">Picture Games</h3>
                    <p className="text-sm text-gray-600 mb-4">Fun matching and identification games</p>
                    <Badge variant="secondary" className="bg-pink-100 text-pink-800">Interactive</Badge>
                  </CardContent>
                </Card>

                <Card className="hover:shadow-lg transition-shadow cursor-pointer bg-gradient-to-br from-orange-50 to-green-50 border-orange-200" onClick={() => navigate('/runner-game')}>
                  <CardContent className="p-6 text-center">
                    <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
                      <span className="text-2xl">🏃</span>
                    </div>
                    <h3 className="font-semibold mb-2 text-orange-700">Eco Runner</h3>
                    <p className="text-sm text-gray-600 mb-4">Jump over trees to protect the forest</p>
                    <Badge variant="secondary" className="bg-orange-100 text-orange-800">Action Game</Badge>
                  </CardContent>
                </Card>
              </div>

              {/* Recent Quiz Results */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <BookOpen className="h-5 w-5 mr-2" />
                    Recent Quiz Results
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {loadingQuizzes ? (
                    <div className="text-center py-8">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-500 mx-auto"></div>
                      <p className="text-gray-600 mt-2">Loading recent quizzes...</p>
                    </div>
                  ) : recentQuizzes.length === 0 ? (
                    <div className="text-center py-8">
                      <BookOpen className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                      <h3 className="text-lg font-semibold text-gray-600 mb-2">No Recent Quizzes</h3>
                      <p className="text-gray-500 mb-4">Complete some quizzes to see your results here!</p>
                      <Button onClick={() => navigate('/quiz')} variant="default">
                        Start Your First Quiz
                      </Button>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {recentQuizzes.map((quiz, index) => (
                        <div key={quiz.id || index} className="flex items-center justify-between p-4 border rounded-lg hover:shadow-md transition-shadow">
                          <div className="flex-1">
                            <h3 className="font-medium text-gray-900">{quiz.category ? `${quiz.category.charAt(0).toUpperCase() + quiz.category.slice(1)} Quiz` : 'Quiz'}</h3>
                            <div className="flex items-center space-x-4 text-sm text-gray-500">
                              <span>Score: {quiz.score}/{quiz.maxScore}</span>
                              <span>Percentage: {quiz.percentage}%</span>
                              <span>Points: +{quiz.points}</span>
                              <span>Category: {quiz.category}</span>
                            </div>
                            <div className="text-xs text-gray-400 mt-1">
                              Completed: {new Date(quiz.completedAt).toLocaleDateString()}
                            </div>
                          </div>
                          <div className="flex items-center space-x-2">
                            <Badge 
                              variant={quiz.percentage >= 90 ? "default" : quiz.percentage >= 70 ? "secondary" : "outline"}
                              className={
                                quiz.percentage >= 90 ? "bg-green-100 text-green-800" :
                                quiz.percentage >= 70 ? "bg-yellow-100 text-yellow-800" :
                                "bg-red-100 text-red-800"
                              }
                            >
                              {quiz.percentage >= 90 ? "Excellent" : quiz.percentage >= 70 ? "Good" : "Needs Improvement"}
                            </Badge>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="badges">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Award className="h-5 w-5 mr-2" />
                  Achievement Badges
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {userProfile?.badges.map((badge, index) => (
                    <div key={index} className="p-4 border rounded-lg text-center bg-green-50 border-green-200">
                      <div className="text-4xl mb-2">{badge.icon}</div>
                      <h3 className="font-medium">{badge.name}</h3>
                      <p className="text-sm text-gray-600 mt-1">{badge.description}</p>
                      <Badge className="mt-2">Earned!</Badge>
                      <p className="text-xs text-gray-500 mt-1">Earned: {new Date(badge.earnedAt).toLocaleDateString()}</p>
                    </div>
                  )) || (
                    <div className="col-span-3 text-center py-8">
                      <Award className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                      <h3 className="text-lg font-semibold text-gray-600 mb-2">No Badges Yet</h3>
                      <p className="text-gray-500">Complete challenges and quizzes to earn your first badge!</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="progress">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Level Progress</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div>
                      <div className="flex justify-between text-sm">
                        <span>Level {userProfile?.level || 1}</span>
                        <span>{userProfile?.totalPoints || 0}/1000 pts</span>
                      </div>
                      <Progress value={((userProfile?.totalPoints || 0) % 1000) / 10} className="mt-2" />
                    </div>
                    <p className="text-sm text-gray-600">
                      {1000 - ((userProfile?.totalPoints || 0) % 1000)} points to next level
                    </p>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Weekly Activity</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-sm">Challenges Completed</span>
                      <span className="text-sm font-medium">{completedChallenges}/{totalChallenges}</span>
                    </div>
                    <Progress value={completionRate} />
                    <div className="flex justify-between">
                      <span className="text-sm">Current Streak</span>
                      <span className="text-sm font-medium">{userProfile?.streak || 0} days</span>
                    </div>
                    <Progress value={Math.min(((userProfile?.streak || 0) / 30) * 100, 100)} />
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default Dashboard;