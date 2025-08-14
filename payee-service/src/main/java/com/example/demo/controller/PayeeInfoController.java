package com.example.demo.controller;

import com.example.demo.entity.PayeeInfo;
import com.example.demo.service.PayeeInfoService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@CrossOrigin(origins = "http://localhost:8069")
@RestController
@RequestMapping("/payees")
public class PayeeInfoController {

    @Autowired
    private PayeeInfoService payeeService;
    
    @GetMapping("/customer/{custid}")
    public ResponseEntity<List<PayeeInfo>> getPayeesByCustomer(@PathVariable int custid) {
        List<PayeeInfo> payees = payeeService.getPayeesByCustomerId(custid);
        return ResponseEntity.ok(payees);
    }
    

    // POST: Create payee (JSON)
    @PostMapping
    public PayeeInfo createPayee(@RequestBody PayeeInfo payee) {
        return payeeService.savePayee(payee);
    }

    // GET: All payees
    @GetMapping
    public List<PayeeInfo> getAllPayees() {
        return payeeService.getAllPayees();
    }

    // GET: One payee by ID
    @GetMapping("/{payeeId}")
    public PayeeInfo getPayeeById(@PathVariable int payeeId) {
        return payeeService.getPayeeById(payeeId);
    }

    @DeleteMapping("/{payeeId}")
    public ResponseEntity<Map<String, String>> deletePayee(@PathVariable int payeeId) {
        payeeService.deletePayeeById(payeeId);
        Map<String, String> response = new HashMap<>();
        response.put("message", "Payee deleted successfully.");
        return ResponseEntity.ok(response);
    }
    // PUT: Update name
    @PutMapping("/{payeeId}/name")
    public String updatePayeeName(@PathVariable int payeeId, @RequestParam String name) {
        payeeService.updatePayeeName(payeeId, name);
        return "Name updated.";
    }

    // PUT: Update bank info
    @PutMapping("/{payeeId}/bank")
    public String updateBankDetails(@PathVariable int payeeId,
                                    @RequestParam String bank,
                                    @RequestParam String ifsc,
                                    @RequestParam String accno) {
        payeeService.updatePayeeBankDetails(payeeId, bank, ifsc, accno);
        return "Bank details updated.";
    }
}
