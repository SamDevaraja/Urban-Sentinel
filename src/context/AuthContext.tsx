import { createContext, useContext, useEffect, useMemo, useRef, useState, ReactNode } from "react";
import { Session } from "@supabase/supabase-js";
import type { Profile, Role } from "@/lib/types";
import { supabase, supabaseConfigError } from "@/lib/supabase";
import { mockProfiles } from "@/lib/mockData";

const PROFILE_NOT_FOUND_MESSAGE = "Profile not found. Please contact admin.";
const ROLE_NOT_AUTHORIZED_MESSAGE = "Invalid role assigned. Please contact admin.";
const PROFILE_TIMEOUT_MESSAGE = "Profile lookup timed out. Please try again.";

interface AuthContextValue {
  user: Profile | null;
  loading: boolean;
  error: string | null;
  session: Session | null;
  login: (
    email: string,
    password: string
  ) => Promise<{ ok: true; role: Role } | { ok: false; message: string }>;
  signup: (params: {
    fullName: string;
    email: string;
    password: string;
    role: Role;
  }) => Promise<{ ok: true; message: string } | { ok: false; message: string }>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<Profile | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(supabaseConfigError);
  const loginInFlightRef = useRef(false);
  const authResolveSeqRef = useRef(0);
  const suppressSignedInForUserRef = useRef<string | null>(null);
  const activeProfileRequestRef = useRef(0);
  const resolvedProfileUserRef = useRef<string | null>(null);
  const currentUserRef = useRef<Profile | null>(null);
  const lastSessionUserIdRef = useRef<string | null>(null);

  const getUserWithTimeout = useMemo(
    () => async (): Promise<string | null> => {
      if (!supabase) return null;
      try {
        const getUserPromise = supabase.auth.getUser();
        const timeoutPromise = new Promise<null>((resolve) => {
          window.setTimeout(() => resolve(null), 2500);
        });
        const result = await Promise.race([getUserPromise, timeoutPromise]);
        if (!result || !("data" in result)) {
          return null;
        }
        const userId = result.data.user?.id ?? null;
        if (result.error) return null;
        return userId;
      } catch {
        return null;
      }
    },
    []
  );

  const loadProfile = useMemo(
    () => async (
      userId: string
    ): Promise<{ profile: Profile | null; message: string | null }> => {
      if (!supabase) return { profile: null, message: supabaseConfigError ?? "Supabase is not configured." };

      let isResolved = false;
      const profileQuery = supabase
        .from("profiles")
        .select("id, role, full_name")
        .eq("id", userId)
        .maybeSingle();
      let timeoutId: number | null = null;
      const timeoutPromise = new Promise<{ timedOut: true }>((resolve) => {
        timeoutId = window.setTimeout(() => {
          if (!isResolved) resolve({ timedOut: true });
        }, 5000);
      });
      const profileResult = await Promise.race([profileQuery, timeoutPromise]);
      isResolved = true;
      if (timeoutId != null) window.clearTimeout(timeoutId);

      if ("timedOut" in profileResult) {
        console.log("PROFILE_FETCH_TIMEOUT", userId);
        return { profile: null, message: PROFILE_TIMEOUT_MESSAGE };
      }

      const { data, error: profileError } = profileResult;

      if (profileError || !data) {
        if (!data && !profileError) {
          console.log("PROFILE_FETCH_ERROR", "Profile not found");
          return { profile: null, message: PROFILE_NOT_FOUND_MESSAGE };
        }
        console.log("PROFILE_FETCH_ERROR", profileError?.message ?? "Unknown profile lookup error");
        return { profile: null, message: ROLE_NOT_AUTHORIZED_MESSAGE };
      }

      const roleNormalized = String((data as { role?: string }).role ?? "").trim().toLowerCase();
      if (roleNormalized !== "citizen" && roleNormalized !== "authority") {
        console.log("PROFILE_FETCH_ERROR", "Invalid role value");
        return { profile: null, message: ROLE_NOT_AUTHORIZED_MESSAGE };
      }

      return {
        profile: {
          id: String((data as { id: string }).id),
          full_name: String((data as { full_name?: string }).full_name ?? "User"),
          email: "",
          role: roleNormalized === "authority" ? "AUTHORITY" : "CITIZEN",
        },
        message: null,
      };
    },
    []
  );

  useEffect(() => {
    currentUserRef.current = user;
  }, [user]);

