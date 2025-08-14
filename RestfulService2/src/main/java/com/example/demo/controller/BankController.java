//delete {id}
package com.example.demo.controller;

import java.util.ArrayList;
import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.example.demo.entity.SavingsAccount;

@RestController
@RequestMapping("/bank")
public class BankController {

	ArrayList<SavingsAccount> list = new ArrayList<SavingsAccount>();

	BankController() {
		SavingsAccount sa1 = new SavingsAccount(101, "Jack", 50000);
		SavingsAccount sa2 = new SavingsAccount(102, "Jane", 60000);
		SavingsAccount sa3 = new SavingsAccount(103, "Janet", 70000);
		SavingsAccount sa4 = new SavingsAccount(104, "Julie", 80000);
		SavingsAccount sa5 = new SavingsAccount(105, "Julia", 90000);
		list.add(sa1);
		list.add(sa2);
		list.add(sa3);
		list.add(sa4);
		list.add(sa5);

	}

	@GetMapping("/all")
	List<SavingsAccount> getAllAccount() {
		return list;
	}

	@GetMapping("/{id}")
	public ResponseEntity<?> getSingleAccount(@PathVariable("id") int accno) {
		for (SavingsAccount savAcc : list) {
			if (savAcc.getAccountNumber() == accno) {
				new ResponseEntity(HttpStatus.FOUND);
				return ResponseEntity.ok(savAcc);
			}
		}
		return ResponseEntity.status(HttpStatus.NOT_FOUND).body("SavingsAccount not found");
	}

	@DeleteMapping("/delete/{id}")
	ResponseEntity<?> deleteSingleAccount(@PathVariable("id") int accno) {
		for (SavingsAccount savAcc : list) {
			if (savAcc.getAccountNumber() == accno) {
				list.remove(savAcc);
				new ResponseEntity(HttpStatus.ACCEPTED);
				return ResponseEntity.ok("SavingsAccount Removed");
			}
		}
		return new ResponseEntity(HttpStatus.NOT_FOUND).ok("Savings Account not found");
	}

	@PostMapping("/add")
	ResponseEntity<?> addSingleAccount(@RequestBody SavingsAccount newSavAcc) {
		for (SavingsAccount savAcc : list) {
			if (savAcc.getAccountNumber() == newSavAcc.getAccountNumber()) {
				new ResponseEntity(HttpStatus.NOT_FOUND);
				return ResponseEntity.ok("Savings Account already exists");
			}
		}
		list.add(newSavAcc);
		return new ResponseEntity(HttpStatus.CREATED).ok(newSavAcc);
	}

	@PostMapping("/update")
	ResponseEntity<?> updateSingleAccount(@RequestBody SavingsAccount savAccToUpdate) {
		for (SavingsAccount savAcc : list) {
			if (savAcc.getAccountNumber() == savAccToUpdate.getAccountNumber()) {
				list.remove(savAcc);
				list.add(savAccToUpdate);
				new ResponseEntity(HttpStatus.ACCEPTED);
				MyResponse response = new MyResponse(savAccToUpdate, "Savings Account Object Modified...");
				return ResponseEntity.ok(response);
			}
		}

		MyResponse response = new MyResponse(savAccToUpdate, "Savings Account Object Not Found...");
		return new ResponseEntity(HttpStatus.NOT_FOUND).ok(response);
	}

	@GetMapping("/")
	public String home() {
		return "<!doctype html>\r\n" + "<html>\r\n" + "  <head>\r\n"
				+ "    <title>This is the title of the webpage!</title>\r\n" + "  </head>\r\n" + "  <body>\r\n"
				+ "    <p>This is an example paragraph. Anything in the <strong>body</strong> tag will appear on the page, just like this <strong>p</strong> tag and its contents.</p>\r\n"
				+ "  </body>\r\n" + "</html>";
	}

	@GetMapping("/greet") // localhost:8090/bank/
	public String greetTheUser() {
		return "<h3>Welcome User</h3>";
	}
}
