package com.oraclebank.login.controller;

import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.oraclebank.login.dto.SetPasswordDTO;
import com.oraclebank.login.entity.Login;
import com.oraclebank.login.repository.LoginRepository;

@RestController
@RequestMapping("/auth")
@CrossOrigin(origins = "*") // You can restrict this to your frontend URL later
public class PasswordController {

    @Autowired
    private LoginRepository loginRepository;

    @Autowired
    private BCryptPasswordEncoder passwordEncoder;

    @PostMapping("/set-password")
    public ResponseEntity<?> setPassword(@RequestBody SetPasswordDTO dto) {
        try {
            // 1. Create new Login record without hashing
            Login login = new Login();
            login.setcustid((long) dto.getCustomerId());
            login.setUsername(dto.getUsername());
            login.setLoginPassword(dto.getLoginPassword()); // Store plain password

            // 2. Save to DB
            loginRepository.save(login);

            // 3. Return response
            return ResponseEntity.ok(Map.of(
                "message", "✅ Password saved successfully",
                "custid", dto.getCustomerId()
            ));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(Map.of("error", "❌ Failed to store login info", "details", e.getMessage()));
        }
    }
}
