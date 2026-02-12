
import { RankEntry, UserState } from '../types';

const NAMES = [
  "Ana Silva", "Carlos B.", "Mariana X.", "Pedro99", "Júlia Game", 
  "Lucas_Dev", "Bia_Rocket", "Felipe Z.", "Gabi Arts", "Rafa Tech",
  "Davi Pro", "Lara Speed", "Bruno123", "Carla.M", "Diego.F"
];

const COLORS = [
  "bg-red-500", "bg-blue-500", "bg-green-500", "bg-yellow-500", 
  "bg-purple-500", "bg-pink-500", "bg-indigo-500", "bg-orange-500"
];

// Generates a mock leaderboard
export const generateMockRanking = (type: 'GLOBAL' | 'LOCAL', userState: UserState): RankEntry[] => {
  const data: RankEntry[] = [];
  const baseScore = 15000; // Arbitrary XP base
  
  // Calculate user mock score based on history length and streak
  const userScore = baseScore + (userState.streak * 500) + (Object.keys(userState.history).length * 100);

  // Determine user rank (approx top 15% for motivation)
  const userRank = type === 'GLOBAL' ? 142 : 28;
  const totalItems = type === 'GLOBAL' ? 50 : 30;

  // Generate Top 3
  for (let i = 1; i <= 3; i++) {
    data.push({
      id: `top-${i}`,
      name: NAMES[i % NAMES.length] + (type === 'GLOBAL' ? " 🇺🇸" : " 🇧🇷"),
      score: userScore + ((4 - i) * 2000) + Math.floor(Math.random() * 500),
      rank: i,
      streak: 10 + Math.floor(Math.random() * 50),
      isUser: false,
      avatarColor: COLORS[i % COLORS.length],
      country: type === 'GLOBAL' ? 'USA' : 'BRA'
    });
  }

  // Generate surroundings of the user
  // In a real app, this would be paginated. Here we mock a list.
  
  // Fillers between 3 and User
  // We only show a few above the user to make the list look populated
  const startRank = Math.max(4, userRank - 5);
  
  for (let i = startRank; i < userRank + 10; i++) {
    if (i === userRank) {
      data.push({
        id: 'user-me',
        name: 'Você',
        score: userScore,
        rank: i,
        streak: userState.streak,
        isUser: true,
        avatarColor: 'bg-indigo-600',
        country: 'BRA'
      });
    } else {
       data.push({
        id: `rank-${i}`,
        name: NAMES[i % NAMES.length] + (type === 'GLOBAL' ? " 🌍" : " 🇧🇷"),
        score: userScore + ((userRank - i) * 150) + Math.floor(Math.random() * 50),
        rank: i,
        streak: Math.max(0, userState.streak + (Math.random() > 0.5 ? 5 : -5)),
        isUser: false,
        avatarColor: COLORS[i % COLORS.length],
        country: type === 'GLOBAL' ? 'WLD' : 'BRA'
      });
    }
  }

  return data.sort((a, b) => a.rank - b.rank);
};

export const generateFriendsRanking = (userState: UserState): RankEntry[] => {
  // Mock friends
  const friends = [
    { name: "Marcos (Primo)", scoreDiff: 2000, streak: 12 },
    { name: "Alice Trabalho", scoreDiff: 500, streak: 5 },
    { name: "João Escola", scoreDiff: -1500, streak: 2 }
  ];

  const baseScore = 15000 + (userState.streak * 500);
  
  const list: RankEntry[] = friends.map((f, i) => ({
    id: `friend-${i}`,
    name: f.name,
    score: baseScore + f.scoreDiff,
    rank: 0, // calc later
    streak: f.streak,
    isUser: false,
    avatarColor: COLORS[i % COLORS.length],
    country: 'BRA'
  }));

  // Add User
  list.push({
    id: 'user-me',
    name: 'Você',
    score: baseScore,
    rank: 0,
    streak: userState.streak,
    isUser: true,
    avatarColor: 'bg-indigo-600',
    country: 'BRA'
  });

  // Sort and assign rank
  list.sort((a, b) => b.score - a.score);
  return list.map((item, index) => ({ ...item, rank: index + 1 }));
};
