import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import {
  User as FirebaseUser,
  GoogleAuthProvider,
  EmailAuthProvider,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithPopup,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  updatePassword as firebaseUpdatePassword,
  linkWithCredential,
  reauthenticateWithCredential,
} from "firebase/auth";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { auth, db } from "@/services/firebase";

type AppRole = "hospital_admin" | "medical_staff";

interface AuthUser {
  id: string;
  email: string;
}

interface AuthSession {
  user: AuthUser;
  createdAt: string;
}

interface UserProfile {
  id: string;
  hospital_id: string;
  full_name: string;
  phone_number: string | null;
}

interface Hospital {
  id: string;
  name: string;
  registration_id: string;
  address?: string;
}

interface UserRole {
  role: AppRole;
}

interface AuthContextType {
  user: AuthUser | null;
  session: AuthSession | null;
  profile: UserProfile | null;
  hospital: Hospital | null;
  userRole: UserRole | null;
  loading: boolean;
  registeredAt: string | null;
  signIn: (
    email: string,
    password: string
  ) => Promise<{ error: Error | null; requiresEmailVerification?: boolean; email?: string }>;
  signInWithGoogle: () => Promise<{ error: Error | null }>;
  startGoogleRegistration: () => Promise<{
    error: Error | null;
    email?: string;
    fullName?: string;
  }>;
  completeGoogleRegistration: (payload: {
    email: string;
    fullName: string;
    hospitalName: string;
    hospitalId: string;
    hospitalAddress: string;
    phoneNumber?: string;
    role: AppRole;
    password?: string;
  }) => Promise<{ error: Error | null }>;
  signUp: (
    email: string,
    password: string,
    hospitalData: { name: string; registration_id: string; address?: string },
    userData: { full_name: string; phone_number: string; role: AppRole }
  ) => Promise<{ error: Error | null; requiresEmailVerification?: boolean; email?: string }>;
  resetPassword: (email: string) => Promise<{ error: Error | null }>;
  updatePassword: (password: string) => Promise<{ error: Error | null }>;
  reauthAndUpdatePassword: (
    currentPassword: string,
    newPassword: string
  ) => Promise<{ error: Error | null }>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const normaliseEmail = (value: string) => value.trim().toLowerCase();

const normalizeAuthError = (error: unknown) => {
  if (error instanceof Error) {
    const code = (error as Error & { code?: string }).code;
    switch (code) {
      case "auth/invalid-credential":
      case "auth/user-not-found":
      case "auth/wrong-password":
        return new Error("Invalid login credentials");
      case "auth/email-already-in-use":
        return new Error("An account with this email already exists");
      case "auth/invalid-email":
        return new Error("Please enter a valid email address");
      case "auth/weak-password":
        return new Error("Password should be at least 6 characters");
      case "auth/too-many-requests":
        return new Error("Too many attempts. Try again later.");
      case "auth/popup-closed-by-user":
        return new Error("Google sign-in was cancelled");
      case "auth/popup-blocked":
        return new Error("Popup was blocked. Please allow popups and try again.");
      case "auth/account-exists-with-different-credential":
        return new Error("This email is already linked to a different sign-in method.");
      case "auth/requires-recent-login":
        return new Error("Please log in again before changing your password.");
      default:
        return error;
    }
  }
  return new Error("Authentication failed");
};

const toAuthUser = (firebaseUser: FirebaseUser): AuthUser => ({
  id: firebaseUser.uid,
  email: firebaseUser.email || "",
});

const buildProfile = (firebaseUser: FirebaseUser): UserProfile => ({
  id: firebaseUser.uid,
  hospital_id: "",
  full_name:
    firebaseUser.displayName ||
    firebaseUser.email?.split("@")[0] ||
    "User",
  phone_number: firebaseUser.phoneNumber || null,
});

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [session, setSession] = useState<AuthSession | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [hospital, setHospital] = useState<Hospital | null>(null);
  const [userRole, setUserRole] = useState<UserRole | null>(null);
  const [loading, setLoading] = useState(true);
  const [registeredAt, setRegisteredAt] = useState<string | null>(null);

  const googleProvider = new GoogleAuthProvider();
  googleProvider.setCustomParameters({ prompt: "select_account" });

