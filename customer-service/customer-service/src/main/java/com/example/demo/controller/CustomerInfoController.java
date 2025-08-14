package com.example.demo.controller;

import com.example.demo.dto.CustomerDTO;
import com.example.demo.dto.LoginDTO;
import com.example.demo.entity.CustomerInfo;
import com.example.demo.service.CustomerInfoService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.RestTemplate;

import java.util.List;

@CrossOrigin(origins = "http://localhost:8069") // allow frontend
@RestController
@RequestMapping("/customerinfo")
public class CustomerInfoController {

    @Autowired
    private CustomerInfoService service;

    // ✅ Register customer (save to customer DB + call login-service)
    @PostMapping("/register")
    public ResponseEntity<?> registerCustomer(@RequestBody CustomerDTO customerDto) {

        try {
            // Step 1: Save customer profile in DB
            CustomerInfo savedCustomer = service.saveCustomerInfoFromDTO(customerDto);

            // Step 2: Send credentials to login service
            LoginDTO loginDto = new LoginDTO();
            loginDto.setCustid((long) savedCustomer.getCustid());
            loginDto.setPassword(customerDto.getLoginPassword());

            RestTemplate restTemplate = new RestTemplate();

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            HttpEntity<LoginDTO> request = new HttpEntity<>(loginDto, headers);

            ResponseEntity<String> loginResponse = restTemplate.postForEntity(
                    "http://localhost:8083/login/register", // login-service must be running
                    request,
                    String.class
            );

            if (loginResponse.getStatusCode().is2xxSuccessful()) {
                // Build return DTO
                CustomerDTO responseDTO = new CustomerDTO();
                responseDTO.setCustid(savedCustomer.getCustid());
                responseDTO.setName(savedCustomer.getName());
                responseDTO.setEmail(savedCustomer.getEmail());
                return ResponseEntity.status(HttpStatus.CREATED).body(responseDTO);
            } else {
                return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                        .body("Customer saved, but login creation failed");
            }

        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Registration failed: " + e.getMessage());
        }
    }

    // ✅ Other endpoints (optional - unchanged)

    @PostMapping("/add")
    public ResponseEntity<CustomerInfo> addCustomer(@RequestBody CustomerInfo c) {
        return new ResponseEntity<>(service.saveCustomerInfo(c), HttpStatus.CREATED);
    }

    @GetMapping
    public ResponseEntity<List<CustomerDTO>> getAllCustomers() {
        return ResponseEntity.ok(service.getAllCustomers().stream().map(c -> {
            CustomerDTO dto = new CustomerDTO();
            dto.setCustid(c.getCustid());
            dto.setName(c.getName());
            dto.setEmail(c.getEmail());
            return dto;
        }).toList());
    }

    @GetMapping("/{id}")
    public ResponseEntity<CustomerDTO> getById(@PathVariable int id) {
        CustomerInfo customer = service.getCustomerById(id);
        CustomerDTO dto = new CustomerDTO();
        dto.setCustid(customer.getCustid());
        dto.setName(customer.getName());
        dto.setEmail(customer.getEmail());
        dto.setDob(customer.getDob());
        dto.setAadharNumber(customer.getAadharNumber());
        dto.setAddress(customer.getAddress());
        dto.setAccountStatus(customer.getAccountStatus());
        dto.setPan(customer.getPan());
        return ResponseEntity.ok(dto);
    }

    @DeleteMapping("/delete/{id}")
    public ResponseEntity<String> delete(@PathVariable int id) {
        service.deleteCustomerById(id);
        return ResponseEntity.ok("Deleted successfully");
    }

    @PutMapping("/{id}/email")
    public ResponseEntity<String> updateEmail(@PathVariable int id, @RequestParam String email) {
        service.updateEmail(id, email);
        return ResponseEntity.ok("Email updated");
    }

    @PutMapping("/{id}/address")
    public ResponseEntity<String> updateAddress(@PathVariable int id, @RequestParam String address) {
        service.updateAddress(id, address);
        return ResponseEntity.ok("Address updated");
    }

    @PutMapping("/{id}/status")
    public ResponseEntity<String> updateStatus(@PathVariable int id, @RequestParam String status) {
        service.updateAccountStatus(id, status);
        return ResponseEntity.ok("Status updated");
    }

    @PutMapping("/{id}")
    public ResponseEntity<CustomerDTO> updateProfile(@PathVariable int id, @RequestBody CustomerDTO dto) {
        CustomerInfo updated = service.updateProfile(id, dto);
        CustomerDTO response = new CustomerDTO();
        response.setCustid(updated.getCustid());
        response.setName(updated.getName());
        response.setEmail(updated.getEmail());
        response.setDob(updated.getDob());
        response.setAadharNumber(updated.getAadharNumber());
        response.setAddress(updated.getAddress());
        response.setAccountStatus(updated.getAccountStatus());
        response.setPan(updated.getPan());
        return ResponseEntity.ok(response);
    }

    @GetMapping("/debug")
    public ResponseEntity<String> debug() {
        int count = service.getAllCustomers().size();
        return ResponseEntity.ok("Customer count: " + count);
    }
}
