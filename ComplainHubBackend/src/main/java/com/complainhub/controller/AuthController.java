package com.complainhub.controller;

import com.google.firebase.auth.FirebaseAuth;
import com.google.firebase.auth.FirebaseToken;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.beans.factory.annotation.Autowired;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "*") // Allow all origins for dev; restrict in prod
public class AuthController {

    @Autowired
    private com.complainhub.service.UserService userService;

    @PostMapping("/verifyToken")
    public ResponseEntity<?> verifyToken(@RequestBody TokenRequest tokenRequest) {
        try {
            if (tokenRequest.getIdToken() == null || tokenRequest.getIdToken().trim().isEmpty()) {
                return ResponseEntity.status(400).body(Map.of(
                    "error", "MISSING_TOKEN",
                    "message", "ID token is required but was not provided"
                ));
            }

            FirebaseToken decodedToken = FirebaseAuth.getInstance().verifyIdToken(tokenRequest.getIdToken());
            
            // Upsert user data in Firestore if missing
            String uid = decodedToken.getUid();
            String email = decodedToken.getEmail();
            String name = (String) decodedToken.getClaims().getOrDefault("name", email);
            String role = "student"; // Default role, adjust if you store roles in custom claims
            
            userService.upsertUserDataIfMissing(uid, email, name, role);
            return ResponseEntity.ok(decodedToken);
            
        } catch (com.google.firebase.auth.FirebaseAuthException e) {
            String errorCode = e.getErrorCode();
            String errorMessage;
            int statusCode = 401;
            
            switch (errorCode) {
                case "ID_TOKEN_EXPIRED":
                    errorMessage = "Firebase ID token has expired. Please sign in again.";
                    break;
                case "ID_TOKEN_REVOKED":
                    errorMessage = "Firebase ID token has been revoked. Please sign in again.";
                    break;
                case "INVALID_ID_TOKEN":
                    errorMessage = "Firebase ID token is invalid or malformed.";
                    break;
                case "USER_DISABLED":
                    errorMessage = "User account has been disabled by an administrator.";
                    statusCode = 403;
                    break;
                case "USER_NOT_FOUND":
                    errorMessage = "No user found for the provided ID token.";
                    statusCode = 404;
                    break;
                default:
                    errorMessage = "Token verification failed: " + e.getMessage();
            }
            
            return ResponseEntity.status(statusCode).body(Map.of(
                "error", errorCode,
                "message", errorMessage
            ));
            
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(400).body(Map.of(
                "error", "INVALID_TOKEN_FORMAT", 
                "message", "ID token format is invalid: " + e.getMessage()
            ));
            
        } catch (Exception e) {
            return ResponseEntity.status(500).body(Map.of(
                "error", "TOKEN_VERIFICATION_ERROR",
                "message", "Unexpected error during token verification: " + e.getMessage()
            ));
        }
    }

    // You can add more endpoints for admin logic, user registration, etc.

    public static class TokenRequest {
        private String idToken;
        public String getIdToken() { return idToken; }
        public void setIdToken(String idToken) { this.idToken = idToken; }
    }
}
