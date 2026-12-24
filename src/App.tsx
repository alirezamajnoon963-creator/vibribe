import React, { useEffect } from 'react';
import { ToastContainer } from './components/Toast';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './store/auth';
import { Layout } from './components/Layout';
import { Welcome } from './pages/Welcome';
import { Register } from './pages/Register';
import { Login } from './pages/Login';
import { VerifyEmail } from './pages/VerifyEmail';
import { Profile } from './pages/Profile';
import { Home } from './pages/Home';
import { Explore } from './pages/Explore';
import { Rewards } from './pages/Rewards';
import { Store } from './pages/Store';
import { PackStore } from './pages/PackStore';
import { LiveHost } from './pages/LiveHost';
import { LiveView } from './pages/LiveView';
import { Watch } from './pages/Watch';
import { PlaylistPage } from './pages/PlaylistPage';
import { Collection } from './pages/Collection';
import { Messages } from './pages/Messages';
import { ChannelDetail } from './pages/ChannelDetail';
import { ChannelChat } from './pages/ChannelChat';
import { DiscoverChannels } from './pages/DiscoverChannels';
import { ChatRoom } from './pages/ChatRoom';
import { GroupChatRoom } from './pages/GroupChatRoom';
import { Settings } from './pages/Settings';
import { Notifications } from './pages/Notifications';
import { Search } from './pages/Search';
import { AIChat } from './pages/AIChat';
import { AdminSite } from './pages/AdminSite';

class ErrorBoundary extends React.Component<{children: React.ReactNode, name: string}, {error: string | null}> {
  state = { error: null as string | null };
  static getDerivedStateFromError(e: any) { return { error: String(e?.message || e) }; }
  render() {
    if (this.state.error) return <pre style={{color:'red', padding:'20px', whiteSpace:'pre-wrap', fontSize:'12px'}}>ERROR in {this.props.name}:\n{this.state.error}</pre>;
    return this.props.children;
  }
}

function Protected({ children }: { children: React.ReactNode }) {
  const user = useAuth((state: any) => state.user);
  if (!user) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

function P({ name, children }: { name: string, children: React.ReactNode }) {
  return <Protected><ErrorBoundary name={name}>{children}</ErrorBoundary></Protected>;
}

export default function App() {
  const hydrate = useAuth((state: any) => state.hydrate);
  const user = useAuth((state: any) => state.user);
  
  useEffect(() => { hydrate(); }, [hydrate]);
  

  return (
    <HashRouter>
      <ToastContainer />
      <Routes>
        <Route path="/welcome" element={<Welcome />} />
        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<Login />} />
        <Route path="/admin" element={<AdminSite />} />
        <Route element={<Layout />}>
          <Route path="/" element={<P name="Home"><Home /></P>} />
          <Route path="/explore" element={<P name="Explore"><Explore /></P>} />
          <Route path="/messages" element={<P name="Messages"><Messages /></P>} />
          <Route path="/channel/:id" element={<P name="ChannelDetail"><ChannelDetail /></P>} />
          <Route path="/channel/:id/chat" element={<P name="ChannelChat"><ChannelChat /></P>} />
          <Route path="/channels/discover" element={<P name="DiscoverChannels"><DiscoverChannels /></P>} />
          <Route path="/chat/:username" element={<P name="ChatRoom"><ChatRoom /></P>} />
          <Route path="/group/:groupId" element={<P name="GroupChatRoom"><GroupChatRoom /></P>} />
          <Route path="/rewards" element={<P name="Rewards"><Rewards /></P>} />
          <Route path="/store" element={<P name="PackStore"><PackStore /></P>} />
          <Route path="/live/host" element={<P name="LiveHost"><LiveHost /></P>} />
          <Route path="/live/:id" element={<P name="LiveView"><LiveView /></P>} />
          <Route path="/watch/:id" element={<P name="Watch"><Watch /></P>} />
          <Route path="/playlist/:id" element={<P name="PlaylistPage"><PlaylistPage /></P>} />
          <Route path="/collection" element={<P name="Collection"><Collection /></P>} />
          <Route path="/verify" element={<P name="VerifyEmail"><VerifyEmail /></P>} />
          <Route path="/settings" element={<P name="Settings"><Settings /></P>} />
          <Route path="/notifications" element={<P name="Notifications"><Notifications /></P>} />
          <Route path="/search" element={<P name="Search"><Search /></P>} />
          <Route path="/ai" element={<P name="AIChat"><AIChat /></P>} />
          <Route path="/profile" element={<P name="Profile"><Profile /></P>} />
          <Route path="/profile/:username" element={<P name="Profile"><Profile /></P>} />
        </Route>
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </HashRouter>
  );
}
