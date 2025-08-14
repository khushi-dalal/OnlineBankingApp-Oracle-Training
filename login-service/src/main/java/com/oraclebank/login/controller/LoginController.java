package com.oraclebank.login.controller;

import com.oraclebank.login.dto.LoginDTO;
import com.oraclebank.login.dto.SetPasswordDTO;
import com.oraclebank.login.entity.Login;
import com.oraclebank.login.repository.LoginRepository;
import com.oraclebank.login.service.LoginService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/login")
@CrossOrigin(origins = "*") // Allow requests from all origins (adjust as needed)
public class LoginController {

    @Autowired
    private LoginService loginService;

    @Autowired
    private LoginRepository loginRepository;

    @PostMapping("/save")
    public Login saveLogin(@RequestBody Login login) {
        return loginService.saveLogin(login);
    }

    @GetMapping("/all")
    public List<Login> getAllLogins() {
        return loginService.getAllLogins();
    }

    @GetMapping("/{id}")
    public Login getLoginById(@PathVariable Long id) {
        return loginService.getLoginById(id);
    }

    @PutMapping("/update/{id}")
    public Login updateLogin(@PathVariable Long id, @RequestBody Login updatedLogin) {
        return loginService.updateLogin(id, updatedLogin);
    }

    @DeleteMapping("/delete/{id}")
    public void deleteLogin(@PathVariable Long id) {
        loginService.deleteLogin(id);
    }

    @PostMapping
    public ResponseEntity<?> authenticate(@RequestBody LoginDTO loginRequest) {
        if (loginRequest.getCustid() == null || loginRequest.getPassword() == null) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("success", false, "message", "Customer ID and password are required"));
        }

        Login login = loginService.authenticate(loginRequest.getCustid(), loginRequest.getPassword());
        if (login == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("success", false, "message", "Invalid Customer ID or Password"));
        }

        // Return minimal response to avoid exposing password
        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("custid", login.getcustid());
        response.put("username", login.getUsername());
        // Optionally include customer data if available via another service
        return ResponseEntity.ok(response);
    }

    @PostMapping("/{custid}/set-password")
    public ResponseEntity<Map<String, Object>> setPassword(
            @PathVariable Long custid,
            @RequestBody Map<String, String> passwordData) {

        String newPassword = passwordData.get("loginPassword");
        if (newPassword == null || newPassword.isEmpty()) {
            return ResponseEntity.badRequest()
                    .body(Map.of("success", false, "message", "Password must not be empty"));
        }

        loginService.setPassword(custid, newPassword);
        return ResponseEntity.ok(Map.of("success", true, "message", "Password set successfully"));
    }

    @PostMapping("/register")
    public ResponseEntity<String> registerLogin(@RequestBody LoginDTO loginDTO) {
        if (loginDTO.getCustid() == null) {
            return ResponseEntity.badRequest().body("Customer ID is required");
        }

        if (loginRepository.existsById(loginDTO.getCustid())) {
            return ResponseEntity.status(HttpStatus.CONFLICT).body("Login already exists for this Customer ID");
        }

        Login login = new Login();
        login.setcustid(loginDTO.getCustid());
        login.setUsername(
                loginDTO.getUsername() != null ? loginDTO.getUsername() : "user" + loginDTO.getCustid()
        );
        login.setLoginPassword(loginDTO.getPassword()); // Can be null
        loginRepository.save(login);
        return ResponseEntity.status(HttpStatus.CREATED).body("Login created (password may be null until set)");
    }

    @PutMapping("/customer/{id}/password")
    public ResponseEntity<Map<String, Object>> changePassword(
            @PathVariable Long id,
            @RequestBody Map<String, String> passwordData) {

        String oldPassword = passwordData.get("currentPassword");
        String newPassword = passwordData.get("newPassword");

        Login login = loginRepository.findByCustid(id);
        if (login == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("success", false, "message", "User not found"));
        }

        if (!login.getLoginPassword().equals(oldPassword)) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("success", false, "message", "Invalid old password"));
        }

        login.setLoginPassword(newPassword);
        loginRepository.save(login);

        return ResponseEntity.ok(Map.of("success", true, "message", "Password changed successfully"));
    }
}