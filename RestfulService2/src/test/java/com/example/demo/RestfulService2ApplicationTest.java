package com.example.demo;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;

import com.example.demo.entity.SavingsAccount;
import com.example.demo.repository.SavingsAccountRepository;

@SpringBootTest
class RestfulService2ApplicationTest {

	@Autowired // points to the implementation of this class
	SavingsAccountRepository accountRepo;

	@Test
	void contextLoads() {
		SavingsAccount sa = new SavingsAccount();
		sa.setAccountNumber(102);
		sa.setAccountHolder("Jane");
		sa.setAccountBalance(60000);

		accountRepo.save(sa);
	}

}
