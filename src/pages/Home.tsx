import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, TrendingUp, Users, Gavel, Timer } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { Auction } from '../types';
import AuctionCard from '../components/AuctionCard';

export default function Home() {
  const { user } = useAuth();
  const [activeAuctions, setActiveAuctions] = useState<Auction[]>([]);
  const [popularAuctions, setPopularAuctions] = useState<Auction[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAuctions = async () => {
      const { data: active } = await supabase
        .from('auctions')
        .select('*')
        .eq('status', 'active')
        .order('created_at', { ascending: false })
        .limit(6);

      const { data: popular } = await supabase
        .from('auctions')
        .select('*')
        .eq('status', 'active')
        .order('current_price', { ascending: false })
        .limit(4);

      setActiveAuctions(active || []);
      setPopularAuctions(popular || []);
      setLoading(false);
    };
    fetchAuctions();
  }, []);

  const stats = [
    { icon: Gavel, label: 'Аукционы', value: '1,200+' },
    { icon: Users, label: 'Пользователи', value: '5,400+' },
    { icon: TrendingUp, label: 'Ставок в день', value: '800+' },
    { icon: Timer, label: 'Активных лотов', value: `${activeAuctions.length}` },
  ];

  const sellLink = user ? '/create' : '/auth';

  return (
    <div className="space-y-16">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-600 via-teal-600 to-cyan-700 p-8 md:p-16">
        <div className="absolute inset-0 bg-[url('https://images.pexels.com/photos/5632399/pexels-photo-5632399.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750')] bg-cover bg-center opacity-10" />
        <div className="relative z-10 max-w-2xl">
          <h1 className="text-3xl md:text-5xl font-bold text-white mb-4 leading-tight">
            Онлайн-аукционы Кыргызстана
          </h1>
          <p className="text-lg text-emerald-100 mb-8 leading-relaxed">
            Покупайте и продавайте товары на крупнейшей аукционной платформе страны.
            Делайте ставки в реальном времени и находите лучшие предложения.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link
              to="/catalog"
              className="inline-flex items-center gap-2 px-6 py-3 bg-white text-emerald-700 font-semibold rounded-xl hover:bg-emerald-50 transition-colors"
            >
              Смотреть аукционы
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to={sellLink}
              className="inline-flex items-center gap-2 px-6 py-3 bg-white/10 text-white font-semibold rounded-xl border border-white/20 hover:bg-white/20 transition-colors"
            >
              Начать продавать
            </Link>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="bg-white dark:bg-gray-800 rounded-2xl p-5 border border-gray-100 dark:border-gray-700 text-center"
          >
            <div className="w-10 h-10 bg-emerald-50 dark:bg-emerald-900/30 rounded-xl flex items-center justify-center mx-auto mb-3">
              <stat.icon className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            </div>
            <p className="text-2xl font-bold text-gray-900 dark:text-white">{stat.value}</p>
            <p className="text-sm text-gray-500 dark:text-gray-400">{stat.label}</p>
          </div>
        ))}
      </section>

      {/* Popular */}
      {popularAuctions.length > 0 && (
        <section>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Популярные лоты</h2>
            <Link to="/catalog" className="text-sm text-emerald-600 dark:text-emerald-400 hover:underline flex items-center gap-1">
              Все лоты <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {popularAuctions.map(auction => (
              <AuctionCard key={auction.id} auction={auction} />
            ))}
          </div>
        </section>
      )}

      {/* Active */}
      {activeAuctions.length > 0 && (
        <section>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Активные аукционы</h2>
            <Link to="/catalog?status=active" className="text-sm text-emerald-600 dark:text-emerald-400 hover:underline flex items-center gap-1">
              Смотреть все <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {activeAuctions.slice(0, 6).map(auction => (
              <AuctionCard key={auction.id} auction={auction} />
            ))}
          </div>
        </section>
      )}

      {loading && (
        <div className="flex justify-center py-12">
          <div className="w-8 h-8 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" />
        </div>
      )}

      {!loading && activeAuctions.length === 0 && (
        <section className="text-center py-16">
          <div className="w-16 h-16 bg-gray-100 dark:bg-gray-800 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Gavel className="w-8 h-8 text-gray-400" />
          </div>
          <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
            Пока нет активных аукционов
          </h3>
          <p className="text-gray-500 dark:text-gray-400 mb-6">
            Станьте первым продавцом на платформе
          </p>
          <Link
            to={sellLink}
            className="inline-flex items-center gap-2 px-6 py-3 bg-emerald-500 text-white font-semibold rounded-xl hover:bg-emerald-600 transition-colors"
          >
            Создать аукцион
          </Link>
        </section>
      )}
    </div>
  );
}
