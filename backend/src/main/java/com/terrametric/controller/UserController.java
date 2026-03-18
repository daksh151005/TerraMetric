package com.terrametric.controller;

import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.terrametric.model.User;
import com.terrametric.repository.UserRepository;

@CrossOrigin
@RestController
@RequestMapping("/api/users")
public class UserController {

    private final UserRepository userRepository;

    public UserController(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    // SIGNUP - Create new user
    @PostMapping("/signup")
    public Map<String, Object> signup(@RequestBody Map<String, String> request) {
        Map<String, Object> response = new HashMap<>();

        try {
            String email = request.get("email");
            String password = request.get("password");
            String fullName = request.get("fullName");
            String phoneNumber = request.get("phoneNumber");

            // Validation
            if (email == null || email.trim().isEmpty()) {
                response.put("success", false);
                response.put("message", "Email is required");
                return response;
            }

            if (password == null || password.trim().isEmpty()) {
                response.put("success", false);
                response.put("message", "Password is required");
                return response;
            }

            if (fullName == null || fullName.trim().isEmpty()) {
                response.put("success", false);
                response.put("message", "Full name is required");
                return response;
            }

            // Check if email already exists
            if (userRepository.existsByEmail(email)) {
                response.put("success", false);
                response.put("message", "Email already registered");
                return response;
            }

            // Password length validation
            if (password.length() < 6) {
                response.put("success", false);
                response.put("message", "Password must be at least 6 characters");
                return response;
            }

            // Create new user
            User newUser = new User(email, password, fullName);
            newUser.setPhoneNumber(phoneNumber);
            newUser.setRole("user");

            User savedUser = userRepository.save(newUser);

            response.put("success", true);
            response.put("message", "User registered successfully");
            response.put("userId", savedUser.getId());
            response.put("email", savedUser.getEmail());
            response.put("name", savedUser.getFullName());

        } catch (Exception e) {
            response.put("success", false);
            response.put("message", "Error during registration: " + e.getMessage());
        }

        return response;
    }

    // LOGIN - Authenticate user
    @PostMapping("/login")
    public Map<String, Object> login(@RequestBody Map<String, String> request) {
        Map<String, Object> response = new HashMap<>();

        try {
            String email = request.get("email");
            String password = request.get("password");

            if (email == null || email.trim().isEmpty()) {
                response.put("success", false);
                response.put("message", "Email is required");
                return response;
            }

            if (password == null || password.trim().isEmpty()) {
                response.put("success", false);
                response.put("message", "Password is required");
                return response;
            }

            Optional<User> user = userRepository.findByEmailAndPassword(email, password);

            if (user.isPresent()) {
                User foundUser = user.get();

                if (!foundUser.getActive()) {
                    response.put("success", false);
                    response.put("message", "Account is disabled");
                    return response;
                }

                response.put("success", true);
                response.put("message", "Login successful");
                response.put("userId", foundUser.getId());
                response.put("email", foundUser.getEmail());
                response.put("name", foundUser.getFullName());
                response.put("role", foundUser.getRole());
            } else {
                response.put("success", false);
                response.put("message", "Invalid email or password");
            }

        } catch (Exception e) {
            response.put("success", false);
            response.put("message", "Error during login: " + e.getMessage());
        }

        return response;
    }

    // GET user profile
    @GetMapping("/{id}")
    public Map<String, Object> getUserProfile(@PathVariable Long id) {
        Map<String, Object> response = new HashMap<>();

        try {
            Optional<User> user = userRepository.findById(id);

            if (user.isPresent()) {
                User foundUser = user.get();
                response.put("success", true);
                response.put("id", foundUser.getId());
                response.put("email", foundUser.getEmail());
                response.put("name", foundUser.getFullName());
                response.put("phoneNumber", foundUser.getPhoneNumber());
                response.put("address", foundUser.getAddress());
                response.put("role", foundUser.getRole());
                response.put("createdAt", foundUser.getCreatedAt());
            } else {
                response.put("success", false);
                response.put("message", "User not found");
            }

        } catch (Exception e) {
            response.put("success", false);
            response.put("message", "Error fetching user: " + e.getMessage());
        }

        return response;
    }

    // UPDATE user profile
    @PutMapping("/{id}")
    public Map<String, Object> updateUserProfile(@PathVariable Long id, @RequestBody Map<String, String> request) {
        Map<String, Object> response = new HashMap<>();

        try {
            Optional<User> user = userRepository.findById(id);

            if (user.isPresent()) {
                User foundUser = user.get();

                if (request.containsKey("fullName")) {
                    foundUser.setFullName(request.get("fullName"));
                }
                if (request.containsKey("phoneNumber")) {
                    foundUser.setPhoneNumber(request.get("phoneNumber"));
                }
                if (request.containsKey("address")) {
                    foundUser.setAddress(request.get("address"));
                }

                foundUser.setUpdatedAt(java.time.LocalDateTime.now());
                User updatedUser = userRepository.save(foundUser);

                response.put("success", true);
                response.put("message", "Profile updated successfully");
                response.put("user", updatedUser);
            } else {
                response.put("success", false);
                response.put("message", "User not found");
            }

        } catch (Exception e) {
            response.put("success", false);
            response.put("message", "Error updating profile: " + e.getMessage());
        }

        return response;
    }

    // CHECK email availability
    @GetMapping("/check-email/{email}")
    public Map<String, Object> checkEmailAvailability(@PathVariable String email) {
        Map<String, Object> response = new HashMap<>();

        boolean exists = userRepository.existsByEmail(email);
        response.put("available", !exists);
        response.put("email", email);

        return response;
    }

    // GET all users (admin only)
    @GetMapping
    public Map<String, Object> getAllUsers() {
        Map<String, Object> response = new HashMap<>();

        try {
            response.put("success", true);
            response.put("users", userRepository.findAll());
            response.put("total", userRepository.count());
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", "Error fetching users: " + e.getMessage());
        }

        return response;
    }
}
