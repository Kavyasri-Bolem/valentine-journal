import { useState } from 'react';
import { Send, Heart } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { supabase, Connection } from '../lib/supabase';

interface WriteLetterProps {
  partner: Connection | null;
}

export default function WriteLetter({ partner }: WriteLetterProps) {
  const { user } = useAuth();
  const [subject, setSubject] = useState('');
  const [content, setContent] = useState('');
  const [sending, setSending] = useState(false);
  const [success, setSuccess] = useState(false);

  const partnerId = partner?.user_id === user?.id ? partner?.partner_id : partner?.user_id;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !partnerId) return;

    setSending(true);
    setSuccess(false);

    try {
      await supabase.from('letters').insert({
        from_user_id: user.id,
        to_user_id: partnerId,
        subject,
        content,
      });

      setSubject('');
      setContent('');
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (error) {
      console.error('Error sending letter:', error);
    } finally {
      setSending(false);
    }
  };

  if (!partner) {
    return (
      <div className="text-center py-12">
        <Heart className="w-16 h-16 text-gray-300 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-gray-700 mb-2">No Connection Yet</h3>
        <p className="text-gray-500">Connect with your partner to start sending love letters.</p>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-800 mb-1">Write a Love Letter</h2>
        <p className="text-gray-600">Pour your heart out to {partner.partner_profile?.display_name}</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Subject</label>
          <input
            type="text"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-rose-500 focus:border-transparent outline-none transition"
            placeholder="What's on your mind?"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Your Message</label>
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            rows={12}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-rose-500 focus:border-transparent outline-none transition resize-none"
            placeholder="Write from your heart..."
            required
          />
        </div>

        {success && (
          <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg flex items-center space-x-2">
            <Heart className="w-5 h-5 fill-current" />
            <span>Letter sent with love!</span>
          </div>
        )}

        <button
          type="submit"
          disabled={sending}
          className="w-full bg-gradient-to-r from-rose-500 to-red-500 text-white py-3 rounded-lg font-medium hover:from-rose-600 hover:to-red-600 transition shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
        >
          <Send className="w-5 h-5" />
          <span>{sending ? 'Sending...' : 'Send Letter'}</span>
        </button>
      </form>
    </div>
  );
}
