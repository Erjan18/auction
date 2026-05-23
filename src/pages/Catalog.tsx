import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, Filter, Loader2 } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { Auction } from '../types';
import AuctionCard from '../components/AuctionCard';

const CATEGORIES = [
  'Все', 'Электроника', 'Авто', 'Недвижимость', 'Одежда', 'Спорт', 'Искусство', 'Другое'
];

export default function Catalog() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [auctions, setAuctions] = useState<Auction[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('Все');
  const [statusFilter, setStatusFilter] = useState(searchParams.get('status') || 'all');

  useEffect(() => {
    const fetchAuctions = async () => {
      setLoading(true);
      let query = supabase.from('auctions').select('*').order('created_at', { ascending: false });

      if (statusFilter !== 'all') {
        query = query.eq('status', statusFilter);
      }
      if (category !== 'Все') {
        query = query.eq('category', category.toLowerCase());
      }
      if (search) {
        query = query.ilike('title', `%${search}%`);
      }

      const { data } = await query;
      setAuctions(data || []);
      setLoading(false);
    };
    fetchAuctions();
  }, [statusFilter, category, search]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Каталог аукционов</h1>
        <div className="relative w-full md:w-80">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Поиск по названию..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none transition-all"
          />
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {['all', 'active', 'completed'].map(s => (
          <button
            key={s}
            onClick={() => { setStatusFilter(s); setSearchParams(s !== 'all' ? { status: s } : {}); }}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              statusFilter === s
                ? 'bg-emerald-500 text-white'
                : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
            }`}
          >
            {s === 'all' ? 'Все' : s === 'active' ? 'Активные' : 'Завершённые'}
          </button>
        ))}
        <div className="w-px bg-gray-200 dark:bg-gray-600 mx-1" />
        {CATEGORIES.map(cat => (
          <button
            key={cat}
            onClick={() => setCategory(cat)}
            className={`px-3 py-2 rounded-lg text-sm font-medium transition-all ${
              category === cat
                ? 'bg-teal-100 dark:bg-teal-900/40 text-teal-700 dark:text-teal-300'
                : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="w-8 h-8 text-emerald-500 animate-spin" />
        </div>
      ) : auctions.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {auctions.map(auction => (
            <AuctionCard key={auction.id} auction={auction} />
          ))}
        </div>
      ) : (
        <div className="text-center py-16">
          <Filter className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
          <p className="text-lg font-medium text-gray-900 dark:text-white">Ничего не найдено</p>
          <p className="text-gray-500 dark:text-gray-400 mt-1">Попробуйте изменить параметры поиска</p>
        </div>
      )}
    </div>
  );
}