  useEffect(() => {
    let mounted = true;

    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (!mounted) return;

      if (!firebaseUser) {
        setUser(null);
        setSession(null);
        setProfile(null);
        setHospital(null);
        setUserRole(null);
        setRegisteredAt(null);
        setLoading(false);
        return;
      }

      const usesPasswordAuth = firebaseUser.providerData.some(
        (p) => p.providerId === "password"
      );
      const isGoogleAuth = firebaseUser.providerData.some(
        (p) => p.providerId === "google.com"
      );

      if (usesPasswordAuth && !isGoogleAuth && !firebaseUser.emailVerified) {
        setUser(toAuthUser(firebaseUser));
        setSession(null);
        setProfile(null);
        setHospital(null);
        setUserRole(null);
        setLoading(false);
        return;
      }

      setUser(toAuthUser(firebaseUser));
      setSession({
        user: toAuthUser(firebaseUser),
        createdAt: firebaseUser.metadata.creationTime || new Date().toISOString(),
      });
      setRegisteredAt(firebaseUser.metadata.creationTime || null);

      try {
        const userDocRef = doc(db, "users", firebaseUser.uid);
        let data = null;

        try {
          const userDoc = await getDoc(userDocRef);
          if (userDoc.exists()) data = userDoc.data();
        } catch (e) {
          const cached = localStorage.getItem(
            "o2monitor.profile." + firebaseUser.uid
          );
          if (cached) data = JSON.parse(cached);
        }

        if (data) {
          setProfile({
            id: firebaseUser.uid,
            hospital_id: data.hospital?.id || "",
            full_name: data.full_name || "",
            phone_number: data.phone_number || null,
          });
          setHospital(data.hospital || null);
          setUserRole({ role: data.role || "medical_staff" });
        } else {
          setProfile(buildProfile(firebaseUser));
          setHospital(null);
          setUserRole(null);
        }
      } catch (err) {
        console.error("Failed to fetch user profile:", err);
        setProfile(buildProfile(firebaseUser));
      }
      setLoading(false);
    });

