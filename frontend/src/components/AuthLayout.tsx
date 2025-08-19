import type { ReactNode } from "react";

interface LayoutProps {
  children: ReactNode;
  logoSrc?: string; 
}

export function Layout({ children, logoSrc }: LayoutProps) {
  return (
    <div className="min-h-screen grid lg:grid-cols-2">
      {/* Left column - Form content */}
      <div className="flex flex-col py-12 px-4 sm:px-6 lg:px-8">
        <div className="w-full mb-8 sticky top-0">
          <div className="flex items-center">
            <div className="w-20 h-20 rounded-lg flex items-center justify-center overflow-hidden">
              {logoSrc ? (
                <img
                  src={logoSrc}
                  alt="LogScope Logo"
                  className="w-18 h-18 object-contain"
                />
              ) : null}
            </div>
            <h1 className="text-2xl font-bold text-foreground">LogScope</h1>
          </div>
        </div>

        <div className="flex-1 flex items-center justify-center">
          <div className="w-full max-w-md space-y-8">{children}</div>
        </div>
      </div>

      <div className="hidden lg:block relative bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 overflow-hidden">
        {/* Animated background elements */}
        <div className="absolute inset-0">
          <div className="absolute top-20 left-10 w-32 h-32 bg-primary/10 rounded-full blur-xl animate-pulse" />
          <div className="absolute bottom-32 right-16 w-24 h-24 bg-violet-500/10 rounded-full blur-lg animate-pulse delay-1000" />
          <div className="absolute top-1/2 left-1/4 w-16 h-16 bg-blue-500/10 rounded-full blur-md animate-pulse delay-500" />
        </div>

        {/* Grid pattern overlay */}
        <div className="absolute inset-0 opacity-10">
          <div
            className="h-full w-full"
            style={{
              backgroundImage: `
              linear-gradient(rgba(139, 92, 246, 0.3) 1px, transparent 1px),
              linear-gradient(90deg, rgba(139, 92, 246, 0.3) 1px, transparent 1px)
            `,
              backgroundSize: "40px 40px",
            }}
          />
        </div>

        <div className="relative h-full flex flex-col items-center justify-center p-8 text-white">
          {/* Main content */}
          <div className="text-center space-y-8 max-w-md">
            {/* Analytics dashboard mockup */}
            <div className="space-y-4">
              <div className="bg-white/5 backdrop-blur-sm rounded-xl p-6 border border-white/10">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold">Live Analytics</h3>
                  <div className="flex items-center space-x-1">
                    <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
                    <span className="text-xs text-green-400">Live</span>
                  </div>
                </div>

                {/* Mini chart visualization */}
                <div className="flex items-end space-x-1 h-16 mb-4">
                  {[40, 65, 45, 80, 55, 90, 70, 85, 60, 95, 75, 88].map(
                    (height, i) => (
                      <div
                        key={i}
                        className="bg-gradient-to-t from-primary to-violet-400 rounded-sm flex-1 animate-pulse"
                        style={{
                          height: `${height}%`,
                          animationDelay: `${i * 100}ms`,
                        }}
                      />
                    )
                  )}
                </div>

                {/* Metrics */}
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <div className="text-2xl font-bold text-primary">2.4K</div>
                    <div className="text-white/60">Logs/min</div>
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-green-400">
                      99.9%
                    </div>
                    <div className="text-white/60">Uptime</div>
                  </div>
                </div>
              </div>

              {/* Log sources */}
              <div className="bg-white/5 backdrop-blur-sm rounded-xl p-4 border border-white/10">
                <h4 className="text-sm font-medium mb-3">Active Sources</h4>
                <div className="space-y-2">
                  {[
                    { name: "nginx-prod", count: "1.2K", color: "bg-blue-500" },
                    { name: "api-server", count: "856", color: "bg-green-500" },
                    { name: "database", count: "432", color: "bg-yellow-500" },
                  ].map((source, i) => (
                    <div
                      key={i}
                      className="flex items-center justify-between text-xs"
                    >
                      <div className="flex items-center space-x-2">
                        <div
                          className={`w-2 h-2 ${source.color} rounded-full`}
                        />
                        <span className="text-white/80">{source.name}</span>
                      </div>
                      <span className="text-white/60">{source.count}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Main heading */}
            <div className="space-y-3">
              <h2 className="text-3xl font-bold bg-gradient-to-r from-white to-white/80 bg-clip-text text-transparent">
                Intelligent Log Analysis
              </h2>
              <p className="text-white/70 leading-relaxed">
                Transform your application logs into actionable insights with
                real-time monitoring, intelligent parsing, and powerful
                visualization tools.
              </p>
            </div>

            {/* Feature highlights */}
            <div className="grid grid-cols-3 gap-4 text-xs">
              {[
                { icon: "📊", label: "Analytics" },
                { icon: "🔍", label: "Search" },
                { icon: "⚡", label: "Real-time" },
              ].map((feature, i) => (
                <div
                  key={i}
                  className="bg-white/5 rounded-lg p-3 border border-white/10"
                >
                  <div className="text-lg mb-1">{feature.icon}</div>
                  <div className="text-white/80">{feature.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
