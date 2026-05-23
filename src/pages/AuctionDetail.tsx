import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Clock, User, TrendingUp, ArrowLeft, Loader2, AlertCircle } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { useCountdown } from '../hooks/useCountdown';
import { Auction, Bid } from '../types';

export default function AuctionDetail() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [auction, setAuction] = useState<Auction | null>(null);
  const [bids, setBids] = useState<Bid[]>([]);
  const [bidAmount, setBidAmount] = useState('');
  const [loading, setLoading] = useState(true);
  const [bidding, setBidding] = useState(false);
  const [error, setError] = useState('');

  const { timeLeft, isExpired } = useCountdown(auction?.ends_at || '');

  const fetchData = async () => {
    if (!id) return;
    const { data: auctionData } = await supabase
      .from('auctions')
      .select('*')
      .eq('id', id)
      .maybeSingle();

    if (auctionData) {
      setAuction(auctionData);
      const { data: bidsData } = await supabase
        .from('bids')
        .select('*, profiles(display_name)')
        .eq('auction_id', id)
        .order('amount', { ascending: false });
      setBids(bidsData || []);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchData();
  }, [id]);

  useEffect(() => {
    if (!id) return;
    const channel = supabase
      .channel(`bids-${id}`)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'bids', filter: `auction_id=eq.${id}` }, () => {
        fetchData();
      })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [id]);

  const handleBid = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !auction) return;
    setError('');
    setBidding(true);

    const amount = parseFloat(bidAmount);
    if (isNaN(amount) || amount <= auction.current_price) {
      setError(`Ставка должна быть больше ${auction.current_price} сом`);
      setBidding(false);
      return;
    }

    const { error: bidError } = await supabase.from('bids').insert({
      auction_id: auction.id,
      user_id: user.id,
      amount,
    });

    if (bidError) {
      setError(bidError.message);
    } else {
      await supabase
        .from('auctions')
        .update({ current_price: amount })
        .eq('id', auction.id);
      setBidAmount('');
      fetchData();
    }
    setBidding(false);
  };

  if (loading) {
    return (
      <div className="flex justify-center py-16">
        <Loader2 className="w-8 h-8 text-emerald-500 animate-spin" />
      </div>
    );
  }

  if (!auction) {
    return (
      <div className="text-center py-16">
        <p className="text-gray-500">Аукцион не найден</p>
      </div>
    );
  }

  const minBid = auction.current_price + 1;

  return (
    <div className="space-y-6">
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        <span className="text-sm">Назад</span>
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
        <div className="lg:col-span-3 space-y-6">
          <div className="aspect-[16/10] rounded-2xl overflow-hidden bg-gray-100 dark:bg-gray-800">
            {auction.image_url ? (
              <img src={auction.image_url} alt={auction.title} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <TrendingUp className="w-16 h-16 text-gray-300 dark:text-gray-600" />
              </div>
            )}
          </div>

          <div>
            <span className="text-sm text-emerald-600 dark:text-emerald-400 font-medium uppercase tracking-wider">
              {auction.category}
            </span>
            <h1 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white mt-1">
              {auction.title}
            </h1>
            <p className="text-gray-600 dark:text-gray-300 mt-4 leading-relaxed whitespace-pre-wrap">
              {auction.description}
            </p>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-5">
            <h3 className="font-semibold text-gray-900 dark:text-white mb-4">
              История ставок ({bids.length})
            </h3>
            {bids.length === 0 ? (
              <p className="text-gray-500 dark:text-gray-400 text-sm">Пока нет ставок</p>
            ) : (
              <div className="space-y-2 max-h-80 overflow-y-auto">
                {bids.map((bid, i) => (
                  <div
                    key={bid.id}
                    className={`flex items-center justify-between px-4 py-3 rounded-xl ${
                      i === 0
                        ? 'bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800'
                        : 'bg-gray-50 dark:bg-gray-700/50'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-gray-200 dark:bg-gray-600 rounded-full flex items-center justify-center">
                        <User className="w-4 h-4 text-gray-500 dark:text-gray-400" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-900 dark:text-white">
                          {(bid.profiles as any)?.display_name || 'Пользователь'}
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          {new Date(bid.created_at).toLocaleString('ru-RU')}
                        </p>
                      </div>
                    </div>
                    <span className={`font-bold ${i === 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-gray-700 dark:text-gray-300'}`}>
                      {bid.amount.toLocaleString()} сом
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="lg:col-span-2">
          <div className="sticky top-24 space-y-4">
            <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-6 space-y-5">
              <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
                <Clock className="w-4 h-4" />
                <span>{isExpired ? 'Аукцион завершён' : `Осталось: ${timeLeft}`}</span>
              </div>

              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">Текущая ставка</p>
                <p className="text-3xl font-bold text-emerald-600 dark:text-emerald-400">
                  {auction.current_price.toLocaleString()} сом
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3 text-sm">
                <div className="bg-gray-50 dark:bg-gray-700/50 rounded-xl p-3">
                  <p className="text-gray-500 dark:text-gray-400">Стартовая цена</p>
                  <p className="font-semibold text-gray-900 dark:text-white">{auction.starting_price.toLocaleString()} сом</p>
                </div>
                <div className="bg-gray-50 dark:bg-gray-700/50 rounded-xl p-3">
                  <p className="text-gray-500 dark:text-gray-400">Ставок</p>
                  <p className="font-semibold text-gray-900 dark:text-white">{bids.length}</p>
                </div>
              </div>

              {!isExpired && auction.status === 'active' && user && user.id !== auction.user_id && (
                <form onSubmit={handleBid} className="space-y-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Ваша ставка (мин. {minBid.toLocaleString()} сом)
                    </label>
                    <input
                      type="number"
                      value={bidAmount}
                      onChange={(e) => setBidAmount(e.target.value)}
                      min={minBid}
                      className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none"
                      placeholder={`от ${minBid.toLocaleString()}`}
                      required
                    />
                  </div>
                  {error && (
                    <div className="flex items-center gap-2 text-sm text-red-600 dark:text-red-400">
                      <AlertCircle className="w-4 h-4" />
                      <span>{error}</span>
                    </div>
                  )}
                  <button
                    type="submit"
                    disabled={bidding}
                    className="w-full py-3 bg-emerald-500 hover:bg-emerald-600 disabled:bg-emerald-300 text-white font-semibold rounded-xl transition-colors flex items-center justify-center gap-2"
                  >
                    {bidding && <Loader2 className="w-4 h-4 animate-spin" />}
                    Сделать ставку
                  </button>
                </form>
              )}

              {!user && !isExpired && auction.status === 'active' && (
                <p className="text-center text-sm text-gray-500 dark:text-gray-400">
                  <a href="/auth" className="text-emerald-600 dark:text-emerald-400 hover:underline">Войдите</a>, чтобы сделать ставку
                </p>
              )}

              {isExpired && bids.length > 0 && (
                <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-xl p-4">
                  <p className="text-sm font-medium text-amber-800 dark:text-amber-200">
                    Победитель: {(bids[0]?.profiles as any)?.display_name || 'Пользователь'}
                  </p>
                  <p className="text-sm text-amber-600 dark:text-amber-300">
                    Выигрышная ставка: {bids[0]?.amount.toLocaleString()} сом
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
