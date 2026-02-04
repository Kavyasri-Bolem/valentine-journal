import { useState, useEffect } from 'react';
import { ImageIcon, Upload, Calendar, Heart, X } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { supabase, Memory } from '../lib/supabase';

export default function MemoriesGallery() {
  const { user } = useAuth();
  const [memories, setMemories] = useState<Memory[]>([]);
  const [loading, setLoading] = useState(true);
  const [showUpload, setShowUpload] = useState(false);
  const [imageUrl, setImageUrl] = useState('');
  const [caption, setCaption] = useState('');
  const [memoryDate, setMemoryDate] = useState(new Date().toISOString().split('T')[0]);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (user) {
      loadMemories();
    }
  }, [user]);

  const loadMemories = async () => {
    if (!user) return;

    setLoading(true);
    const { data } = await supabase
      .from('memories')
      .select(`
        *,
        profile:user_id(*)
      `)
      .order('memory_date', { ascending: false });

    setMemories(data || []);
    setLoading(false);
  };

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    setUploading(true);

    try {
      await supabase.from('memories').insert({
        user_id: user.id,
        image_url: imageUrl,
        caption,
        memory_date: memoryDate,
      });

      setImageUrl('');
      setCaption('');
      setMemoryDate(new Date().toISOString().split('T')[0]);
      setShowUpload(false);
      loadMemories();
    } catch (error) {
      console.error('Error uploading memory:', error);
    } finally {
      setUploading(false);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric'
    });
  };

  if (loading) {
    return (
      <div className="text-center py-12">
        <div className="animate-spin w-8 h-8 border-4 border-rose-500 border-t-transparent rounded-full mx-auto"></div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-800 mb-1">Our Memories</h2>
          <p className="text-gray-600">Precious moments captured forever</p>
        </div>
        <button
          onClick={() => setShowUpload(!showUpload)}
          className="flex items-center space-x-2 px-4 py-2 bg-gradient-to-r from-rose-500 to-red-500 text-white rounded-lg hover:from-rose-600 hover:to-red-600 transition shadow-md"
        >
          {showUpload ? <X className="w-4 h-4" /> : <Upload className="w-4 h-4" />}
          <span>{showUpload ? 'Cancel' : 'Add Memory'}</span>
        </button>
      </div>

      {showUpload && (
        <div className="mb-6 p-6 bg-rose-50 rounded-xl border-2 border-rose-200">
          <form onSubmit={handleUpload} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Image URL
              </label>
              <input
                type="url"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-rose-500 focus:border-transparent outline-none"
                placeholder="https://example.com/image.jpg or use Pexels stock photos"
                required
              />
              <p className="mt-1 text-xs text-gray-500">
                Pro tip: Use stock photos from Pexels.com for beautiful memories
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Caption
              </label>
              <input
                type="text"
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-rose-500 focus:border-transparent outline-none"
                placeholder="Describe this special moment..."
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Date
              </label>
              <input
                type="date"
                value={memoryDate}
                onChange={(e) => setMemoryDate(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-rose-500 focus:border-transparent outline-none"
                required
              />
            </div>

            <button
              type="submit"
              disabled={uploading}
              className="w-full bg-gradient-to-r from-rose-500 to-red-500 text-white py-2 rounded-lg font-medium hover:from-rose-600 hover:to-red-600 transition disabled:opacity-50"
            >
              {uploading ? 'Uploading...' : 'Add Memory'}
            </button>
          </form>
        </div>
      )}

      {memories.length === 0 ? (
        <div className="text-center py-12">
          <ImageIcon className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-700 mb-2">No Memories Yet</h3>
          <p className="text-gray-500">Start creating your collection of special moments.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {memories.map((memory) => (
            <div
              key={memory.id}
              className="group relative bg-white rounded-xl overflow-hidden shadow-md hover:shadow-xl transition"
            >
              <div className="aspect-square overflow-hidden bg-gray-100">
                <img
                  src={memory.image_url}
                  alt={memory.caption}
                  className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                  onError={(e) => {
                    e.currentTarget.src = 'https://images.pexels.com/photos/1024967/pexels-photo-1024967.jpeg';
                  }}
                />
              </div>
              <div className="p-4">
                {memory.caption && (
                  <p className="text-gray-800 font-medium mb-2">{memory.caption}</p>
                )}
                <div className="flex items-center justify-between text-sm text-gray-500">
                  <div className="flex items-center space-x-1">
                    <Calendar className="w-4 h-4" />
                    <span>{formatDate(memory.memory_date)}</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <Heart className="w-4 h-4" />
                    <span className="text-xs">{memory.profile?.display_name}</span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
