import { render, Box, Text } from '@opentui/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { trpc, trpcClient } from './utils/trpc';
import { startServer, stopServer, type ServerInfo } from './server/http';
import { Dashboard } from './components/Dashboard';

// Create query client with optimized defaults
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000,
      cacheTime: 10 * 60 * 1000,
      retry: 3,
      retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
      refetchOnReconnect: true,
      refetchOnWindowFocus: false,
      networkMode: 'online',
    },
    mutations: {
      retry: false,
    },
  },
});

function App() {
  return (
    <trpc.Provider client={trpcClient} queryClient={queryClient}>
      <QueryClientProvider client={queryClient}>
        <Box flexDirection="column" height="100%">
          <Header />
          <Dashboard symbol="BTCUSDT" />
          <Footer />
        </Box>
      </QueryClientProvider>
    </trpc.Provider>
  );
}

function Header() {
  return (
    <Box borderStyle="single" borderColor="cyan" padding={1}>
      <Text bold color="cyan">
        MEXC Sniping Bot
      </Text>
      <Text> | </Text>
      <Text color="green">Connected</Text>
      <Text> | </Text>
      <Text color="yellow">{new Date().toLocaleTimeString()}</Text>
    </Box>
  );
}

function Footer() {
  return (
    <Box borderStyle="single" padding={1}>
      <Text>
        [B] Buy | [S] Sell | [C] Cancel All | [Q] Quit | [TAB] Switch Panel
      </Text>
    </Box>
  );
}

// Initialize HTTP server and start app
let serverInfo: ServerInfo | null = null;

async function startApp() {
  try {
    // Start HTTP server first
    serverInfo = await startServer();
    
    // Wait a brief moment for server to be fully ready
    await new Promise(resolve => setTimeout(resolve, 100));
    
    // Render React app
    render(<App />);
    
    // Setup graceful shutdown
    const shutdown = async () => {
      console.log('\n🛑 Shutting down...');
      if (serverInfo) {
        await stopServer(serverInfo);
      }
      process.exit(0);
    };
    
    process.on('SIGINT', shutdown);
    process.on('SIGTERM', shutdown);
    
  } catch (error) {
    console.error('Failed to start app:', error);
    if (serverInfo) {
      await stopServer(serverInfo);
    }
    process.exit(1);
  }
}

startApp();
