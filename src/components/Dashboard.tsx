import { useState, useEffect } from 'react';
import { Heart, Mail, ImageIcon, UserPlus, LogOut, Send, Inbox } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { supabase, Letter, Memory, Connection } from '../lib/supabase';
import WriteLetter from './WriteLetter';
import LettersList from './LettersList';
import MemoriesGallery from './MemoriesGallery';
import ConnectPartner from './ConnectPartner';

type Tab = 'inbox' | 'sent' | 'write' | 'memories' | 'connect';

export default function Dashboard() {
  const { user, profile, signOut } = useAuth();
  const [activeTab, setActiveTab] = useState<Tab>('inbox');
  const [unreadCount, setUnreadCount] = useState(0);
  const [partner, setPartner] = useState<Connection | null>(null);

  useEffect(() => {
    if (user) {
      loadUnreadCount();
      loadPartner();

      const subscription = supabase
        .channel('letters_changes')
        .on('postgres_changes',
          { event: '*', schema: 'public', table: 'letters', filter: `to_user_id=eq.${user.id}` },
          () => {
            loadUnreadCount();
          }
        )
        .subscribe();

      return () => {
        subscription.unsubscribe();
      };
    }
  }, [user]);

  const loadUnreadCount = async () => {
    if (!user) return;

    const { count } = await supabase
      .from('letters')
      .select('*', { count: 'exact', head: true })
      .eq('to_user_id', user.id)
      .eq('is_read', false);

    setUnreadCount(count || 0);
  };

  const loadPartner = async () => {
    if (!user) return;

    const { data } = await supabase
      .from('connections')
      .select(`
        *,
        partner_profile:partner_id(*)
      `)
      .or(`user_id.eq.${user.id},partner_id.eq.${user.id}`)
      .eq('status', 'accepted')
      .maybeSingle();

    if (data) {
      setPartner(data);
    }
  };

  const handleSignOut = async () => {
    await signOut();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-rose-50 via-pink-50 to-red-50">
      <nav className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-br from-rose-500 to-red-500 rounded-full flex items-center justify-center">
                <Heart className="w-5 h-5 text-white fill-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-800">Love Letters</h1>
                <p className="text-xs text-gray-500">Welcome, {profile?.display_name}</p>
              </div>
            </div>
            <button
              onClick={handleSignOut}
              className="flex items-center space-x-2 px-4 py-2 text-gray-600 hover:text-gray-800 transition"
            >
              <LogOut className="w-4 h-4" />
              <span className="text-sm">Sign Out</span>
            </button>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl shadow-sm p-4 space-y-2">
              <button
                onClick={() => setActiveTab('inbox')}
                className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition ${
                  activeTab === 'inbox'
                    ? 'bg-rose-50 text-rose-700'
                    : 'text-gray-700 hover:bg-gray-50'
                }`}
              >
                <Inbox className="w-5 h-5" />
                <span className="font-medium">Inbox</span>
                {unreadCount > 0 && (
                  <span className="ml-auto bg-rose-500 text-white text-xs px-2 py-1 rounded-full">
                    {unreadCount}
                  </span>
                )}
              </button>

              <button
                onClick={() => setActiveTab('sent')}
                className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition ${
                  activeTab === 'sent'
                    ? 'bg-rose-50 text-rose-700'
                    : 'text-gray-700 hover:bg-gray-50'
                }`}
              >
                <Send className="w-5 h-5" />
                <span className="font-medium">Sent</span>
              </button>

              <button
                onClick={() => setActiveTab('write')}
                className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition ${
                  activeTab === 'write'
                    ? 'bg-rose-50 text-rose-700'
                    : 'text-gray-700 hover:bg-gray-50'
                }`}
              >
                <Mail className="w-5 h-5" />
                <span className="font-medium">Write Letter</span>
              </button>

              <button
                onClick={() => setActiveTab('memories')}
                className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition ${
                  activeTab === 'memories'
                    ? 'bg-rose-50 text-rose-700'
                    : 'text-gray-700 hover:bg-gray-50'
                }`}
              >
                <ImageIcon className="w-5 h-5" />
                <span className="font-medium">Memories</span>
              </button>

              <button
                onClick={() => setActiveTab('connect')}
                className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition ${
                  activeTab === 'connect'
                    ? 'bg-rose-50 text-rose-700'
                    : 'text-gray-700 hover:bg-gray-50'
                }`}
              >
                <UserPlus className="w-5 h-5" />
                <span className="font-medium">Connect</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-3">
            <div className="bg-white rounded-xl shadow-sm p-6">
              {activeTab === 'inbox' && <LettersList type="inbox" onUpdate={loadUnreadCount} />}
              {activeTab === 'sent' && <LettersList type="sent" onUpdate={loadUnreadCount} />}
              {activeTab === 'write' && <WriteLetter partner={partner} />}
              {activeTab === 'memories' && <MemoriesGallery />}
              {activeTab === 'connect' && <ConnectPartner onConnect={loadPartner} />}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
