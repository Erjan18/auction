export interface Profile {
  id: string;
  email: string;
  display_name: string;
  avatar_url: string;
  is_admin: boolean;
  created_at: string;
}

export interface Auction {
  id: string;
  user_id: string;
  title: string;
  description: string;
  image_url: string;
  starting_price: number;
  current_price: number;
  ends_at: string;
  status: 'active' | 'completed' | 'cancelled';
  winner_id: string | null;
  category: string;
  created_at: string;
  profiles?: Profile;
}

export interface Bid {
  id: string;
  auction_id: string;
  user_id: string;
  amount: number;
  created_at: string;
  profiles?: Profile;
}
