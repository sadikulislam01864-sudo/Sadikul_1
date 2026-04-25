import Chat from './components/Chat';

export default function App() {
  return (
    <main className="relative min-h-screen w-full flex flex-col font-sans overflow-hidden">
      {/* Immersive Background */}
      <div className="fixed inset-0 z-[-1] overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-orange-600/20 blur-[120px] rounded-full animate-pulse" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-zinc-900 blur-[100px] rounded-full" />
      </div>

      <div className="flex-1 h-screen flex flex-col pt-4 md:pt-8 px-4 pb-4">
        <Chat />
      </div>
    </main>
  );
}
