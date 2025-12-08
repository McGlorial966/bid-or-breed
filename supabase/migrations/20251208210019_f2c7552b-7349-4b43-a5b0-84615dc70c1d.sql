-- Insert base achievements
INSERT INTO achievements (name, description, icon, category, points_reward, rarity, requirements)
VALUES 
  ('First Bid', 'Place your first bid on an auction', '🔨', 'auction', 50, 'common', '{"action": "first_bid", "count": 1}'),
  ('Active Bidder', 'Place 10 bids on auctions', '💪', 'auction', 100, 'common', '{"action": "bid_count", "count": 10}'),
  ('Bidding Pro', 'Place 50 bids on auctions', '🎯', 'auction', 300, 'rare', '{"action": "bid_count", "count": 50}'),
  ('First Win', 'Win your first auction', '🏆', 'auction', 200, 'rare', '{"action": "first_win", "count": 1}'),
  ('Champion Bidder', 'Win 5 auctions', '👑', 'auction', 500, 'epic', '{"action": "win_count", "count": 5}'),
  ('Social Starter', 'Get your first follower', '👤', 'social', 25, 'common', '{"action": "followers_milestone", "count": 1}'),
  ('Rising Star', 'Reach 10 followers', '⭐', 'social', 100, 'common', '{"action": "followers_milestone", "count": 10}'),
  ('Popular', 'Reach 50 followers', '🌟', 'social', 300, 'rare', '{"action": "followers_milestone", "count": 50}'),
  ('Influencer', 'Reach 100 followers', '✨', 'social', 500, 'epic', '{"action": "followers_milestone", "count": 100}'),
  ('First Post', 'Create your first post', '📝', 'community', 25, 'common', '{"action": "first_post", "count": 1}'),
  ('Content Creator', 'Create 10 posts', '📚', 'community', 100, 'common', '{"action": "post_count", "count": 10}'),
  ('Profile Complete', 'Complete your profile with photo and bio', '✅', 'profile', 50, 'common', '{"action": "profile_complete"}'),
  ('First Sale', 'Complete your first sale as a breeder', '💵', 'commerce', 200, 'rare', '{"action": "first_sale", "count": 1}'),
  ('Top Seller', 'Complete 10 sales', '💰', 'commerce', 500, 'epic', '{"action": "sale_count", "count": 10}')
ON CONFLICT (name) DO NOTHING;