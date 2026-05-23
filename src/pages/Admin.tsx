import { useEffect, useState } from 'react';
import { Users, Package, TrendingUp, Trash2, Loader2, BarChart3 } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { Auction, Profile } from '../types';

export default function Admin() {
  const { profile } = useAuth();
  const [tab, setTab] = useState<'stats' | 'users' | 'auctions'>('stats');
  const [users, setUsers] = useState<Profile[]>([]);
  const [auctions, setAuctions] = useState<Auction[]>([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ users: 0, auctions: 0, bids: 0, active: 0 });

  useEffect(() => {
    const fetchData = async () => {
      const [{ data: usersData }, { data: auctionsData }, { count: bidsCount }] = await Promise.all([
        supabase.from('profiles').select('*').order('created_at', { ascending: false }),
        supabase.from('auctions').select('*').order('created_at', { ascending: false }),
        supabase.from('bids').select('*', { count: 'exact', head: true }),
      ]);

      setUsers(usersData || []);
      setAuctions(auctionsData || []);
      setStats({
        users: usersData?.length || 0,
        auctions: auctionsData?.length || 0,
        bids: bidsCount || 0,
        active: auctionsData?.filter(a => a.status === 'active').length || 0,
      });
      setLoading(false);
    };
    fetchData();
  }, []);

  const deleteAuction = async (id: string) => {
    if (!confirm('Удалить этот аукцион?')) return;
    await supabase.from('auctions').delete().eq('id', id);
    setAuctions(auctions.filter(a => a.id !== id));
  };

  if (!profile?.is_admin) {
    return (
      <div className="text-center py-16">
        <p className="text-gray-500 dark:text-gray-400">Доступ запрещён. Только для администраторов.</p>
      </div>
    );
  }

  const tabs = [
    { key: 'stats' as const, label: 'Статистика', icon: BarChart3 },
    { key: 'users' as const, label: 'Пользователи', icon: Users },
    { key: 'auctions' as const, label: 'Аукционы', icon: Package },
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Панель администратора</h1>

      <div className="flex gap-1 bg-gray-100 dark:bg-gray-800 rounded-xl p-1">
        {tabs.map(t => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-all ${
              tab === t.key
                ? 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm'
                : 'text-gray-500 dark:text-gray-400'
            }`}
          >
            <t.icon className="w-4 h-4" />
            {t.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="w-8 h-8 text-emerald-500 animate-spin" />
        </div>
      ) : (
        <>
          {tab === 'stats' && (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { label: 'Пользователи', value: stats.users, icon: Users, color: 'text-blue-600 bg-blue-50 dark:bg-blue-900/30 dark:text-blue-400' },
                { label: 'Всего аукционов', value: stats.auctions, icon: Package, color: 'text-emerald-600 bg-emerald-50 dark:bg-emerald-900/30 dark:text-emerald-400' },
                { label: 'Активных', value: stats.active, icon: TrendingUp, color: 'text-amber-600 bg-amber-50 dark:bg-amber-900/30 dark:text-amber-400' },
                { label: 'Всего ставок', value: stats.bids, icon: BarChart3, color: 'text-rose-600 bg-rose-50 dark:bg-rose-900/30 dark:text-rose-400' },
              ].map(s => (
                <div key={s.label} className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-5">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${s.color}`}>
                    <s.icon className="w-5 h-5" />
                  </div>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">{s.value}</p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">{s.label}</p>
                </div>
              ))}
            </div>
          )}

          {tab === 'users' && (
            <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-gray-50 dark:bg-gray-700/50">
                    <tr>
                      <th className="text-left px-4 py-3 font-medium text-gray-500 dark:text-gray-400">Имя</th>
                      <th className="text-left px-4 py-3 font-medium text-gray-500 dark:text-gray-400">Email</th>
                      <th className="text-left px-4 py-3 font-medium text-gray-500 dark:text-gray-400">Дата</th>
                      <th className="text-left px-4 py-3 font-medium text-gray-500 dark:text-gray-400">Роль</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                    {users.map(u => (
                      <tr key={u.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/30">
                        <td className="px-4 py-3 text-gray-900 dark:text-white font-medium">{u.display_name}</td>
                        <td className="px-4 py-3 text-gray-500 dark:text-gray-400">{u.email}</td>
                        <td className="px-4 py-3 text-gray-500 dark:text-gray-400">{new Date(u.created_at).toLocaleDateString('ru-RU')}</td>
                        <td className="px-4 py-3">
                          <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${u.is_admin ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300' : 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300'}`}>
                            {u.is_admin ? 'Админ' : 'Пользователь'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {tab === 'auctions' && (
            <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-gray-50 dark:bg-gray-700/50">
                    <tr>
                      <th className="text-left px-4 py-3 font-medium text-gray-500 dark:text-gray-400">Название</th>
                      <th className="text-left px-4 py-3 font-medium text-gray-500 dark:text-gray-400">Цена</th>
                      <th className="text-left px-4 py-3 font-medium text-gray-500 dark:text-gray-400">Статус</th>
                      <th className="text-left px-4 py-3 font-medium text-gray-500 dark:text-gray-400">Дата</th>
                      <th className="text-right px-4 py-3 font-medium text-gray-500 dark:text-gray-400">Действия</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                    {auctions.map(a => (
                      <tr key={a.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/30">
                        <td className="px-4 py-3 text-gray-900 dark:text-white font-medium max-w-[200px] truncate">{a.title}</td>
                        <td className="px-4 py-3 text-gray-900 dark:text-white">{a.current_price.toLocaleString()} сом</td>
                        <td className="px-4 py-3">
                          <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${a.status === 'active' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300' : 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300'}`}>
                            {a.status === 'active' ? 'Активный' : 'Завершён'}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-gray-500 dark:text-gray-400">{new Date(a.created_at).toLocaleDateString('ru-RU')}</td>
                        <td className="px-4 py-3 text-right">
                          <button
                            onClick={() => deleteAuction(a.id)}
                            className="p-1.5 rounded-lg text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
