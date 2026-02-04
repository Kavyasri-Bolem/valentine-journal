import { useState, useEffect } from 'react';
import { UserPlus, Heart, Check, X, Mail } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { supabase, Connection, Profile } from '../lib/supabase';

interface ConnectPartnerProps {
  onConnect: () => void;
}

export default function ConnectPartner({ onConnect }: ConnectPartnerProps) {
  const { user } = useAuth();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [connections, setConnections] = useState<Connection[]>([]);
  const [pendingRequests, setPendingRequests] = useState<Connection[]>([]);

  useEffect(() => {
    if (user) {
      loadConnections();
    }
  }, [user]);

  const loadConnections = async () => {
    if (!user) return;

    const { data: sentOrAccepted } = await supabase
      .from('connections')
      .select(`
        *,
        partner_profile:partner_id(*)
      `)
      .eq('user_id', user.id);

    const { data: received } = await supabase
      .from('connections')
      .select(`
        *,
        partner_profile:user_id(*)
      `)
      .eq('partner_id', user.id)
      .eq('status', 'pending');

    setConnections(sentOrAccepted || []);
    setPendingRequests(received || []);
  };

  const handleSendRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    setLoading(true);
    setMessage('');

    try {
      const { data: partner } = await supabase
        .from('profiles')
        .select('*')
        .eq('email', email.toLowerCase())
        .maybeSingle();

      if (!partner) {
        setMessage('No user found with that email address.');
        setLoading(false);
        return;
      }

      if (partner.id === user.id) {
        setMessage("You can't connect with yourself!");
        setLoading(false);
        return;
      }

      const { error } = await supabase.from('connections').insert({
        user_id: user.id,
        partner_id: partner.id,
      });

      if (error) {
        if (error.code === '23505') {
          setMessage('Connection already exists!');
        } else {
          setMessage('Failed to send request. Please try again.');
        }
      } else {
        setMessage('Connection request sent!');
        setEmail('');
        loadConnections();
      }
    } catch (error) {
      setMessage('An error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleAcceptRequest = async (connectionId: string) => {
    await supabase
      .from('connections')
      .update({ status: 'accepted' })
      .eq('id', connectionId);

    loadConnections();
    onConnect();
  };

  const handleRejectRequest = async (connectionId: string) => {
    await supabase
      .from('connections')
      .delete()
      .eq('id', connectionId);

    loadConnections();
  };

  const acceptedConnection = connections.find(c => c.status === 'accepted');

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-800 mb-1">Connect with Your Partner</h2>
        <p className="text-gray-600">Share love letters and memories together</p>
      </div>

      {acceptedConnection ? (
        <div className="bg-green-50 border-2 border-green-200 rounded-xl p-6 text-center">
          <div className="w-16 h-16 bg-gradient-to-br from-green-400 to-green-500 rounded-full flex items-center justify-center mx-auto mb-4">
            <Heart className="w-8 h-8 text-white fill-white" />
          </div>
          <h3 className="text-xl font-bold text-gray-800 mb-2">
            Connected with {acceptedConnection.partner_profile?.display_name}
          </h3>
          <p className="text-gray-600">
            You can now send letters and share memories together!
          </p>
        </div>
      ) : (
        <form onSubmit={handleSendRequest} className="mb-8">
          <div className="flex gap-3">
            <div className="flex-1 relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-rose-500 focus:border-transparent outline-none transition"
                placeholder="Enter your partner's email"
                required
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-3 bg-gradient-to-r from-rose-500 to-red-500 text-white rounded-lg font-medium hover:from-rose-600 hover:to-red-600 transition shadow-md disabled:opacity-50"
            >
              {loading ? 'Sending...' : 'Send Request'}
            </button>
          </div>
          {message && (
            <p className={`mt-3 text-sm ${message.includes('sent') ? 'text-green-600' : 'text-red-600'}`}>
              {message}
            </p>
          )}
        </form>
      )}

      {pendingRequests.length > 0 && (
        <div className="mb-8">
          <h3 className="font-semibold text-gray-800 mb-4">Pending Requests</h3>
          <div className="space-y-3">
            {pendingRequests.map((request) => (
              <div
                key={request.id}
                className="flex items-center justify-between p-4 bg-rose-50 border-2 border-rose-200 rounded-lg"
              >
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-gradient-to-br from-rose-400 to-red-400 rounded-full flex items-center justify-center">
                    <span className="text-white font-medium">
                      {request.partner_profile?.display_name.charAt(0)}
                    </span>
                  </div>
                  <div>
                    <p className="font-medium text-gray-800">
                      {request.partner_profile?.display_name}
                    </p>
                    <p className="text-sm text-gray-600">wants to connect with you</p>
                  </div>
                </div>
                <div className="flex space-x-2">
                  <button
                    onClick={() => handleAcceptRequest(request.id)}
                    className="p-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition"
                  >
                    <Check className="w-5 h-5" />
                  </button>
                  <button
                    onClick={() => handleRejectRequest(request.id)}
                    className="p-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {connections.filter(c => c.status === 'pending').length > 0 && (
        <div>
          <h3 className="font-semibold text-gray-800 mb-4">Sent Requests</h3>
          <div className="space-y-3">
            {connections
              .filter(c => c.status === 'pending')
              .map((connection) => (
                <div
                  key={connection.id}
                  className="flex items-center justify-between p-4 bg-gray-50 border-2 border-gray-200 rounded-lg"
                >
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-gradient-to-br from-gray-400 to-gray-500 rounded-full flex items-center justify-center">
                      <span className="text-white font-medium">
                        {connection.partner_profile?.display_name.charAt(0)}
                      </span>
                    </div>
                    <div>
                      <p className="font-medium text-gray-800">
                        {connection.partner_profile?.display_name}
                      </p>
                      <p className="text-sm text-gray-600">Waiting for response...</p>
                    </div>
                  </div>
                </div>
              ))}
          </div>
        </div>
      )}
    </div>
  );
}
