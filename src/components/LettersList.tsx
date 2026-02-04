import { useState, useEffect } from 'react';
import { Mail, Calendar, Heart, X } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { supabase, Letter } from '../lib/supabase';

interface LettersListProps {
  type: 'inbox' | 'sent';
  onUpdate?: () => void;
}

export default function LettersList({ type, onUpdate }: LettersListProps) {
  const { user } = useAuth();
  const [letters, setLetters] = useState<Letter[]>([]);
  const [selectedLetter, setSelectedLetter] = useState<Letter | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      loadLetters();
    }
  }, [user, type]);

  const loadLetters = async () => {
    if (!user) return;

    setLoading(true);
    const query = supabase
      .from('letters')
      .select(`
        *,
        from_profile:from_user_id(*),
        to_profile:to_user_id(*)
      `)
      .order('created_at', { ascending: false });

    if (type === 'inbox') {
      query.eq('to_user_id', user.id);
    } else {
      query.eq('from_user_id', user.id);
    }

    const { data } = await query;
    setLetters(data || []);
    setLoading(false);
  };

  const handleLetterClick = async (letter: Letter) => {
    setSelectedLetter(letter);

    if (type === 'inbox' && !letter.is_read) {
      await supabase
        .from('letters')
        .update({ is_read: true })
        .eq('id', letter.id);

      loadLetters();
      onUpdate?.();
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <div className="text-center py-12">
        <div className="animate-spin w-8 h-8 border-4 border-rose-500 border-t-transparent rounded-full mx-auto"></div>
      </div>
    );
  }

  if (selectedLetter) {
    return (
      <div className="animate-fadeIn">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-gray-800">{selectedLetter.subject}</h2>
          <button
            onClick={() => setSelectedLetter(null)}
            className="p-2 hover:bg-gray-100 rounded-lg transition"
          >
            <X className="w-5 h-5 text-gray-600" />
          </button>
        </div>

        <div className="mb-6 pb-6 border-b border-gray-200">
          <div className="flex items-center space-x-3 mb-2">
            <div className="w-10 h-10 bg-gradient-to-br from-rose-400 to-red-400 rounded-full flex items-center justify-center">
              <span className="text-white font-medium">
                {type === 'inbox'
                  ? selectedLetter.from_profile?.display_name.charAt(0)
                  : selectedLetter.to_profile?.display_name.charAt(0)
                }
              </span>
            </div>
            <div>
              <p className="font-medium text-gray-800">
                {type === 'inbox'
                  ? `From ${selectedLetter.from_profile?.display_name}`
                  : `To ${selectedLetter.to_profile?.display_name}`
                }
              </p>
              <div className="flex items-center space-x-2 text-sm text-gray-500">
                <Calendar className="w-4 h-4" />
                <span>{formatDate(selectedLetter.created_at)}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="prose max-w-none">
          <p className="text-gray-700 whitespace-pre-wrap leading-relaxed">
            {selectedLetter.content}
          </p>
        </div>

        <div className="mt-8 flex justify-center">
          <Heart className="w-6 h-6 text-rose-500 fill-rose-500" />
        </div>
      </div>
    );
  }

  if (letters.length === 0) {
    return (
      <div className="text-center py-12">
        <Mail className="w-16 h-16 text-gray-300 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-gray-700 mb-2">
          {type === 'inbox' ? 'No Letters Yet' : "You Haven't Sent Any Letters"}
        </h3>
        <p className="text-gray-500">
          {type === 'inbox'
            ? 'Letters from your loved one will appear here.'
            : 'Start writing to share your feelings.'}
        </p>
      </div>
    );
  }

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-800 mb-6">
        {type === 'inbox' ? 'Received Letters' : 'Sent Letters'}
      </h2>

      <div className="space-y-3">
        {letters.map((letter) => (
          <div
            key={letter.id}
            onClick={() => handleLetterClick(letter)}
            className={`p-4 rounded-lg border-2 cursor-pointer transition hover:shadow-md ${
              type === 'inbox' && !letter.is_read
                ? 'border-rose-200 bg-rose-50'
                : 'border-gray-200 hover:border-rose-200'
            }`}
          >
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center space-x-2 mb-1">
                  <h3 className="font-semibold text-gray-800">{letter.subject}</h3>
                  {type === 'inbox' && !letter.is_read && (
                    <span className="bg-rose-500 text-white text-xs px-2 py-0.5 rounded-full">
                      New
                    </span>
                  )}
                </div>
                <p className="text-sm text-gray-600 mb-2">
                  {type === 'inbox'
                    ? `From ${letter.from_profile?.display_name}`
                    : `To ${letter.to_profile?.display_name}`
                  }
                </p>
                <p className="text-sm text-gray-500 line-clamp-2">
                  {letter.content}
                </p>
              </div>
              <div className="ml-4 text-xs text-gray-400">
                {formatDate(letter.created_at)}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
