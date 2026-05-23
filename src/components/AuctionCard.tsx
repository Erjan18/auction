import { Link } from 'react-router-dom';
import { Clock, TrendingUp } from 'lucide-react';
import { Auction } from '../types';
import { useCountdown } from '../hooks/useCountdown';

export default function AuctionCard({ auction }: { auction: Auction }) {
  const { timeLeft, isExpired } = useCountdown(auction.ends_at);

  return (
    <Link
      to={`/auction/${auction.id}`}
      className="group bg-white dark:bg-gray-800 rounded-2xl overflow-hidden border border-gray-100 dark:border-gray-700 hover:shadow-xl hover:shadow-emerald-500/5 hover:-translate-y-1 transition-all duration-300"
    >
      <div className="aspect-[4/3] overflow-hidden bg-gray-100 dark:bg-gray-700 relative">
        {auction.image_url ? (
          <img
            src={auction.image_url}
            alt={auction.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-gray-400">
            <TrendingUp className="w-12 h-12" />
          </div>
        )}
        <div className="absolute top-3 left-3">
          <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${
            auction.status === 'active'
              ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/60 dark:text-emerald-300'
              : 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300'
          }`}>
            {auction.status === 'active' ? 'Активный' : 'Завершён'}
          </span>
        </div>
        {auction.status === 'active' && !isExpired && (
          <div className="absolute bottom-3 right-3 flex items-center gap-1 px-2.5 py-1 bg-black/60 backdrop-blur-sm rounded-full">
            <Clock className="w-3 h-3 text-white" />
            <span className="text-xs text-white font-medium">{timeLeft}</span>
          </div>
        )}
      </div>

      <div className="p-4">
        <p className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1">
          {auction.category}
        </p>
        <h3 className="font-semibold text-gray-900 dark:text-white mb-2 line-clamp-2 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
          {auction.title}
        </h3>
        <div className="flex items-baseline justify-between">
          <div>
            <p className="text-xs text-gray-500 dark:text-gray-400">Текущая ставка</p>
            <p className="text-lg font-bold text-emerald-600 dark:text-emerald-400">
              {auction.current_price.toLocaleString()} сом
            </p>
          </div>
          <div className="text-right">
            <p className="text-xs text-gray-500 dark:text-gray-400">Старт</p>
            <p className="text-sm text-gray-700 dark:text-gray-300">
              {auction.starting_price.toLocaleString()} сом
            </p>
          </div>
        </div>
      </div>
    </Link>
  );
}
