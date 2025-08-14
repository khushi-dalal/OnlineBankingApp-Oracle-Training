package com.example.demo.controller;

import java.util.List;

import com.example.demo.service.SavingsAccountNotExistsException;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.example.demo.entity.SavingsAccount;
import com.example.demo.service.SavingsAccountAlreadyExistsException;
import com.example.demo.service.SavingsAccountService;

@RestController
@RequestMapping("/bank-db")
public class BankDatabaseController {

    @Autowired
    SavingsAccountService savingsAccountService;

    // Create
    @PostMapping("/add") // POST http://localhost:8090/bank-db/add
    public ResponseEntity<?> addSingleAccount(@RequestBody SavingsAccount newSavAcc) {
        try {
            savingsAccountService.create(newSavAcc);
            MyResponse response = new MyResponse(newSavAcc, "Savings Account Object Created...");
            return new ResponseEntity<>(response, HttpStatus.CREATED);
        } catch (SavingsAccountAlreadyExistsException e) {
            MyResponse response = new MyResponse(newSavAcc, e.getMessage());
            return new ResponseEntity<>(response, HttpStatus.CONFLICT);
        }
    }

    // Read All
    @GetMapping("/all") // GET http://localhost:8090/bank-db/all
    public ResponseEntity<?> getAllAccount() {
        List<SavingsAccount> allAccounts = savingsAccountService.readAll();
        return new ResponseEntity<>(allAccounts, HttpStatus.OK);
    }

    // Read One
    @GetMapping("/{id}") // GET http://localhost:8090/bank-db/101
    public ResponseEntity<?> getSingleAccount(@PathVariable("id") int accno) {
        try {
            SavingsAccount acc = savingsAccountService.read(accno);
            return new ResponseEntity<>(acc, HttpStatus.FOUND);
        } catch (SavingsAccountNotExistsException e) {
            return new ResponseEntity<>(e.getMessage(), HttpStatus.NOT_FOUND);
        }
    }

    // Update
    @PostMapping("/update") // POST http://localhost:8090/bank-db/update
    public ResponseEntity<?> updateSingleAccount(@RequestBody SavingsAccount savAccToUpdate) {
        try {
            SavingsAccount updated = savingsAccountService.update(savAccToUpdate);
            MyResponse response = new MyResponse(updated, "Savings Account Object Modified...");
            return new ResponseEntity<>(response, HttpStatus.ACCEPTED);
        } catch (SavingsAccountNotExistsException e) {
            MyResponse response = new MyResponse(savAccToUpdate, e.getMessage());
            return new ResponseEntity<>(response, HttpStatus.NOT_FOUND);
        }
    }

    // Delete
    @DeleteMapping("/delete/{id}") // DELETE http://localhost:8090/bank-db/delete/101
    public ResponseEntity<?> deleteSingleAccount(@PathVariable("id") int accno) {
        try {
            savingsAccountService.delete(accno);
            return new ResponseEntity<>("Savings Account Deleted Successfully", HttpStatus.ACCEPTED);
        } catch (SavingsAccountNotExistsException e) {
            return new ResponseEntity<>(e.getMessage(), HttpStatus.NOT_FOUND);
        }
    }

    // Greeting
    @GetMapping("/greet") // GET http://localhost:8090/bank-db/greet
    public String greetTheUser() {
        return "<h3>Welcome User</h3>";
    }

    // Home Page
    @GetMapping("/") // GET http://localhost:8090/bank-db/
    public String home() {
        return "<!doctype html>\r\n"
                + "<html>\r\n"
                + "  <head>\r\n"
                + "    <title>This is the title of the webpage!</title>\r\n"
                + "  </head>\r\n"
                + "  <body>\r\n"
                + "    <p>This is an example paragraph. Anything in the <strong>body</strong> tag will appear on the page, just like this <strong>p</strong> tag and its contents.</p>\r\n"
                + "  </body>\r\n"
                + "</html>";
    }
}
