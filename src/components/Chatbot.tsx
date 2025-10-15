import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { MessageCircle, X, Send } from 'lucide-react';

interface Message {
  id: string;
  text: string;
  isBot: boolean;
  timestamp: Date;
}

const predefinedQA = {
  'how to play': 'Complete quizzes, challenges, and games to earn points and badges! 🎮',
  'what is greenverse': 'Greenverse is a gamified environmental education platform where you learn about sustainability through fun activities! 🌱',
  'how to earn points': 'Earn points by completing quizzes (20 points per correct answer), challenges (10-40 points), and games! 🏆',
  'what are badges': 'Badges are achievements you earn for completing activities. Each badge gives bonus points! 🏅',
  'how streaks work': 'Complete activities daily to maintain your streak. Miss a day and it resets to 0! 🔥',
  'quiz categories': 'We have Environment, Energy, Water, Waste, Biodiversity, and Coding quizzes! 📚',
  'games available': 'Play Eco Runner, Picture Games, and take interactive quizzes! 🎯',
  'leaderboard': 'Check the leaderboard to see top players and compete with friends! 🥇',
  'help': 'Ask me about: how to play, earning points, badges, streaks, quizzes, games, or leaderboard! 💬'
};

const Chatbot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      text: 'Hi! I\'m your Greenverse assistant! 🌱 Ask me about games, points, badges, or type "help" for options!',
      isBot: true,
      timestamp: new Date()
    }
  ]);
  const [input, setInput] = useState('');

  const getBotResponse = (userInput: string): string => {
    const query = userInput.toLowerCase().trim();
    
    for (const [key, response] of Object.entries(predefinedQA)) {
      if (query.includes(key)) {
        return response;
      }
    }
    
    return 'I can help with: how to play, earning points, badges, streaks, quizzes, games, or leaderboard. Type "help" for more options! 🤖';
  };

  const sendMessage = () => {
    if (!input.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      text: input,
      isBot: false,
      timestamp: new Date()
    };

    const botResponse: Message = {
      id: (Date.now() + 1).toString(),
      text: getBotResponse(input),
      isBot: true,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage, botResponse]);
    setInput('');
  };

  return (
    <>
      {/* Chat Toggle Button */}
      <Button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed bottom-4 right-4 z-50 rounded-full w-14 h-14 shadow-lg bg-green-500 hover:bg-green-600"
      >
        {isOpen ? <X className="h-6 w-6" /> : <MessageCircle className="h-6 w-6" />}
      </Button>

      {/* Chat Window */}
      {isOpen && (
        <Card className="fixed bottom-20 right-4 z-40 w-80 h-96 shadow-xl">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm flex items-center">
              🤖 Greenverse Assistant
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0 flex flex-col h-full">
            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-3 space-y-2">
              {messages.map(message => (
                <div
                  key={message.id}
                  className={`flex ${message.isBot ? 'justify-start' : 'justify-end'}`}
                >
                  <div
                    className={`max-w-xs p-2 rounded-lg text-sm ${
                      message.isBot
                        ? 'bg-gray-100 text-gray-800'
                        : 'bg-green-500 text-white'
                    }`}
                  >
                    {message.text}
                  </div>
                </div>
              ))}
            </div>

            {/* Input */}
            <div className="p-3 border-t flex gap-2">
              <Input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask me anything..."
                onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
                className="text-sm"
              />
              <Button onClick={sendMessage} size="sm">
                <Send className="h-4 w-4" />
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </>
  );
};

export default Chatbot;