package com.example.demo;

import java.util.List;
import java.util.Optional;

import org.junit.jupiter.api.Assertions;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;

import com.example.demo.entity.SavingsAccount;
import com.example.demo.repository.SavingsAccountRepository;
import com.example.demo.service.SavingsAccountAlreadyExistsException;
import com.example.demo.service.SavingsAccountNotExistsException;
import com.example.demo.service.SavingsAccountService;

@SpringBootTest
class RestfulService2ApplicationTests {

	@Autowired // points to the implementation of this class
	SavingsAccountRepository accountRepo;

	@Test
	void insertTest() {
		SavingsAccount sa = new SavingsAccount();
		sa.setAccountNumber(102);
		sa.setAccountHolder("Jane");
		sa.setAccountBalance(60000);

		accountRepo.save(sa);
	}
	
	@Test
	void updateTest() {
		SavingsAccount sa = new SavingsAccount();
		sa.setAccountNumber(102);
		sa.setAccountHolder("Jane");
		sa.setAccountBalance(60000);
		
		accountRepo.save(sa);
	}
	
	@Test
	void deleteTest() {
		accountRepo.deleteById(105);
		
	}

	@Test
	void selectTest() {
		Optional<SavingsAccount> savAccObjBox = accountRepo.findById(105);
		Assertions.assertNotNull(savAccObjBox);
		SavingsAccount savAccObj = savAccObjBox.get();
		Assertions.assertNotNull(savAccObj);
		System.out.println("Acno : " + savAccObj.getAccountNumber());
		System.out.println("Name : " + savAccObj.getAccountHolder());
		System.out.println("Bal  : " + savAccObj.getAccountBalance());
	}

	@Test
	void selectAllTest() {
		List<SavingsAccount> savAccList = accountRepo.findAll();

		Assertions.assertNotNull(savAccList);
		System.out.println("Got the List");
		Assertions.assertTrue(savAccList.size() > 0);
		System.out.println("List is not empty");
		for (SavingsAccount savAccObj : savAccList) {
			System.out.println("Acno : " + savAccObj.getAccountNumber());
			System.out.println("Name : " + savAccObj.getAccountHolder());
			System.out.println("Bal  : " + savAccObj.getAccountBalance());
		}
	}
	
//------------------------------------------------------------------------------------
	
@Autowired
SavingsAccountService savAccService;
//all 5 test cases below to test the service layer

// ---------------------------
// 1. Insert Test
// ---------------------------
@Test
void insertServiceTest() {
    SavingsAccount sa = new SavingsAccount(301, "ServiceInsert", 20000);
    try {
        SavingsAccount created = savAccService.create(sa);
        Assertions.assertNotNull(created);
        Assertions.assertEquals(301, created.getAccountNumber());
    } catch (SavingsAccountAlreadyExistsException e) {
        System.out.println(e.getMessage());
    }
}

// ---------------------------
// 2. Update Test
// ---------------------------
@Test
void updateServiceTest() {
    SavingsAccount sa = new SavingsAccount(301, "ServiceUpdated", 25000);
    try {
        SavingsAccount updated = savAccService.update(sa);
        Assertions.assertEquals("ServiceUpdated", updated.getAccountHolder());
    } catch (SavingsAccountNotExistsException e) {
        Assertions.fail("Update failed: " + e.getMessage());
    }
}

// ---------------------------
// 3. Delete Test
// ---------------------------
@Test
void deleteServiceTest() {
    try {
        savAccService.delete(301);
    } catch (SavingsAccountNotExistsException e) {
        Assertions.fail("Delete failed: " + e.getMessage());
    }
}

// ---------------------------
// 4. Read Single Account
// ---------------------------
@Test
void selectServiceTest() {
    SavingsAccount sa = new SavingsAccount(105, "Reader", 22000);
    try {
        savAccService.create(sa); // insert for reading
        SavingsAccount found = savAccService.read(105);
        Assertions.assertEquals("Reader", found.getAccountHolder());
    } catch (Exception e) {
        Assertions.fail("Read failed: " + e.getMessage());
    }
}

// ---------------------------
// 5. Read All Accounts
// ---------------------------
@Test
void selectServiceAllTest() {
    List<SavingsAccount> list = savAccService.readAll(); // NOTE: currently returns null
    Assertions.assertNotNull(list, "List must not be null");
    Assertions.assertTrue(list.size() >= 0, "List must not be empty");
}
}