
import React, { useState, useEffect } from 'react';
import { Trophy, Star, Gift, Target, Crown, Award } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { useAuth } from '@/context/AuthContext';
import { supabase } from '@/integrations/supabase/client';

interface UserRewards {
  points: number;
  level: number;
  experience_points: number;
  total_earned_points: number;
}

interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: string;
  category: string;
  points_reward: number;
  rarity: string;
  earned_at?: string;
}

const RewardsSystem = () => {
  const { user } = useAuth();
  const [rewards, setRewards] = useState<UserRewards | null>(null);
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [earnedAchievements, setEarnedAchievements] = useState<Achievement[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (user) {
      fetchRewardsData();
      fetchAchievements();
      fetchEarnedAchievements();
      
      // Set up real-time updates
      const channel = supabase
        .channel('rewards-updates')
        .on(
          'postgres_changes',
          { event: '*', schema: 'public', table: 'user_rewards', filter: `user_id=eq.${user.id}` },
          () => fetchRewardsData()
        )
        .on(
          'postgres_changes',
          { event: '*', schema: 'public', table: 'user_achievements', filter: `user_id=eq.${user.id}` },
          () => fetchEarnedAchievements()
        )
        .subscribe();

      return () => {
        supabase.removeChannel(channel);
      };
    }
  }, [user]);

  const fetchRewardsData = async () => {
    try {
      const { data, error } = await supabase
        .from('user_rewards')
        .select('*')
        .eq('user_id', user?.id)
        .maybeSingle();

      if (error && error.code !== 'PGRST116') {
        console.error('Error fetching rewards:', error);
        return;
      }

      // If no rewards record exists, create default values
      if (!data) {
        setRewards({
          points: 0,
          level: 1,
          experience_points: 0,
          total_earned_points: 0
        });
      } else {
        setRewards(data);
      }
    } catch (error) {
      console.error('Error:', error);
    }
  };

  const fetchAchievements = async () => {
    try {
      const { data, error } = await supabase
        .from('achievements')
        .select('*')
        .order('points_reward', { ascending: false });

      if (error) {
        console.error('Error fetching achievements:', error);
        return;
      }

      setAchievements(data || []);
    } catch (error) {
      console.error('Error:', error);
    }
  };

  const fetchEarnedAchievements = async () => {
    try {
      const { data, error } = await supabase
        .from('user_achievements')
        .select(`
          earned_at,
          achievements (*)
        `)
        .eq('user_id', user?.id);

      if (error && error.code !== 'PGRST116') {
        console.error('Error fetching earned achievements:', error);
        return;
      }

      const earned = data?.map((item: any) => ({
        ...item.achievements,
        earned_at: item.earned_at
      })) || [];
      
      setEarnedAchievements(earned);
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const getRarityColor = (rarity: string) => {
    switch (rarity) {
      case 'common':
        return 'bg-gray-100 text-gray-800';
      case 'rare':
        return 'bg-blue-100 text-blue-800';
      case 'epic':
        return 'bg-purple-100 text-purple-800';
      case 'legendary':
        return 'bg-yellow-100 text-yellow-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getLevelProgress = () => {
    if (!rewards) return 0;
    const pointsForNextLevel = (rewards.level + 1) * 1000;
    const pointsInCurrentLevel = rewards.experience_points % 1000;
    return (pointsInCurrentLevel / 1000) * 100;
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="animate-pulse">
          <div className="h-32 bg-gray-200 rounded-lg mb-4"></div>
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-20 bg-gray-200 rounded-lg"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Level & Points Overview */}
      <Card className="bg-gradient-to-r from-yellow-400 to-orange-500 text-white">
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="text-yellow-100 text-sm">Current Level</p>
              <p className="text-3xl font-bold">Level {rewards?.level || 1}</p>
            </div>
            <Crown className="h-8 w-8 text-yellow-200" />
          </div>
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>Progress to Level {(rewards?.level || 1) + 1}</span>
              <span>{Math.round(getLevelProgress())}%</span>
            </div>
            <Progress value={getLevelProgress()} className="h-2 bg-yellow-300" />
          </div>
          <div className="grid grid-cols-2 gap-4 mt-4 pt-4 border-t border-yellow-300">
            <div className="text-center">
              <p className="text-2xl font-bold">{rewards?.points || 0}</p>
              <p className="text-yellow-100 text-xs">Available Points</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold">{rewards?.total_earned_points || 0}</p>
              <p className="text-yellow-100 text-xs">Total Earned</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Earned Achievements */}
      {earnedAchievements.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Award className="h-5 w-5" />
              Your Achievements
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-3">
              {earnedAchievements.map((achievement) => (
                <div key={achievement.id} className="p-3 bg-gray-50 rounded-lg text-center">
                  <div className="text-2xl mb-1">{achievement.icon}</div>
                  <p className="font-medium text-sm">{achievement.name}</p>
                  <Badge className={getRarityColor(achievement.rarity)}>
                    {achievement.rarity}
                  </Badge>
                  <p className="text-xs text-gray-500 mt-1">
                    +{achievement.points_reward} points
                  </p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Available Achievements */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Target className="h-5 w-5" />
            Available Achievements
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {achievements
              .filter(ach => !earnedAchievements.find(earned => earned.id === ach.id))
              .map((achievement) => (
                <div key={achievement.id} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                  <div className="text-2xl">{achievement.icon}</div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <p className="font-medium text-sm">{achievement.name}</p>
                      <Badge className={getRarityColor(achievement.rarity)}>
                        {achievement.rarity}
                      </Badge>
                    </div>
                    <p className="text-xs text-gray-600">{achievement.description}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-sm text-green-600">
                      +{achievement.points_reward}
                    </p>
                    <p className="text-xs text-gray-500">points</p>
                  </div>
                </div>
              ))}
          </div>
        </CardContent>
      </Card>

      {/* Rewards Store Preview */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Gift className="h-5 w-5" />
            Rewards Store
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div>
                <p className="font-medium text-sm">10% off Premium Pet Food</p>
                <p className="text-xs text-gray-600">Valid for 30 days</p>
              </div>
              <div className="text-right">
                <p className="font-semibold text-sm">500 points</p>
                <Badge variant="outline">Coming Soon</Badge>
              </div>
            </div>
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div>
                <p className="font-medium text-sm">Free Shipping Coupon</p>
                <p className="text-xs text-gray-600">On orders over $50</p>
              </div>
              <div className="text-right">
                <p className="font-semibold text-sm">300 points</p>
                <Badge variant="outline">Coming Soon</Badge>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default RewardsSystem;