    return () => {
      mounted = false;
      unsubscribe();
    };
  }, []);

  const signIn = async (email: string, password: string) => {
    try {
      const normalizedEmail = normaliseEmail(email);
      const credential = await signInWithEmailAndPassword(
        auth,
        normalizedEmail,
        password
      );

      if (!credential.user.emailVerified) {
        try {
          await sendEmailVerification(credential.user);
        } catch (verifyErr) {
          console.warn("Could not resend verification:", verifyErr);
        }
        await firebaseSignOut(auth);
        return {
          error: null,
          requiresEmailVerification: true,
          email: normalizedEmail,
        };
      }

      return { error: null };
    } catch (error) {
      return { error: normalizeAuthError(error) };
    }
  };

  // Google sign-in: authenticate only. onAuthStateChanged loads profile.
  // The Login page redirect guard handles navigation once hospital state is set.
  const signInWithGoogle = async () => {
    try {
      const credential = await signInWithPopup(auth, googleProvider);

      let userDoc;
      try {
        userDoc = await getDoc(doc(db, "users", credential.user.uid));
      } catch (firestoreErr) {
        console.warn("Firestore unavailable, using localStorage fallback:", firestoreErr);
        return { error: null };
      }

      if (!userDoc.exists()) {
        const cached = localStorage.getItem(
          "o2monitor.profile." + credential.user.uid
        );
        if (!cached) {
          await firebaseSignOut(auth);
          return {
            error: new Error(
              "No hospital account found for this Google account. Please register your hospital first."
            ),
          };
        }
      }

      return { error: null };
    } catch (error) {
      return { error: normalizeAuthError(error) };
    }
  };

  const startGoogleRegistration = async () => {
    try {
      const credential = await signInWithPopup(auth, googleProvider);
      return {
        error: null,
        email: credential.user.email || "",
        fullName: credential.user.displayName || "",
      };
    } catch (error) {
      return { error: normalizeAuthError(error) };
    }
  };

  const completeGoogleRegistration = async (payload: {
    email: string;
    fullName: string;
    hospitalName: string;
    hospitalId: string;
    hospitalAddress: string;
    phoneNumber?: string;
    role: AppRole;
    password?: string;
  }) => {
    try {
      const currentUser = auth.currentUser;
      if (!currentUser) {
        return { error: new Error("No authenticated user. Please try again.") };
      }

      if (payload.password && payload.password.length >= 6) {
        try {
          const emailCred = EmailAuthProvider.credential(
            payload.email,
            payload.password
          );
          await linkWithCredential(currentUser, emailCred);
        } catch (linkErr) {
          const code = (linkErr as Error & { code?: string }).code;
          if (code !== "auth/provider-already-linked") {
            console.warn("Password linking failed (non-fatal):", linkErr);
          }
        }
      }

      const profileData = {
        email: payload.email,
        full_name: payload.fullName,
        phone_number: payload.phoneNumber || null,
        role: payload.role,
        hospital: {
          id: payload.hospitalId,
          name: payload.hospitalName,
          registration_id: payload.hospitalId,
          address: payload.hospitalAddress,
        },
        createdAt: new Date().toISOString(),
      };

      try {
        await setDoc(doc(db, "users", currentUser.uid), profileData);
      } catch (dbError) {
        console.warn("Firestore save failed, using localStorage:", dbError);
        localStorage.setItem(
          "o2monitor.profile." + currentUser.uid,
          JSON.stringify(profileData)
        );
      }

      return { error: null };
    } catch (error) {
      console.error("completeGoogleRegistration failed:", error);
      return { error: new Error("Failed to save registration details.") };
    }
  };

  const signUp = async (
    email: string,
    password: string,
    hospitalData: { name: string; registration_id: string; address?: string },
    userData: { full_name: string; phone_number: string; role: AppRole }
  ) => {
    try {
      const normalizedEmail = normaliseEmail(email);
      const credential = await createUserWithEmailAndPassword(
        auth,
        normalizedEmail,
        password
      );

      const profileData = {
        email: normalizedEmail,
        full_name: userData.full_name,
        phone_number: userData.phone_number || null,
        role: userData.role,
        hospital: {
          id: hospitalData.registration_id,
          name: hospitalData.name,
          registration_id: hospitalData.registration_id,
          address: hospitalData.address,
        },
        createdAt: new Date().toISOString(),
      };

      try {
        await setDoc(doc(db, "users", credential.user.uid), profileData);
      } catch (dbErr) {
        console.warn("Firestore save failed, using localStorage:", dbErr);
        localStorage.setItem(
          "o2monitor.profile." + credential.user.uid,
          JSON.stringify(profileData)
        );
      }

      try {
        await sendEmailVerification(credential.user);
      } catch (verifyErr) {
        console.warn("Could not send verification email:", verifyErr);
      }

      await firebaseSignOut(auth);

      return {
        error: null,
        requiresEmailVerification: true,
        email: normalizedEmail,
      };
    } catch (error) {
      console.error("signUp failed:", error);
      return { error: normalizeAuthError(error) };
    }
  };

  const resetPassword = async (email: string) => {
    try {
      await sendPasswordResetEmail(auth, normaliseEmail(email));
      return { error: null };
    } catch (error) {
      return { error: normalizeAuthError(error) };
    }
  };

  const updatePassword = async (password: string) => {
    try {
      if (!auth.currentUser) {
        return { error: new Error("No authenticated user.") };
      }
      await firebaseUpdatePassword(auth.currentUser, password);
      return { error: null };
    } catch (error) {
      return { error: normalizeAuthError(error) };
    }
  };

  const reauthAndUpdatePassword = async (
    currentPassword: string,
    newPassword: string
  ) => {
    try {
      const currentUser = auth.currentUser;
      if (!currentUser || !currentUser.email) {
        return { error: new Error("No authenticated user.") };
      }
      const cred = EmailAuthProvider.credential(
        currentUser.email,
        currentPassword
      );
      await reauthenticateWithCredential(currentUser, cred);
      await firebaseUpdatePassword(currentUser, newPassword);
      return { error: null };
    } catch (error) {
      return { error: normalizeAuthError(error) };
    }
  };

  const signOut = async () => {
    try {
      await firebaseSignOut(auth);
    } catch (signOutErr) {
      console.warn("Sign out error:", signOutErr);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        profile,
        hospital,
        userRole,
        loading,
        registeredAt,
        signIn,
        signInWithGoogle,
        startGoogleRegistration,
        completeGoogleRegistration,
        signUp,
        resetPassword,
        updatePassword,
        reauthAndUpdatePassword,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within an AuthProvider");
  return context;
};