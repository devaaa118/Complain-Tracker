import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  Wifi, 
  WifiOff, 
  AlertTriangle, 
  CheckCircle, 
  User, 
  Shield,
  Database,
  Network
} from 'lucide-react';

const ErrorHandlingTester: React.FC = () => {
  const [connectionStatus, setConnectionStatus] = useState<'online' | 'offline'>('online');
  const [testResults, setTestResults] = useState<string[]>([]);

  const addTestResult = (result: string) => {
    setTestResults(prev => [...prev, `${new Date().toLocaleTimeString()}: ${result}`]);
  };

  const toggleConnectionStatus = () => {
    const newStatus = connectionStatus === 'online' ? 'offline' : 'online';
    setConnectionStatus(newStatus);
    
    // Simulate browser events
    if (newStatus === 'offline') {
      window.dispatchEvent(new Event('offline'));
      addTestResult('🔴 Simulated offline state');
    } else {
      window.dispatchEvent(new Event('online'));
      addTestResult('🟢 Simulated online state');
    }
  };

  const simulateFirebaseError = (errorCode: string, description: string) => {
    addTestResult(`🔥 Simulated Firebase error: ${errorCode} - ${description}`);
    console.error(`Simulated Firebase Error: ${errorCode}`, { code: errorCode, message: description });
  };

  const simulateFirestoreError = (errorCode: string, description: string) => {
    addTestResult(`📊 Simulated Firestore error: ${errorCode} - ${description}`);
    console.error(`Simulated Firestore Error: ${errorCode}`, { code: errorCode, message: description });
  };

  const clearResults = () => {
    setTestResults([]);
  };

  return (
    <div className="fixed top-4 right-4 w-96 max-h-[90vh] overflow-y-auto bg-white dark:bg-gray-800 border rounded-lg shadow-xl z-50">
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-lg flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-yellow-500" />
            Error Handling Tester
          </CardTitle>
          <CardDescription>
            Test different error scenarios to verify error handling
          </CardDescription>
        </CardHeader>
        
        <CardContent className="space-y-6">
          {/* Network Status Control */}
          <div className="space-y-3">
            <h4 className="font-medium flex items-center gap-2">
              <Network className="h-4 w-4" />
              Network Status
            </h4>
            <div className="flex items-center gap-3">
              <Badge variant={connectionStatus === 'online' ? 'default' : 'destructive'}>
                {connectionStatus === 'online' ? (
                  <><Wifi className="h-3 w-3 mr-1" /> Online</>
                ) : (
                  <><WifiOff className="h-3 w-3 mr-1" /> Offline</>
                )}
              </Badge>
              <Button 
                onClick={toggleConnectionStatus}
                size="sm"
                variant="outline"
              >
                Simulate {connectionStatus === 'online' ? 'Offline' : 'Online'}
              </Button>
            </div>
          </div>

          {/* Firebase Auth Errors */}
          <div className="space-y-3">
            <h4 className="font-medium flex items-center gap-2">
              <User className="h-4 w-4" />
              Firebase Auth Errors
            </h4>
            <div className="grid grid-cols-1 gap-2">
              {[
                { code: 'auth/user-not-found', desc: 'User not found' },
                { code: 'auth/wrong-password', desc: 'Wrong password' },
                { code: 'auth/too-many-requests', desc: 'Too many requests' },
                { code: 'auth/invalid-email', desc: 'Invalid email format' },
                { code: 'auth/user-disabled', desc: 'Account disabled' },
                { code: 'auth/network-request-failed', desc: 'Network failed' },
                { code: 'auth/email-already-in-use', desc: 'Email exists' },
                { code: 'auth/weak-password', desc: 'Weak password' },
              ].map(({ code, desc }) => (
                <Button
                  key={code}
                  onClick={() => simulateFirebaseError(code, desc)}
                  size="sm"
                  variant="outline"
                  className="text-xs justify-start"
                >
                  {code}
                </Button>
              ))}
            </div>
          </div>

          {/* Firestore Errors */}
          <div className="space-y-3">
            <h4 className="font-medium flex items-center gap-2">
              <Database className="h-4 w-4" />
              Firestore Errors
            </h4>
            <div className="grid grid-cols-1 gap-2">
              {[
                { code: 'unavailable', desc: 'Service unavailable' },
                { code: 'permission-denied', desc: 'Permission denied' },
                { code: 'offline', desc: 'Client is offline' },
                { code: 'failed-precondition', desc: 'Database not created' },
              ].map(({ code, desc }) => (
                <Button
                  key={code}
                  onClick={() => simulateFirestoreError(code, desc)}
                  size="sm"
                  variant="outline"
                  className="text-xs justify-start"
                >
                  firestore/{code}
                </Button>
              ))}
            </div>
          </div>

          {/* Role Testing */}
          <div className="space-y-3">
            <h4 className="font-medium flex items-center gap-2">
              <Shield className="h-4 w-4" />
              Role Testing
            </h4>
            <div className="text-xs text-gray-600 dark:text-gray-300 space-y-1">
              <p>• Try admin login on student page</p>
              <p>• Try student login on admin page</p>
              <p>• Create account while offline</p>
              <p>• Sign in with invalid credentials</p>
            </div>
          </div>

          {/* Test Results */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="font-medium">Test Results</h4>
              <Button onClick={clearResults} size="sm" variant="ghost">
                Clear
              </Button>
            </div>
            <div className="bg-gray-50 dark:bg-gray-900 rounded p-3 max-h-40 overflow-y-auto">
              {testResults.length === 0 ? (
                <p className="text-xs text-gray-500">No tests run yet...</p>
              ) : (
                <div className="space-y-1">
                  {testResults.map((result, index) => (
                    <p key={index} className="text-xs font-mono">
                      {result}
                    </p>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Quick Test Guide */}
          <div className="space-y-2">
            <h4 className="font-medium text-sm">Quick Test Steps:</h4>
            <ol className="text-xs text-gray-600 dark:text-gray-300 space-y-1 list-decimal list-inside">
              <li>Click "Simulate Offline" above</li>
              <li>Go to sign-in page → Should show offline warning</li>
              <li>Try to sign in → Should be blocked</li>
              <li>Click "Simulate Online" → Warning should disappear</li>
              <li>Test different error buttons above</li>
              <li>Check browser console for error logs</li>
            </ol>
          </div>

          <div className="pt-2 border-t">
            <p className="text-xs text-gray-500 text-center">
              This component is for testing only.
              <br />
              Remove from production builds.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default ErrorHandlingTester;