package com.example.demo.service;

public class SavingsAccountNotExistsException extends RuntimeException{
	SavingsAccountNotExistsException(String msg){super(msg);}
}
