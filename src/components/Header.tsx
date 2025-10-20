export function Header() {
  const env = import.meta.env.VITE_ENV || 'Dev';
  const isMock = import.meta.env.VITE_MOCK === '1';

  const envColors: Record<string, string> = {
    Dev: 'bg-blue-100 text-blue-800 border-blue-200',
    Staging: 'bg-yellow-100 text-yellow-800 border-yellow-200',
    Prod: 'bg-green-100 text-green-800 border-green-200',
  };

  const envColor = envColors[env] || envColors.Dev;

  return (
    <header className="bg-white border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-semibold text-gray-900">
            Conference Messaging Agent
          </h1>
          <div className="flex items-center gap-3">
            {isMock && (
              <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-purple-100 text-purple-800 border border-purple-200">
                Mock Mode
              </span>
            )}
            <span
              className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium border ${envColor}`}
              role="status"
              aria-label={`Environment: ${env}`}
            >
              {env}
            </span>
          </div>
        </div>
      </div>
    </header>
  );
}
