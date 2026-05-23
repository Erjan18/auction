import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Package, TrendingUp, Award, Loader2 } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { Auction } from '../types';
import AuctionCard from '../components/AuctionCard';

export default function Profile() {
  const { user, profile, refreshProfile } = useAuth();
  const [myAuctions, setMyAuctions] = useState<Auction[]>([]);
  const [myBidsAuctions, setMyBidsAuctions] = useState<Auction[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<'my' | 'bids' | 'won'>('my');
  const [editing, setEditing] = useState(false);
  const [displayName, setDisplayName] = useState(profile?.display_name || '');

  useEffect(() => {
    if (!user) return;
    const fetchData = async () => {
      const { data: auctions } = await supabase
        .from('auctions')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      const { data: bids } = await supabase
        .from('bids')
        .select('auction_id')
        .eq('user_id', user.id);

      const auctionIds = [...new Set(bids?.map(b => b.auction_id) || [])];
      let bidsAuctions: Auction[] = [];
      if (auctionIds.length > 0) {
        const { data } = await supabase
          .from('auctions')
          .select('*')
          .in('id', auctionIds)
          .order('created_at', { ascending: false });
        bidsAuctions = data || [];
      }

      setMyAuctions(auctions || []);
      setMyBidsAuctions(bidsAuctions);
      setLoading(false);
    };
    fetchData();
  }, [user]);

  const handleSaveName = async () => {
    if (!user) return;
    await supabase.from('profiles').update({ display_name: displayName }).eq('id', user.id);
    await refreshProfile();
    setEditing(false);
  };

  const wonAuctions = myBidsAuctions.filter(a => a.status === 'completed' && a.winner_id === user?.id);

  const tabs = [
    { key: 'my' as const, label: 'Мои аукционы', icon: Package, count: myAuctions.length },
    { key: 'bids' as const, label: 'Мои ставки', icon: TrendingUp, count: myBidsAuctions.length },
    { key: 'won' as const, label: 'Выигранные', icon: Award, count: wonAuctions.length },
  ];

  if (!user) {
    return (
      <div className="text-center py-16">
        <p className="text-gray-500">Войдите в аккаунт для доступа к профилю</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 bg-emerald-100 dark:bg-emerald-900/30 rounded-2xl flex items-center justify-center">
              <span className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">
                {(profile?.display_name || 'U')[0].toUpperCase()}
              </span>
            </div>
            <div>
              {editing ? (
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    className="px-3 py-1.5 rounded-lg border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white text-sm"
                  />
                  <button onClick={handleSaveName} className="text-sm text-emerald-600 hover:underline">Сохранить</button>
                  <button onClick={() => setEditing(false)} className="text-sm text-gray-500 hover:underline">Отмена</button>
                </div>
              ) : (
                <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                  {profile?.display_name}
                  <button onClick={() => { setDisplayName(profile?.display_name || ''); setEditing(true); }} className="ml-2 text-xs text-gray-400 hover:text-emerald-500">изм.</button>
                </h2>
              )}
              <p className="text-sm text-gray-500 dark:text-gray-400">{profile?.email}</p>
            </div>
          </div>
          <Link
            to="/create"
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-white font-medium rounded-xl transition-colors text-sm"
          >
            <Plus className="w-4 h-4" />
            Создать аукцион
          </Link>
        </div>
      </div>

      <div className="flex gap-1 bg-gray-100 dark:bg-gray-800 rounded-xl p-1">
        {tabs.map(t => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-all ${
              tab === t.key
                ? 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm'
                : 'text-gray-500 dark:text-gray-400 hover:text-gray-700'
            }`}
          >
            <t.icon className="w-4 h-4" />
            <span className="hidden sm:inline">{t.label}</span>
            <span className="text-xs bg-gray-200 dark:bg-gray-600 px-1.5 py-0.5 rounded-full">{t.count}</span>
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="w-8 h-8 text-emerald-500 animate-spin" />
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {(tab === 'my' ? myAuctions : tab === 'bids' ? myBidsAuctions : wonAuctions).map(auction => (
            <AuctionCard key={auction.id} auction={auction} />
          ))}
          {(tab === 'my' ? myAuctions : tab === 'bids' ? myBidsAuctions : wonAuctions).length === 0 && (
            <div className="col-span-full text-center py-12">
              <p className="text-gray-500 dark:text-gray-400">
                {tab === 'my' ? 'Вы ещё не создали ни одного аукциона' : tab === 'bids' ? 'Вы ещё не делали ставок' : 'Пока нет выигранных лотов'}
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
