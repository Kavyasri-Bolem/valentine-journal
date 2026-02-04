import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type Profile = {
  id: string;
  email: string;
  display_name: string;
  avatar_url?: string;
  created_at: string;
};

export type Letter = {
  id: string;
  from_user_id: string;
  to_user_id: string;
  subject: string;
  content: string;
  is_read: boolean;
  created_at: string;
  from_profile?: Profile;
  to_profile?: Profile;
};

export type Memory = {
  id: string;
  user_id: string;
  image_url: string;
  caption: string;
  memory_date: string;
  created_at: string;
  profile?: Profile;
};

export type Connection = {
  id: string;
  user_id: string;
  partner_id: string;
  status: 'pending' | 'accepted';
  created_at: string;
  partner_profile?: Profile;
};