  useEffect(() => {
    if (!supabase) {
      setLoading(false);
      return;
    }

    let mounted = true;
    const boot = async () => {
      setLoading(true);
      try {
        const getSessionPromise = supabase.auth.getSession();
        const getSessionTimeoutPromise = new Promise<null>((resolve) => {
          window.setTimeout(() => resolve(null), 8000);
        });
        const getSessionResult = await Promise.race([getSessionPromise, getSessionTimeoutPromise]);

        if (!getSessionResult) {
          setSession(null);
          setUser(null);
          setError(null);
          return;
        }

        const {
          data: { session: bootSession },
        } = getSessionResult;

        if (!mounted) return;
        setSession(bootSession);

        if (bootSession) {
          const authUserId = bootSession.user?.id ?? (await getUserWithTimeout());
          if (!authUserId) {
            setUser(null);
            setError("Unable to verify authenticated user.");
            return;
          }

          const profileRequestId = ++activeProfileRequestRef.current;
          const { profile, message } = await loadProfile(authUserId);
          if (!mounted) return;
          if (profileRequestId !== activeProfileRequestRef.current) return;
          if (profile) {
            resolvedProfileUserRef.current = authUserId;
          }
          setUser(profile);
          setError(profile ? null : message ?? ROLE_NOT_AUTHORIZED_MESSAGE);
          lastSessionUserIdRef.current = authUserId;
        } else {
          setUser(null);
          setError(null);
          lastSessionUserIdRef.current = null;
        }
      } catch {
        setUser(null);
        setError("Unable to load session. Please sign in again.");
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    };

    void boot();

    const { data: listener } = supabase.auth.onAuthStateChange(async (_event, nextSession) => {
      if (!mounted) return;
      if (
        _event === "SIGNED_IN" &&
        nextSession?.user?.id &&
        suppressSignedInForUserRef.current === nextSession.user.id
      ) {
        suppressSignedInForUserRef.current = null;
        setSession(nextSession);
        return;
      }
      if (loginInFlightRef.current && _event === "SIGNED_IN") {
        // Manual login path already resolves profile + redirect.
        setSession(nextSession);
        return;
      }
      const seq = ++authResolveSeqRef.current;
      try {
        setSession(nextSession);
        if (nextSession) {
          const authUserId = nextSession.user?.id ?? (await getUserWithTimeout());
          if (!authUserId) {
            setUser(null);
            setError("Unable to verify authenticated user.");
            return;
          }

          if (
            lastSessionUserIdRef.current === authUserId &&
            currentUserRef.current?.id === authUserId &&
            (_event === "TOKEN_REFRESHED" || _event === "USER_UPDATED")
          ) {
            setError(null);
            return;
          }

          const profileRequestId = ++activeProfileRequestRef.current;
          const { profile, message } = await loadProfile(authUserId);
          if (!mounted) return;
          if (seq !== authResolveSeqRef.current) return;
          if (profileRequestId !== activeProfileRequestRef.current) return;
          if (profile) {
            resolvedProfileUserRef.current = authUserId;
            lastSessionUserIdRef.current = authUserId;
          }
          if (
            !profile &&
            message === PROFILE_TIMEOUT_MESSAGE &&
            (currentUserRef.current?.id === authUserId || resolvedProfileUserRef.current === authUserId)
          ) {
            // Keep existing valid auth state on stale/transient timeout.
            setError(null);
            return;
          }
          setUser(profile);
          setError(profile ? null : message ?? ROLE_NOT_AUTHORIZED_MESSAGE);
        } else {
          if (seq !== authResolveSeqRef.current) return;
          setUser(null);
          setError(null);
          resolvedProfileUserRef.current = null;
          lastSessionUserIdRef.current = null;
        }
      } catch {
        if (seq !== authResolveSeqRef.current) return;
        if (nextSession && currentUserRef.current) {
          // Preserve known good auth state on transient listener failures.
          setError(null);
          return;
        }
        setUser(null);
        setError("Unable to load session. Please sign in again.");
      }
    });

    return () => {
      mounted = false;
      listener.subscription.unsubscribe();
    };
  }, [getUserWithTimeout, loadProfile]);

  const login: AuthContextValue["login"] = async (email, password) => {
    if (!supabase) {
      const setupMessage = supabaseConfigError ?? "Supabase is not configured.";
      setError(setupMessage);
      return { ok: false, message: setupMessage };
    }

    setLoading(true);
    loginInFlightRef.current = true;
    try {
      const normalizedEmail = email.trim().toLowerCase();
      const normalizedPassword = password;

      // Mock bypass for demo credentials
      const isDemoPass = (normalizedEmail === "authority@civiclens.gov" && normalizedPassword === "authority123") ||
                         (normalizedEmail === "citizen@example.com" && normalizedPassword === "citizen123") ||
                         (normalizedPassword === "password123");

      if (isDemoPass) {
        const mockProfile = mockProfiles.find(p => p.email.toLowerCase() === normalizedEmail);
        if (mockProfile) {
          console.log("MOCK_LOGIN_SUCCESS", mockProfile.email);
          setUser(mockProfile);
          setSession({ 
            user: { id: mockProfile.id, email: mockProfile.email },
            access_token: "mock-token",
            refresh_token: "mock-refresh-token",
            expires_in: 3600,
            token_type: "bearer"
          } as any);
          setError(null);
          setLoading(false);
          return { ok: true, role: mockProfile.role };
        }
      }

      const runSignInWithTimeout = async (timeoutMs: number) => {
        console.log("SIGNIN_STARTED");
        const signInPromise = supabase.auth.signInWithPassword({ email: normalizedEmail, password: normalizedPassword });
        const timeoutPromise = new Promise<null>((resolve) => {
          window.setTimeout(() => resolve(null), timeoutMs);
        });
        return Promise.race([signInPromise, timeoutPromise]);
      };

      const signInResult = await runSignInWithTimeout(8000);
      if (!signInResult) {
        const timeoutMessage = "Login timed out. Please try again.";
        console.log("SIGNIN_ERROR", timeoutMessage);
        setError(timeoutMessage);
        return { ok: false, message: timeoutMessage };
      }

      const { data: signInData, error: signInError } = signInResult;
      if (signInError) {
        const authMessage = String(signInError.message ?? "Failed to sign in.");
        console.log("SIGNIN_ERROR", authMessage);
        const cleanMessage =
          authMessage.toLowerCase().includes("invalid login credentials")
            ? "Invalid email or password"
            : authMessage.toLowerCase().includes("email not confirmed")
            ? "Email not confirmed. Please verify your email first."
            : "Unable to sign in right now. Please try again.";
        setError(cleanMessage);
        return { ok: false, message: cleanMessage };
      }

      if (!signInData?.user) {
        console.log("SIGNIN_ERROR", "No user returned from sign-in.");
        setError("Unable to sign in right now. Please try again.");
        return { ok: false, message: "Unable to sign in right now. Please try again." };
      }
      console.log("SIGNIN_SUCCESS", signInData.user.id);

      const authUserId = signInData.user.id;
      if (!authUserId) {
        setError("Unable to verify authenticated user.");
        return { ok: false, message: "Unable to verify authenticated user." };
      }

      console.log("PROFILE_FETCH_STARTED", authUserId);
      const profileRequestId = ++activeProfileRequestRef.current;
      const { profile, message } = await loadProfile(authUserId);
      if (profileRequestId !== activeProfileRequestRef.current) {
        return { ok: false, message: "Unable to sign in right now. Please try again." };
      }
      if (!profile) {
        console.log("PROFILE_FETCH_ERROR", message ?? PROFILE_NOT_FOUND_MESSAGE);
        setError(message ?? ROLE_NOT_AUTHORIZED_MESSAGE);
        return { ok: false, message: message ?? ROLE_NOT_AUTHORIZED_MESSAGE };
      }
      console.log("PROFILE_FETCH_SUCCESS", profile);
      console.log("ROLE_FOUND", profile.role.toLowerCase());

      setUser(profile);
      setSession(signInData.session ?? null);
      setError(null);
      resolvedProfileUserRef.current = authUserId;
      lastSessionUserIdRef.current = authUserId;
      suppressSignedInForUserRef.current = authUserId;
      console.log("REDIRECTING", profile.role === "AUTHORITY" ? "/authority" : "/home");
      return { ok: true, role: profile.role };
    } catch {
      console.log("SIGNIN_ERROR", "Unexpected login error");
      const cleanMessage = "Unable to sign in right now. Please try again.";
      setError(cleanMessage);
      return { ok: false, message: cleanMessage };
    } finally {
      setLoading(false);
      loginInFlightRef.current = false;
      console.log("LOGIN_FINALLY");
    }
  };

  const signup: AuthContextValue["signup"] = async ({ fullName, email, password, role }) => {
    if (!supabase) {
      return { ok: false, message: supabaseConfigError ?? "Supabase is not configured." };
    }

    const { data, error: signUpError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName,
          role: role.toLowerCase(),
        },
      },
    });

    if (signUpError) {
      return { ok: false, message: signUpError.message };
    }

    if (data.user?.id) {
      await supabase.from("profiles").upsert({
        id: data.user.id,
        full_name: fullName || email,
        email,
        role: role.toLowerCase(),
      });
    }

    await supabase.auth.signOut();
    setSession(null);
    setUser(null);
    return { ok: true, message: "Account created successfully. Sign in to continue." };
  };

  const logout: AuthContextValue["logout"] = async () => {
    if (supabase) {
      await supabase.auth.signOut();
    }
    setSession(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, error, session, login, signup, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
};
