package com.example.demo.service;

import java.util.List;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import com.example.demo.entity.SavingsAccount;
import com.example.demo.repository.SavingsAccountRepository;

@Service
public class SavingsAccountServiceImpl implements SavingsAccountService {

	@Autowired
	SavingsAccountRepository savingsAccountRepo;

	@Override
	public SavingsAccount create(SavingsAccount newSavAccObject) {
		// TODO Auto-generated method stub
		Optional<SavingsAccount> savAccBox = savingsAccountRepo.findById(newSavAccObject.getAccountNumber());
		if (savAccBox.isPresent()) {
			throw new SavingsAccountAlreadyExistsException(
					"This account number already present: " + newSavAccObject.getAccountNumber());
		} else {
			savingsAccountRepo.save(newSavAccObject);
		}
		return newSavAccObject;
	}

	@Override
	public List<SavingsAccount> readAll() {
		return savingsAccountRepo.findAll();
	}

	@Override
	public SavingsAccount update(SavingsAccount savAccObjToUpdate) {
		Optional<SavingsAccount> savAccBox = savingsAccountRepo
		.findById(savAccObjToUpdate.getAccountNumber());
		if(savAccBox.isPresent()) {
			savingsAccountRepo.save(savAccObjToUpdate);
		}
		else {
			throw new SavingsAccountNotExistsException("This savings account does not exist");
		}
		return savAccObjToUpdate;	
	}

	@Override
	public void delete(int accountNumber) {
		// TODO Auto-generated method stub
		Optional<SavingsAccount> savAccBox = savingsAccountRepo.findById(accountNumber);
		if(savAccBox.isPresent()) {
			savingsAccountRepo.deleteById(accountNumber);
		}else {
			throw new SavingsAccountNotExistsException("This savings account does not exist.." + accountNumber);
		}
	}
	
	@Override
	public SavingsAccount read(int accountNumber) {
			Optional<SavingsAccount> savAccBox = savingsAccountRepo
					.findById(accountNumber);
			if(savAccBox.isPresent()) {
				return savAccBox.get();
			}
			else {
				throw new SavingsAccountNotExistsException("This Savings Account already exists...");
			}
	}
}
