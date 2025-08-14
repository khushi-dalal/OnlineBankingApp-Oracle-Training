package com.example.demo.service;

public class SavingsAccountAlreadyExistsException extends RuntimeException {
	SavingsAccountAlreadyExistsException(String msg) {
		super(msg);
	}
}
