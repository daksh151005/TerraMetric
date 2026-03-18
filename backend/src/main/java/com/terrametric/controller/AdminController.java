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

import com.terrametric.model.Admin;
import com.terrametric.repository.AdminRepository;

@CrossOrigin
@RestController
@RequestMapping("/api/admins")
public class AdminController {

    private final AdminRepository adminRepository;

    public AdminController(AdminRepository adminRepository) {
        this.adminRepository = adminRepository;
    }

    // ADMIN LOGIN
    @PostMapping("/login")
    public Map<String, Object> login(@RequestBody Map<String, String> request) {
        Map<String, Object> response = new HashMap<>();

        try {
            String email = request.get("email");
            String password = request.get("password");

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

            // Find admin by email and password
            Optional<Admin> adminOpt = adminRepository.findByEmailAndPassword(email, password);

            if (adminOpt.isPresent()) {
                Admin admin = adminOpt.get();

                // Check if account is active
                if (!admin.getActive()) {
                    response.put("success", false);
                    response.put("message", "Account is inactive");
                    return response;
                }

                // Login successful
                response.put("success", true);
                response.put("message", "Admin login successful");
                response.put("adminId", admin.getId());
                response.put("email", admin.getEmail());
                response.put("name", admin.getFullName());
                response.put("role", admin.getRole());
                response.put("department", admin.getDepartment());
                return response;
            } else {
                response.put("success", false);
                response.put("message", "Invalid email or password");
                return response;
            }
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", "Login error: " + e.getMessage());
            return response;
        }
    }

    // ADMIN SIGNUP / CREATE ADMIN
    @PostMapping("/signup")
    public Map<String, Object> signup(@RequestBody Map<String, String> request) {
        Map<String, Object> response = new HashMap<>();

        try {
            String email = request.get("email");
            String password = request.get("password");
            String fullName = request.get("fullName");
            String phoneNumber = request.get("phoneNumber");
            String department = request.get("department");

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

            if (password.length() < 6) {
                response.put("success", false);
                response.put("message", "Password must be at least 6 characters");
                return response;
            }

            if (fullName == null || fullName.trim().isEmpty()) {
                response.put("success", false);
                response.put("message", "Full name is required");
                return response;
            }

            // Check if email already exists
            if (adminRepository.existsByEmail(email)) {
                response.put("success", false);
                response.put("message", "Email already registered as admin");
                return response;
            }

            // Create new admin
            Admin admin = new Admin();
            admin.setEmail(email);
            admin.setPassword(password);
            admin.setFullName(fullName);
            admin.setPhoneNumber(phoneNumber);
            admin.setDepartment(department);
            admin.setRole("admin");
            admin.setActive(true);

            // Save to database
            admin = adminRepository.save(admin);

            // Return success response
            response.put("success", true);
            response.put("message", "Admin registered successfully");
            response.put("adminId", admin.getId());
            response.put("email", admin.getEmail());
            response.put("name", admin.getFullName());
            return response;
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", "Signup error: " + e.getMessage());
            return response;
        }
    }

    // GET ADMIN PROFILE
    @GetMapping("/{id}")
    public Map<String, Object> getAdminProfile(@PathVariable Long id) {
        Map<String, Object> response = new HashMap<>();

        try {
            Optional<Admin> adminOpt = adminRepository.findById(id);

            if (adminOpt.isPresent()) {
                Admin admin = adminOpt.get();
                response.put("success", true);
                response.put("id", admin.getId());
                response.put("email", admin.getEmail());
                response.put("fullName", admin.getFullName());
                response.put("phoneNumber", admin.getPhoneNumber());
                response.put("department", admin.getDepartment());
                response.put("role", admin.getRole());
                response.put("active", admin.getActive());
                response.put("createdAt", admin.getCreatedAt());
                return response;
            } else {
                response.put("success", false);
                response.put("message", "Admin not found");
                return response;
            }
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", "Error: " + e.getMessage());
            return response;
        }
    }

    // UPDATE ADMIN PROFILE
    @PutMapping("/{id}")
    public Map<String, Object> updateAdminProfile(@PathVariable Long id, @RequestBody Map<String, String> request) {
        Map<String, Object> response = new HashMap<>();

        try {
            Optional<Admin> adminOpt = adminRepository.findById(id);

            if (adminOpt.isPresent()) {
                Admin admin = adminOpt.get();

                if (request.get("fullName") != null) {
                    admin.setFullName(request.get("fullName"));
                }
                if (request.get("phoneNumber") != null) {
                    admin.setPhoneNumber(request.get("phoneNumber"));
                }
                if (request.get("department") != null) {
                    admin.setDepartment(request.get("department"));
                }

                admin = adminRepository.save(admin);

                response.put("success", true);
                response.put("message", "Admin profile updated successfully");
                response.put("admin", admin);
                return response;
            } else {
                response.put("success", false);
                response.put("message", "Admin not found");
                return response;
            }
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", "Error: " + e.getMessage());
            return response;
        }
    }

    // GET ALL ADMINS
    @GetMapping
    public Map<String, Object> getAllAdmins() {
        Map<String, Object> response = new HashMap<>();

        try {
            response.put("success", true);
            response.put("admins", adminRepository.findAll());
            return response;
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", "Error: " + e.getMessage());
            return response;
        }
    }

    // CHECK IF EMAIL EXISTS
    @GetMapping("/check-email/{email}")
    public Map<String, Object> checkEmail(@PathVariable String email) {
        Map<String, Object> response = new HashMap<>();

        try {
            boolean exists = adminRepository.existsByEmail(email);
            response.put("success", true);
            response.put("exists", exists);
            response.put("message", exists ? "Email already registered" : "Email available");
            return response;
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", "Error: " + e.getMessage());
            return response;
        }
    }
}
