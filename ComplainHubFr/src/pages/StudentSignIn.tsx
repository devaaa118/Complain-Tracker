
import { useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/contexts/AuthContext";
import { FileText, Loader2, AlertCircle, Wifi, WifiOff } from "lucide-react";
import { signInWithEmailAndPassword } from "firebase/auth";
import { auth, db } from "@/firebaseConfig";
import { doc, getDoc } from "firebase/firestore";


const formSchema = z.object({
  email: z.string().email({ message: "Please enter a valid email address." }),
  password: z.string().min(6, { message: "Password must be at least 6 characters." }),
});

type FormValues = z.infer<typeof formSchema>;

const StudentSignIn = () => {
  const { signOut } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [isOffline, setIsOffline] = useState(!navigator.onLine);
  
  // Get the redirect path from location state or default to dashboard
  const from = location.state?.from || "/dashboard";

  // Monitor network status
  useEffect(() => {
    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const onSubmit = async (values: FormValues) => {
    setIsSubmitting(true);
    setError("");

    // Check if offline
    if (isOffline) {
      setError("You appear to be offline. Please check your internet connection and try again.");
      setIsSubmitting(false);
      return;
    }

    try {
      // Sign in with Firebase Authentication
      const userCredential = await signInWithEmailAndPassword(auth, values.email, values.password);
      const user = userCredential.user;

      try {
        // Fetch user role from Firestore to verify they're a student
        const userDoc = await getDoc(doc(db, "users", user.uid));
        if (userDoc.exists()) {
          const userData = userDoc.data();
          
          // Check if user is trying to access student portal as admin
          if (userData.role === "admin") {
            setError("Administrator accounts should use the admin login page for enhanced security.");
            setTimeout(() => {
              signOut();
            }, 2000);
            return;
          }
          
          // Verify student role
          if (userData.role === "student") {
            console.log("Student signed in:", user.email);
            navigate(from, { replace: true });
          } else {
            setError("Your account does not have student access privileges. Please contact support if you believe this is an error.");
            setTimeout(() => {
              signOut();
            }, 2000);
          }
        } else {
          setError("User profile not found. Please contact support or try creating a new account.");
          setTimeout(() => {
            signOut();
          }, 2000);
        }
      } catch (firestoreError: any) {
        console.error("Firestore error during student verification:", firestoreError);
        
        // Handle Firestore-specific errors
        if (firestoreError.code === 'unavailable' || 
            firestoreError.message?.includes('client is offline') ||
            firestoreError.message?.includes('network')) {
          setError("Unable to verify student access - you appear to be offline. Please check your internet connection and try again.");
        } else if (firestoreError.code === 'permission-denied') {
          setError("Unable to access student records. Please contact support if this persists.");
        } else {
          setError("Failed to verify student access. Please try again or contact support.");
        }
        
        // Sign out the user since we couldn't verify their student status
        setTimeout(() => {
          signOut();
        }, 2000);
      }
    } catch (error: any) {
      console.error("Student sign-in error:", error.code, error.message);
      
      // Handle different authentication errors with user-friendly messages
      switch (error.code) {
        case "auth/user-not-found":
          setError("No student account found with this email address. Please check your email or sign up for a new account.");
          break;
        
        case "auth/wrong-password":
          setError("Incorrect password. Please check your password and try again.");
          break;
        
        case "auth/too-many-requests":
          setError("Too many failed login attempts. Please wait 15 minutes before trying again, or reset your password.");
          break;
        
        case "auth/invalid-email":
          setError("Please enter a valid email address in the correct format (e.g., student@college.edu).");
          break;
        
        case "auth/user-disabled":
          setError("This student account has been temporarily disabled. Please contact support for assistance.");
          break;
        
        case "auth/invalid-credential":
          setError("Invalid login credentials. Please check your email and password and try again.");
          break;
        
        case "auth/network-request-failed":
          setError("Network connection failed. Please check your internet connection and try again.");
          break;
        
        case "auth/timeout":
          setError("Login request timed out. Please check your connection and try again.");
          break;
        
        case "auth/quota-exceeded":
          setError("Too many requests. Please wait a moment and try again.");
          break;
          
        case "auth/app-not-authorized":
          setError("Application not authorized. Please contact support.");
          break;
          
        case "auth/operation-not-allowed":
          setError("Email/password sign-in is not enabled. Please contact support.");
          break;
          
        case "auth/weak-password":
          setError("Password is too weak. Please choose a stronger password.");
          break;
          
        // Handle offline/network connectivity issues
        default:
          if (error.message?.includes('offline') || 
              error.message?.includes('network') ||
              error.code === 'unavailable') {
            setError("Unable to connect to login services. Please check your internet connection and try again.");
          } else if (error.message?.includes('timeout')) {
            setError("Login request timed out. Please try again.");
          } else {
            setError("An unexpected error occurred during sign-in. Please try again or contact support if the problem persists.");
          }
          break;
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row">
      {/* Left side - Background image for desktop */}
      <div className="hidden md:flex md:w-1/2 bg-gradient-to-br from-primary to-primary/70 relative">
        <div className="absolute inset-0 bg-black/20"></div>
        <div className="relative z-10 flex flex-col justify-center items-center p-12 text-white">
          <FileText className="h-12 w-12 mb-6" />
          <h1 className="text-4xl font-bold mb-4">Welcome Back</h1>
          <p className="text-xl max-w-md text-center text-white/90">
            Sign in to access your dashboard and manage your complaints.
          </p>
        </div>
      </div>
      
      {/* Right side - Sign in form */}
      <div className="flex-1 flex items-center justify-center p-6 md:p-12 bg-white dark:bg-background">
        <motion.div 
          className="w-full max-w-md"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          {/* Mobile header - only visible on mobile */}
          <div className="flex flex-col items-center mb-8 md:hidden">
            <FileText className="h-10 w-10 text-primary mb-4" />
            <h1 className="text-3xl font-bold">Welcome Back</h1>
            <p className="text-muted-foreground text-center mt-2">
              Sign in to access your dashboard
            </p>
          </div>
          
          <div className="glass-card p-8 rounded-xl">
            <h2 className="text-2xl font-bold mb-6 hidden md:block">Student Sign In</h2>
            
            {/* Network Status Indicator */}
            {isOffline && (
              <div className="bg-yellow-100 border border-yellow-400 text-yellow-800 px-4 py-3 rounded mb-4 flex items-center" role="alert">
                <WifiOff className="h-4 w-4 mr-2" />
                <span className="text-sm">You are currently offline. Please check your internet connection.</span>
              </div>
            )}

            {/* Error Message */}
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded mb-4" role="alert">
                <div className="flex items-start">
                  <AlertCircle className="h-4 w-4 mr-2 mt-0.5 flex-shrink-0" />
                  <div className="text-sm">
                    <p className="font-medium mb-1">Sign-in Error</p>
                    <p>{error}</p>
                  </div>
                </div>
              </div>
            )}

            {/* Connection Status */}
            {!isOffline && !error && (
              <div className="bg-green-50 border border-green-200 text-green-800 px-4 py-3 rounded mb-4 hidden" id="connection-success">
                <div className="flex items-center">
                  <Wifi className="h-4 w-4 mr-2" />
                  <span className="text-sm">Connected and ready to sign in</span>
                </div>
              </div>
            )}
            
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Email</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="your.email@college.edu" 
                          {...field}
                          autoComplete="email"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="password"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Password</FormLabel>
                      <FormControl>
                        <Input 
                          type="password" 
                          placeholder="••••••••" 
                          {...field}
                          autoComplete="current-password"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <div className="flex items-center justify-between">
                  <Link to="#" className="text-sm text-primary hover:underline">
                    Forgot password?
                  </Link>
                </div>
                
                <Button 
                  type="submit" 
                  className="w-full"
                  disabled={isSubmitting || isOffline}
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Signing in...
                    </>
                  ) : (
                    "Sign In as Student"
                  )}
                </Button>
              </form>
            </Form>
            
            <div className="mt-6 text-center text-sm">
              <span className="text-muted-foreground">Don't have an account?</span>{" "}
              <Link to="/signup" className="text-primary font-medium hover:underline">
                Sign up now
              </Link>
            </div>
            
            <div className="mt-4 text-center text-sm">
              <span className="text-muted-foreground">Administrator?</span>{" "}
              <Link to="/admin/signin" className="text-red-600 font-medium hover:underline">
                Admin login
              </Link>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default StudentSignIn;
