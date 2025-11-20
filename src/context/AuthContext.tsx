import React, { createContext, useState, useContext, useEffect, ReactNode } from 'react';
import { User, Session } from '@supabase/supabase-js';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

export type AccountType = 'general_user' | 'bidder' | 'breeder' | 'admin';

type UserProfile = {
  id: string;
  email: string;
  full_name: string | null;
  phone: string | null;
  profile_image_url: string | null;
  account_type: AccountType;
  address: string | null;
  preferred_currency: string | null;
  created_at: string;
  updated_at: string;
  roles?: string[]; // User roles from user_roles table
  is_admin?: boolean; // Computed from roles
} | null;

interface AuthContextType {
  user: User | null;
  session: Session | null;
  profile: UserProfile;
  isAuthenticated: boolean;
  isLoading: boolean;
  signIn: (email: string, password: string) => Promise<boolean>;
  signUp: (email: string, password: string, fullName: string, accountType?: AccountType) => Promise<boolean>;
  signOut: () => Promise<void>;
  updateAccountType: (accountType: AccountType) => Promise<boolean>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<UserProfile>(null);
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();

  // Fetch user profile from Supabase
  const fetchProfile = async (userId: string) => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();

      if (error) {
        console.error('Profile fetch error:', error);
        // If profile doesn't exist, try to create it
        if (error.code === 'PGRST116') {
          console.log('Profile not found, will be created by trigger');
          return;
        }
        throw error;
      }
      
      // Fetch user roles from user_roles table
      const { data: rolesData } = await supabase
        .from('user_roles')
        .select('role')
        .eq('user_id', userId);
      
      const roles = rolesData?.map(r => r.role) || [];
      const is_admin = roles.includes('admin');
      
      const profileData = {
        id: data.id,
        email: data.email,
        full_name: data.full_name,
        phone: data.phone,
        profile_image_url: data.profile_image_url,
        account_type: data.account_type as AccountType,
        address: data.address,
        preferred_currency: data.preferred_currency,
        created_at: data.created_at,
        updated_at: data.updated_at,
        roles,
        is_admin
      };
      
      setProfile(profileData);
    } catch (error) {
      console.error('Error fetching profile:', error);
      setProfile(null);
    }
  };

  // Initialize auth state
  useEffect(() => {
    // Set up auth state listener
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        console.log('Auth state changed:', event, session?.user?.id);
        setSession(session);
        setUser(session?.user ?? null);
        
        if (session?.user) {
          // Add a small delay to allow trigger to complete
          setTimeout(() => {
            fetchProfile(session.user.id);
          }, 500);
        } else {
          setProfile(null);
        }
        setIsLoading(false);
      }
    );

    // Check for existing session
    supabase.auth.getSession().then(({ data: { session } }) => {
      console.log('Initial session:', session?.user?.id);
      setSession(session);
      setUser(session?.user ?? null);
      
      if (session?.user) {
        fetchProfile(session.user.id);
      } else {
        setIsLoading(false);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  // Sign in function
  const signIn = async (email: string, password: string): Promise<boolean> => {
    try {
      setIsLoading(true);
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        console.warn(`[SECURITY] Failed login attempt for email: ${email}`, error.message);
        throw error;
      }

      console.info(`[SECURITY] Successful login for user: ${data.user?.id}`);
      toast({
        title: "Welcome back!",
        description: `Logged in successfully`,
      });
      return true;
    } catch (error: any) {
      console.error('Sign in error:', error);
      toast({
        title: "Login failed",
        description: error.message || "Invalid email or password",
        variant: "destructive",
      });
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  // Sign up function
  const signUp = async (email: string, password: string, fullName: string, accountType: AccountType = 'general_user'): Promise<boolean> => {
    try {
      setIsLoading(true);
      const redirectUrl = `${window.location.origin}/`;
      
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: redirectUrl,
          data: {
            full_name: fullName,
            account_type: accountType,
          }
        }
      });

      if (error) throw error;

      if (data.user && !data.session) {
        toast({
          title: "Check your email",
          description: "We've sent you a confirmation link to complete your registration",
        });
      } else {
        toast({
          title: "Account created successfully",
          description: "Welcome to Bid & Breed!",
        });
      }
      return true;
    } catch (error: any) {
      console.error('Sign up error:', error);
      toast({
        title: "Registration failed",
        description: error.message || "An error occurred during registration",
        variant: "destructive",
      });
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  // Sign out function
  const signOut = async (): Promise<void> => {
    try {
      console.info(`[SECURITY] User logout: ${user?.id} (${profile?.account_type})`);
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      
      toast({
        title: "Logged out",
        description: "You have been logged out successfully",
      });
    } catch (error: any) {
      console.error('Sign out error:', error);
      toast({
        title: "Error",
        description: "Failed to log out",
        variant: "destructive",
      });
    }
  };

  // Update account type
  const updateAccountType = async (accountType: AccountType): Promise<boolean> => {
    if (!user) return false;

    try {
      const { error } = await supabase
        .from('profiles')
        .update({ account_type: accountType })
        .eq('id', user.id);

      if (error) throw error;

      await fetchProfile(user.id);
      
      toast({
        title: "Account updated",
        description: `Your account type has been updated to ${accountType.replace('_', ' ')}`,
      });
      return true;
    } catch (error: any) {
      console.error('Update account type error:', error);
      toast({
        title: "Update failed",
        description: error.message || "Failed to update account type",
        variant: "destructive",
      });
      return false;
    }
  };

  // Refresh profile data
  const refreshProfile = async (): Promise<void> => {
    if (user) {
      await fetchProfile(user.id);
    }
  };

  return (
    <AuthContext.Provider value={{ 
      user,
      session,
      profile,
      isAuthenticated: !!session && !!user, 
      isLoading, 
      signIn, 
      signUp, 
      signOut,
      updateAccountType,
      refreshProfile
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
