import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { FileText, Loader2, AlertCircle, Wifi, WifiOff, CheckCircle } from "lucide-react";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { auth, db } from "../firebaseConfig"; // Import Firestore
import { doc, setDoc } from "firebase/firestore"; // Firestore functions
import { toast } from "sonner";

// Validation schema for the form
const formSchema = z.object({
  name: z.string().min(2, { message: "Name must be at least 2 characters." }),
  email: z.string().email({ message: "Please enter a valid email address." }),
  password: z.string().min(6, { message: "Password must be at least 6 characters." }),
  confirmPassword: z.string(),
  studentId: z.string().min(3, { message: "Student ID is required." }),
  department: z.string().min(1, { message: "Please select your department." }),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
});

type FormValues = z.infer<typeof formSchema>;

const departments = [
  "Computer Science",
  "Electrical Engineering",
  "Mechanical Engineering",
  "Civil Engineering",
  "Business Administration",
  "Medicine",
  "Arts and Humanities",
  "Physics",
  "Chemistry",
  "Mathematics",
  "Other",
];

const SignUp = () => {
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [isOffline, setIsOffline] = useState(!navigator.onLine);
  const [success, setSuccess] = useState("");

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
      name: "",
      email: "",
      password: "",
      confirmPassword: "",
      studentId: "",
      department: "",
    },
  });

  const onSubmit = async (values: FormValues) => {
    setIsSubmitting(true);
    setError("");
    setSuccess("");

    // Check if offline
    if (isOffline) {
      setError("You appear to be offline. Please check your internet connection and try again.");
      setIsSubmitting(false);
      return;
    }

    try {
      // Step 1: Create Firebase Authentication account
      console.log("Creating Firebase Auth account...");
      const userCredential = await createUserWithEmailAndPassword(auth, values.email, values.password);
      const user = userCredential.user;

      console.log("Firebase Auth account created successfully:", user.uid);

      try {
        // Step 2: Save user data to Firestore
        console.log("Saving user profile to Firestore...");
        await setDoc(doc(db, "users", user.uid), {
          uid: user.uid,
          email: values.email,
          name: values.name,
          role: "student", // Automatically assign the "student" role
          studentId: values.studentId,
          department: values.department,
          status: "active",
          blockReason: "",
          createdAt: new Date().toISOString(),
          profileImage: "",
          bio: "",
        });

        console.log("User profile saved to Firestore successfully");

        // Success! Show success message and redirect
        setSuccess("Account created successfully! Redirecting to your dashboard...");
        toast.success("Welcome! Your student account has been created successfully.");
        
        // Small delay to show success message before redirect
        setTimeout(() => {
          navigate("/dashboard", { replace: true });
        }, 1500);

      } catch (firestoreError: any) {
        console.error("Firestore error during user profile creation:", firestoreError);
        
        // Handle Firestore-specific errors
        if (firestoreError.code === 'unavailable' || 
            firestoreError.message?.includes('client is offline') ||
            firestoreError.message?.includes('network')) {
          setError("Account created but unable to save profile - you appear to be offline. Please check your internet connection and try signing in.");
        } else if (firestoreError.code === 'permission-denied') {
          setError("Account created but unable to save profile due to permissions. Please contact support.");
        } else {
          setError("Account created but failed to save your profile. Please try signing in or contact support if issues persist.");
        }
        
        // Note: Firebase Auth account was created but Firestore save failed
        // User can still sign in, but may need to complete profile setup
      }

    } catch (error: any) {
      console.error("Account creation error:", error.code, error.message);
      
      // Handle different Firebase Authentication errors with user-friendly messages
      switch (error.code) {
        case "auth/email-already-in-use":
          setError("An account with this email address already exists. Please sign in instead or use a different email address.");
          break;
        
        case "auth/invalid-email":
          setError("Please enter a valid email address in the correct format (e.g., student@college.edu).");
          break;
        
        case "auth/operation-not-allowed":
          setError("Account creation is currently disabled. Please contact support for assistance.");
          break;
        
        case "auth/weak-password":
          setError("Password is too weak. Please choose a stronger password with at least 6 characters, including numbers and special characters.");
          break;
        
        case "auth/network-request-failed":
          setError("Network connection failed. Please check your internet connection and try again.");
          break;
        
        case "auth/timeout":
          setError("Account creation request timed out. Please check your connection and try again.");
          break;
        
        case "auth/quota-exceeded":
          setError("Too many account creation requests. Please wait a moment and try again.");
          break;
          
        case "auth/app-not-authorized":
          setError("Application not authorized for account creation. Please contact support.");
          break;
          
        case "auth/user-disabled":
          setError("Account creation has been temporarily disabled. Please contact support.");
          break;
          
        case "auth/requires-recent-login":
          setError("Please try again. If the problem persists, contact support.");
          break;
          
        case "auth/credential-already-in-use":
          setError("These credentials are already associated with another account. Please use different credentials.");
          break;
          
        // Handle offline/network connectivity issues
        default:
          if (error.message?.includes('offline') || 
              error.message?.includes('network') ||
              error.code === 'unavailable') {
            setError("Unable to connect to registration services. Please check your internet connection and try again.");
          } else if (error.message?.includes('timeout')) {
            setError("Registration request timed out. Please try again.");
          } else if (error.message?.includes('fetch')) {
            setError("Network error occurred. Please check your connection and try again.");
          } else {
            setError("An unexpected error occurred during account creation. Please try again or contact support if the problem persists.");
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
          <h1 className="text-4xl font-bold mb-4">Create Account</h1>
          <p className="text-xl max-w-md text-center text-white/90">
            Join our platform to submit and track complaints easily.
          </p>
        </div>
      </div>

      {/* Right side - Sign up form */}
      <div className="flex-1 flex items-center justify-center p-6 md:p-12 bg-white dark:bg-background">
        <motion.div
          className="w-full max-w-md"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          <div className="glass-card p-8 rounded-xl">
            <h2 className="text-2xl font-bold mb-6 hidden md:block">Create Student Account</h2>

            {/* Network Status Indicator */}
            {isOffline && (
              <div className="bg-yellow-100 border border-yellow-400 text-yellow-800 px-4 py-3 rounded mb-4 flex items-center" role="alert">
                <WifiOff className="h-4 w-4 mr-2" />
                <span className="text-sm">You are currently offline. Please check your internet connection.</span>
              </div>
            )}

            {/* Success Message */}
            {success && (
              <div className="bg-green-50 border border-green-200 text-green-800 px-4 py-3 rounded mb-4" role="alert">
                <div className="flex items-center">
                  <CheckCircle className="h-4 w-4 mr-2" />
                  <div className="text-sm">
                    <p className="font-medium mb-1">Success!</p>
                    <p>{success}</p>
                  </div>
                </div>
              </div>
            )}

            {/* Error Message */}
            {error && !success && (
              <div className="bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded mb-4" role="alert">
                <div className="flex items-start">
                  <AlertCircle className="h-4 w-4 mr-2 mt-0.5 flex-shrink-0" />
                  <div className="text-sm">
                    <p className="font-medium mb-1">Registration Error</p>
                    <p>{error}</p>
                    
                    {/* Additional help for common errors */}
                    {error.includes("email address already exists") && (
                      <div className="mt-2 p-2 bg-red-100 rounded text-xs">
                        <p className="font-medium">Already have an account?</p>
                        <Link to="/signin" className="text-blue-600 hover:underline">
                          Sign in instead →
                        </Link>
                      </div>
                    )}
                    
                    {error.includes("weak password") && (
                      <div className="mt-2 p-2 bg-red-100 rounded text-xs">
                        <p className="font-medium">Password requirements:</p>
                        <ul className="list-disc list-inside mt-1">
                          <li>At least 6 characters long</li>
                          <li>Include numbers and letters</li>
                          <li>Consider adding special characters</li>
                        </ul>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                {/* Name Field */}
                <FormField
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Name</FormLabel>
                      <FormControl>
                        <Input placeholder="Your Name" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Email Field */}
                <FormField
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Email</FormLabel>
                      <FormControl>
                        <Input placeholder="Your Email" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Password Field */}
                <FormField
                  name="password"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Password</FormLabel>
                      <FormControl>
                        <Input type="password" placeholder="Your Password" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Confirm Password Field */}
                <FormField
                  name="confirmPassword"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Confirm Password</FormLabel>
                      <FormControl>
                        <Input type="password" placeholder="Confirm Password" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Student ID Field */}
                <FormField
                  name="studentId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Student ID</FormLabel>
                      <FormControl>
                        <Input placeholder="Your Student ID" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Department Field */}
                <FormField
                  name="department"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Department</FormLabel>
                      <FormControl>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <SelectTrigger>
                            <SelectValue placeholder="Select Department" />
                          </SelectTrigger>
                          <SelectContent>
                            {departments.map((dept) => (
                              <SelectItem key={dept} value={dept}>
                                {dept}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Submit Button */}
                <Button
                  type="submit"
                  className="w-full mt-6"
                  disabled={isSubmitting || isOffline}
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Creating account...
                    </>
                  ) : (
                    "Sign Up"
                  )}
                </Button>
              </form>
            </Form>

            {/* Sign In Link */}
            <div className="mt-6 text-center text-sm">
              <span className="text-muted-foreground">Already have an account?</span>{" "}
              <Link to="/signin" className="text-primary font-medium hover:underline">
                Sign in here
              </Link>
            </div>

            {/* Admin Link */}
            <div className="mt-2 text-center text-sm">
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

export default SignUp;