import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/context/AuthContext";
import { TutorialProvider } from "@/components/TutorialProvider";
import AppTutorial from "@/components/AppTutorial";
import { useTutorial } from "@/components/TutorialProvider";
import { useSessionTimeout } from "@/hooks/useSessionTimeout";
import SplashScreen from "@/components/SplashScreen";
import { useSplashScreen } from "@/hooks/useSplashScreen";
import Index from "./pages/Index";
import Landing from "./pages/Landing";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";
import Animals from "./pages/Animals";
import AnimalDetails from "./pages/AnimalDetails";
import Auctions from "./pages/Auctions";
import AuctionDetails from "./pages/AuctionDetails";
import Breeders from "./pages/Breeders";
import BreederProfile from "./pages/BreederProfile";
import Community from "./pages/Community";
import Profile from "./pages/Profile";
import ProfileSettings from "./pages/ProfileSettings";
import BreederDashboard from "./pages/BreederDashboard";
import BidderDashboard from "./pages/BidderDashboard";
import AdminDashboard from "./pages/AdminDashboard";
import AdminLogin from "./pages/AdminLogin";
import AdminUsers from "./pages/AdminUsers";
import AdminProfilePage from "./pages/AdminProfilePage";
import AdminAnalytics from "./pages/AdminAnalytics";
import AdminSettings from "./pages/AdminSettings";
import AdminTrustCenter from "./pages/AdminTrustCenter";
import BecomeAdmin from "./pages/BecomeAdmin";
import Notifications from "./pages/Notifications";
import EscrowManagement from "./pages/EscrowManagement";
import AdminInvitations from "./pages/AdminInvitations";
import NotFound from "./pages/NotFound";
import Security from "./pages/Security";
import Messages from "./pages/Messages";
import ProtectedRoute from "./components/ProtectedRoute";

const queryClient = new QueryClient();

const SessionManager = ({ children }: { children: React.ReactNode }) => {
  useSessionTimeout();
  return <>{children}</>;
};

const AppWithTutorial = () => {
  const { showTutorial, completeTutorial, skipTutorial } = useTutorial();
  const { showSplash } = useSplashScreen();
  
  return (
    <>
      <SplashScreen isVisible={showSplash} />
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/feed" element={<Index />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password/:token" element={<ResetPassword />} />
        <Route path="/animals" element={<Animals />} />
        <Route path="/animals/:id" element={<AnimalDetails />} />
        <Route path="/auctions" element={<Auctions />} />
        <Route path="/auctions/:id" element={<AuctionDetails />} />
        <Route path="/breeders" element={<Breeders />} />
        <Route path="/breeders/:id" element={<BreederProfile />} />
        <Route path="/community" element={<Community />} />
        <Route path="/profile" element={
          <ProtectedRoute>
            <Profile />
          </ProtectedRoute>
        } />
        <Route path="/profile/settings" element={
          <ProtectedRoute>
            <ProfileSettings />
          </ProtectedRoute>
        } />
        <Route path="/dashboard/breeder" element={
          <ProtectedRoute>
            <BreederDashboard />
          </ProtectedRoute>
        } />
        <Route path="/dashboard/bidder" element={
          <ProtectedRoute>
            <BidderDashboard />
          </ProtectedRoute>
        } />
        <Route path="/dashboard/admin" element={
          <ProtectedRoute requiredRole="admin">
            <AdminDashboard />
          </ProtectedRoute>
        } />
        {/* New Admin Routes */}
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route path="/admin/users" element={
          <ProtectedRoute requiredRole="admin">
            <AdminUsers />
          </ProtectedRoute>
        } />
        <Route path="/admin/profile" element={
          <ProtectedRoute requiredRole="admin">
            <AdminProfilePage />
          </ProtectedRoute>
        } />
        <Route path="/admin/analytics" element={
          <ProtectedRoute requiredRole="admin">
            <AdminAnalytics />
          </ProtectedRoute>
        } />
        <Route path="/admin/settings" element={
          <ProtectedRoute requiredRole="admin">
            <AdminSettings />
          </ProtectedRoute>
        } />
        <Route path="/admin/trust" element={
          <ProtectedRoute requiredRole="admin">
            <AdminTrustCenter />
          </ProtectedRoute>
        } />
        <Route path="/admin/escrow" element={
          <ProtectedRoute requiredRole="admin">
            <EscrowManagement />
          </ProtectedRoute>
        } />
        <Route path="/admin/invitations" element={
          <ProtectedRoute requiredRole="admin">
            <AdminInvitations />
          </ProtectedRoute>
        } />
        <Route path="/become-admin" element={
          <ProtectedRoute>
            <BecomeAdmin />
          </ProtectedRoute>
        } />
        <Route path="/settings" element={
          <ProtectedRoute>
            <Profile />
          </ProtectedRoute>
        } />
        <Route path="/security" element={
          <ProtectedRoute>
            <Security />
          </ProtectedRoute>
        } />
        <Route path="/notifications" element={
          <ProtectedRoute>
            <Notifications />
          </ProtectedRoute>
        } />
        <Route path="/messages" element={
          <ProtectedRoute>
            <Messages />
          </ProtectedRoute>
        } />
        <Route path="/messages/:roomId" element={
          <ProtectedRoute>
            <Messages />
          </ProtectedRoute>
        } />
        <Route path="*" element={<NotFound />} />
      </Routes>
      
      <AppTutorial 
        isOpen={showTutorial}
        onComplete={completeTutorial}
        onSkip={skipTutorial}
      />
    </>
  );
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AuthProvider>
          <TutorialProvider>
            <SessionManager>
              <AppWithTutorial />
            </SessionManager>
          </TutorialProvider>
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;