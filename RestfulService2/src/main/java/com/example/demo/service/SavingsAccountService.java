package com.example.demo.service;

import java.util.List;

import org.springframework.stereotype.Service;

import com.example.demo.entity.SavingsAccount;

@Service
public interface SavingsAccountService {
	SavingsAccount create(SavingsAccount newSavAccObject);

	SavingsAccount read(int accountNumber);

	List<SavingsAccount> readAll();

	SavingsAccount update(SavingsAccount savAccObjToUpdate);

	void delete(int accountNumber);
}
